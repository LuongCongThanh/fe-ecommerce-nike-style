// Ticket 73: compare the poster with the viewer's first frame (reduced motion, so the model is still).
import { chromium } from '@playwright/test';
const browser = await chromium.launch({ channel: 'chrome', headless: false });
const context = await browser.newContext({ viewport: { width: 1440, height: 1400 }, reducedMotion: 'reduce', serviceWorkers: 'block' });
const page = await context.newPage();
await page.goto('http://127.0.0.1:3173/vi/products/3d-viewer-prototype', { waitUntil: 'networkidle' });
const stage = page.getByTestId('viewer3d-stage');
await page.mouse.move(0, 0);
await stage.screenshot({ path: new URL('./handover-poster.png', import.meta.url).pathname });
await page.getByRole('button', { name: 'Xem 3D' }).click();
await page.waitForFunction(() => document.querySelector('[data-testid="viewer3d-stage"]')?.getAttribute('data-status') === 'ready');
await page.mouse.move(0, 0);
await page.waitForTimeout(600);
await stage.screenshot({ path: new URL('./handover-3d.png', import.meta.url).pathname });
await browser.close();
