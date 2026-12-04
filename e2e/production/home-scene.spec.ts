import { expect, test } from '@playwright/test';

// Headless Chromium only offers WebGL through SwiftShader, which recent versions keep behind this flag.
test.use({ launchOptions: { args: ['--enable-unsafe-swiftshader'] }, viewport: { width: 1440, height: 900 } });

test.describe('home scroll scene (ADR 0006)', () => {
  test.beforeEach(async ({ page }) => {
    // CI runners may report few cores; present a desktop-class device so the 3D gate lets the scene run.
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => 8 });
      Object.defineProperty(navigator, 'deviceMemory', { get: () => 8 });
    });
    await page.goto('/vi/home');
    await expect(page.locator('html')).toHaveAttribute('data-home-scene', 'on');
  });

  test('paints behind the page without taking clicks from its buttons', async ({ page }) => {
    const layer = page.locator('[data-home-scene-layer]');
    await expect(layer).toHaveAttribute('aria-hidden', 'true');

    await page.getByRole('link', { name: 'Khám phá may đo' }).click();

    await expect(page).toHaveURL(/#tailoring-process$/);
    await expect(page.getByRole('heading', { level: 2, name: 'Từ buổi tư vấn tới ngày nhận Bộ vest.' })).toBeInViewport();
  });

  test('stops drawing once the ready-to-wear section covers the screen', async ({ page }) => {
    const layer = page.locator('[data-home-scene-layer]');
    await expect(layer).toBeVisible();

    await page.locator('#ready-to-wear').evaluate((section) => {
      window.scrollTo(0, section.getBoundingClientRect().top + window.scrollY);
    });

    await expect(layer).toBeHidden();
  });
});
