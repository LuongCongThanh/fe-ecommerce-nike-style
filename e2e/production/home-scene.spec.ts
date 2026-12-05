import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

// Headless Chromium only offers WebGL through SwiftShader, which recent versions keep behind this flag.
test.use({ launchOptions: { args: ['--enable-unsafe-swiftshader'] }, viewport: { width: 1440, height: 900 } });

/** `<html data-home-scene>` values written by `HomeScene` (`HOME_SCENE_STATE`). */
const SCENE_ON = 'on';
const DESKTOP = { width: 1440, height: 900 };
const NARROW = { width: 900, height: 900 };

// CI runners may report few cores; present a desktop-class device so the 3D gate lets the scene run.
async function presentDesktopDevice(page: Page): Promise<void> {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => 8 });
    Object.defineProperty(navigator, 'deviceMemory', { get: () => 8 });
  });
}

test.describe('home scroll scene (ADR 0006)', () => {
  test.beforeEach(async ({ page }) => {
    await presentDesktopDevice(page);
    await page.goto('/vi/home');
    await expect(page.locator('html')).toHaveAttribute('data-home-scene', SCENE_ON);
  });

  test('paints behind the page without taking clicks from its buttons', async ({ page }) => {
    const layer = page.locator('[data-home-scene-layer]');
    await expect(layer).toHaveAttribute('aria-hidden', 'true');

    await page.getByRole('link', { name: 'Khám phá may đo' }).click();

    await expect(page).toHaveURL(/#tailoring-process$/);
    await expect(page.getByRole('heading', { level: 2, name: 'Từ buổi tư vấn tới ngày nhận Bộ vest.' })).toBeInViewport();
  });

  test('keeps the opening image in front of the cloth and the cloth below the header (ADR 0007)', async ({ page }) => {
    await expect(page.locator('#opening').getByRole('img')).toBeVisible();
    await expect(page.locator('[data-home-visual="opening"]')).toHaveCSS('opacity', '1');

    const headerBottom = await page.locator('header').evaluate((header) => header.firstElementChild?.getBoundingClientRect().bottom ?? Number.NaN);
    const layerTop = await page.locator('[data-home-scene-layer]').evaluate((layer) => layer.getBoundingClientRect().top);
    expect(layerTop).toBe(headerBottom);
  });

  test('stops drawing once the ready-to-wear section covers the screen', async ({ page }) => {
    const layer = page.locator('[data-home-scene-layer]');
    await expect(layer).toBeVisible();

    await page.locator('#ready-to-wear').evaluate((section) => {
      window.scrollTo(0, section.getBoundingClientRect().top + window.scrollY);
    });

    await expect(layer).toBeHidden();
  });

  test('comes back when the window is narrowed below desktop width and widened again', async ({ page }) => {
    await page.setViewportSize(NARROW);
    await expect(page.locator('[data-home-scene-layer]')).toHaveCount(0);
    await expect(page.locator('html')).not.toHaveAttribute('data-home-scene');

    await page.setViewportSize(DESKTOP);

    await expect(page.locator('html')).toHaveAttribute('data-home-scene', SCENE_ON);
  });

  test('SF-3D-01: returns to the DOM page for the rest of the visit when the GPU loses the context', async ({ page }) => {
    await page.locator('[data-home-scene-layer] canvas').evaluate((canvas: HTMLCanvasElement) => {
      canvas.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext();
    });

    await expect(page.locator('[data-home-scene-layer]')).toHaveCount(0);
    await expect(page.locator('html')).not.toHaveAttribute('data-home-scene');
    await expect.poll(async () => page.evaluate(() => window.sessionStorage.getItem('home-scene:context-lost'))).not.toBeNull();

    await page.getByRole('link', { name: 'Mua hàng có sẵn' }).click();
    await expect(page).toHaveURL(/\/products/);
  });
});

test.describe('home page without WebGL (ADR 0006)', () => {
  test('SF-3D-01: stays on the DOM page and its buttons still lead to buying', async ({ page }) => {
    await presentDesktopDevice(page);
    // Driver bị chặn: `getContext('webgl2')` trả `null` như trên máy thật không có WebGL2.
    await page.addInitScript(() => {
      const getContext = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function getContextWithoutWebGL2(this: HTMLCanvasElement, type: string, options?: unknown) {
        if (type === 'webgl2') return null;
        return getContext.call(this, type, options) as RenderingContext | null;
      } as typeof HTMLCanvasElement.prototype.getContext;
    });

    await page.goto('/vi/home');

    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.locator('[data-home-scene-layer]')).toHaveCount(0);
    await page.getByRole('link', { name: 'Mua hàng có sẵn' }).click();
    await expect(page).toHaveURL(/\/products/);
  });
});
