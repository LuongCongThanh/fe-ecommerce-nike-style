import { expect, test } from '@playwright/test';

test('production service worker serves the offline fallback for an uncached navigation', async ({ page }) => {
  const response = await page.goto('/vi/home');

  expect(response?.status()).toBe(200);
  await page.evaluate(() => navigator.serviceWorker.ready);
  await expect.poll(() => page.evaluate(() => navigator.serviceWorker.controller !== null)).toBe(true);

  await page.context().setOffline(true);
  const offlineResponse = await page.goto('/vi/uncached-offline-e2e');

  expect(offlineResponse?.status()).toBe(200);
  await expect(page.getByRole('heading', { name: 'Bạn đang ngoại tuyến' })).toBeVisible();
});

// The service worker fetches on behalf of the page, so `context.route` (not `page.route`) sees the
// model request in Chromium. A second view must come from the `3d-assets` cache without a request.
test('production service worker keeps a viewed 3D model in its own cache', async ({ page, context }) => {
  const modelPath = '/models/e2e-cache-probe-a1b2c3d4.glb';
  const modelBytes = 4096;
  let networkHits = 0;
  await context.route(`**${modelPath}`, async (route) => {
    networkHits += 1;
    await route.fulfill({ status: 200, contentType: 'model/gltf-binary', body: Buffer.alloc(modelBytes, 1) });
  });

  await page.goto('/vi/home');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await expect.poll(() => page.evaluate(() => navigator.serviceWorker.controller !== null)).toBe(true);

  const fetchModel = () => page.evaluate(async (url) => (await (await fetch(url)).arrayBuffer()).byteLength, modelPath);

  expect(await fetchModel()).toBe(modelBytes);
  expect(await fetchModel()).toBe(modelBytes);
  expect(networkHits).toBe(1);

  const cachedPaths = await page.evaluate(async () => {
    const keys = await (await caches.open('3d-assets')).keys();
    return keys.map((request) => new URL(request.url).pathname);
  });
  expect(cachedPaths).toEqual([modelPath]);
});
