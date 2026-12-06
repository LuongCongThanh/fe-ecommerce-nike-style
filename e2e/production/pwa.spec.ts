import { expect, test } from '@playwright/test';

import { ASSET_3D_CACHE_NAME } from '@/pwa/asset-3d';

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
// model request in Chromium. Serwist answers the first view before its cache write finishes, so the
// test waits for the cached copy; the second view must then come from the cache without a request.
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
  const cachedPaths = () =>
    page.evaluate(async (cacheName) => {
      const keys = await (await caches.open(cacheName)).keys();
      return keys.map((request) => new URL(request.url).pathname);
    }, ASSET_3D_CACHE_NAME);

  expect(await fetchModel()).toBe(modelBytes);
  await expect.poll(cachedPaths).toEqual([modelPath]);

  expect(await fetchModel()).toBe(modelBytes);
  expect(networkHits).toBe(1);
});
