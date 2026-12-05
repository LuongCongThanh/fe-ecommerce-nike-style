// Ticket 73 measurement script (prototype branch only, never merged).
// Usage: start `next start -p 3173` on a production build, then `node prototype73/measure.mjs`.
import { writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';

const BASE = process.env.BASE_URL ?? 'http://127.0.0.1:3173';
const PAGE = `${BASE}/vi/products/3d-viewer-prototype`;
const MODEL = '/prototype/sheen-chair/SheenChair.glb';
const OUT = new URL('./', import.meta.url);
const results = {};

const browser = await chromium.launch({ channel: 'chrome', headless: false });
results.browser = browser.version();

async function newPage({
  reducedMotion = 'no-preference',
  viewport = { width: 1440, height: 1400 },
  mobile = false,
  throttle = null,
  serviceWorkers = 'allow',
} = {}) {
  const context = await browser.newContext({ viewport, reducedMotion, deviceScaleFactor: 1, isMobile: mobile, hasTouch: mobile, serviceWorkers });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  if (throttle !== null) await cdp.send('Network.emulateNetworkConditions', { offline: false, ...throttle });
  const requests = [];
  const finished = new Map();
  cdp.on('Network.requestWillBeSent', (e) => requests.push({ id: e.requestId, url: e.request.url, t: e.timestamp }));
  cdp.on('Network.loadingFinished', (e) => finished.set(e.requestId, e.encodedDataLength));
  const bytesFor = (predicate) => requests.filter((r) => predicate(r.url)).reduce((sum, r) => sum + (finished.get(r.id) ?? 0), 0);
  return { context, page, cdp, requests, bytesFor };
}

const waitStatus = (page, status, timeout = 60_000) =>
  page.waitForFunction((s) => document.querySelector('[data-testid="viewer3d-stage"]')?.getAttribute('data-status') === s, status, { timeout });

async function openAndTime(page) {
  await page.evaluate(() => performance.clearMeasures());
  await page.getByRole('button', { name: 'Xem 3D' }).click();
  await waitStatus(page, 'ready');
  return page.evaluate(() => performance.getEntriesByName('viewer3d:open-to-ready').at(-1)?.duration ?? null);
}

async function heapAfterGc(cdp) {
  await cdp.send('HeapProfiler.enable');
  await cdp.send('HeapProfiler.collectGarbage');
  await cdp.send('Performance.enable');
  const { metrics } = await cdp.send('Performance.getMetrics');
  return Math.round(((metrics.find((m) => m.name === 'JSHeapUsedSize')?.value ?? 0) / 1024 / 1024) * 10) / 10;
}

// 1. Nothing of the model loads before the click; only the code chunk warms in idle.
{
  const { context, page, requests, bytesFor } = await newPage();
  await page.goto(PAGE, { waitUntil: 'load' });
  await page.getByRole('button', { name: 'Xem 3D' }).waitFor();
  await page.waitForTimeout(4_000);
  results.beforeClick = {
    modelRequested: requests.some((r) => r.url.includes(MODEL)),
    jsBytesAfterLoad: bytesFor((u) => u.includes('/_next/static/chunks/')),
    requestsTotal: requests.length,
  };
  await context.close();
}

// 2. Open time and bytes: unthrottled and Lighthouse desktop (40 ms RTT, 10 Mbps), cold cache, 5 runs each.
const LIGHTHOUSE_DESKTOP = { latency: 40, downloadThroughput: (10 * 1024 * 1024) / 8, uploadThroughput: (10 * 1024 * 1024) / 8 };
for (const [name, throttle] of [
  ['unthrottled', null],
  ['lighthouseDesktop', LIGHTHOUSE_DESKTOP],
]) {
  const runs = [];
  for (let i = 0; i < 5; i += 1) {
    const { context, page, bytesFor } = await newPage({ throttle, serviceWorkers: 'block' });
    await page.goto(PAGE, { waitUntil: 'load' });
    await page.getByRole('button', { name: 'Xem 3D' }).waitFor();
    await page.waitForTimeout(2_500);
    const ms = await openAndTime(page);
    runs.push({ openToReadyMs: Math.round(ms), modelBytes: bytesFor((u) => u.includes(MODEL)) });
    await context.close();
  }
  results[`open_${name}`] = runs;
}

// 3. Material A → B → A, reduced motion (no auto-rotate, so frames are comparable), and the first frame as a poster candidate.
{
  const { context, page } = await newPage({ reducedMotion: 'reduce' });
  await page.goto(PAGE, { waitUntil: 'load' });
  await page.getByRole('button', { name: 'Xem 3D' }).waitFor();
  await openAndTime(page);
  await page.mouse.move(0, 0);
  await page.waitForTimeout(500);
  const shot = async (file) => {
    await page.waitForTimeout(600);
    return page.getByTestId('viewer3d-canvas').screenshot({ path: new URL(file, OUT).pathname, animations: 'disabled', caret: 'hide' });
  };
  const a1 = await shot('frame-a1.png');
  await page.getByTestId('viewer3d-canvas').screenshot({ path: new URL('poster-first-frame.png', OUT).pathname });
  await page.getByText('Mẫu B (texture)').click();
  const b = await shot('frame-b.png');
  await page.getByText('Mẫu A (texture)').click();
  const a2 = await shot('frame-a2.png');
  await page.getByText('Navy').click();
  const navy = await shot('frame-navy.png');
  // Fast A → B → A without waiting: the last choice must win.
  await page.getByText('Mẫu B (texture)').click();
  await page.getByText('Mẫu A (texture)').click();
  const fast = await shot('frame-fast-a.png');
  results.materials = {
    a1EqualsA2: a1.equals(a2),
    aDiffersFromB: !a1.equals(b),
    navyDiffersFromA: !navy.equals(a1),
    fastSwitchEndsOnA: fast.equals(a1),
    autoRotateOffUnderReducedMotion: (await shot('frame-still.png')).equals(fast),
  };
  // 4. Keyboard: arrow keys rotate.
  await page.getByTestId('viewer3d-canvas').focus();
  await page.keyboard.press('ArrowRight');
  const rotated = await shot('frame-rotated.png');
  results.keyboard = { arrowRotates: !rotated.equals(fast) };
  await context.close();
}

// 5. Keyboard from the start: Tab to "Xem 3D", Enter, focus lands on "Quay về ảnh"; Enter returns focus to "Xem 3D".
{
  const { context, page } = await newPage();
  await page.goto(PAGE, { waitUntil: 'load' });
  const open = page.getByRole('button', { name: 'Xem 3D' });
  await open.waitFor();
  await open.focus();
  await page.keyboard.press('Enter');
  await waitStatus(page, 'ready');
  const backFocused = await page.getByRole('button', { name: 'Quay về ảnh' }).evaluate((el) => el === document.activeElement);
  await page.keyboard.press('Enter');
  await waitStatus(page, 'image');
  const openFocused = await page.getByRole('button', { name: 'Xem 3D' }).evaluate((el) => el === document.activeElement);
  results.keyboard = { ...results.keyboard, focusToBackOnOpen: backFocused, focusToOpenOnClose: openFocused };
  await context.close();
}

// 6. Open/close 5 times in one page: GPU objects per open and JS heap after GC per close.
{
  const { context, page, cdp } = await newPage();
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: false });
  await page.goto(PAGE, { waitUntil: 'load' });
  await page.getByRole('button', { name: 'Xem 3D' }).waitFor();
  await page.waitForTimeout(2_500);
  const cycles = [{ cycle: 0, heapMB: await heapAfterGc(cdp) }];
  for (let i = 1; i <= 5; i += 1) {
    const ms = await openAndTime(page);
    await page.getByText(i % 2 === 0 ? 'Mẫu A (texture)' : 'Mẫu B (texture)').click();
    await page.waitForTimeout(800);
    const gpu = await page.evaluate(() => window.viewer3dPrototype?.memory());
    const programs = await page.evaluate(() => window.viewer3dPrototype?.render());
    await page.getByRole('button', { name: 'Quay về ảnh' }).click();
    await waitStatus(page, 'image');
    await page.waitForTimeout(500);
    if (i === 1) {
      results.serviceWorkerCachedModel = await page.evaluate(async (model) => {
        const hits = [];
        for (const name of await caches.keys()) {
          const cache = await caches.open(name);
          for (const request of await cache.keys()) if (request.url.includes(model)) hits.push(name);
        }
        return { controlled: navigator.serviceWorker.controller !== null, cachesHoldingModel: hits };
      }, MODEL);
    }
    cycles.push({
      cycle: i,
      openToReadyMs: Math.round(ms),
      gpuWhileOpen: gpu,
      drawCalls: programs?.calls,
      heapAfterCloseMB: await heapAfterGc(cdp),
      statsHookAfterClose: await page.evaluate(() => window.viewer3dPrototype !== undefined),
    });
  }
  results.openClose = cycles;
  await context.close();
}

// 7. Load failure: first model request aborted → retry → ready; "Quay về ảnh" from the error.
// The service worker fetches on the page's behalf and Playwright routes do not see those requests, so it is blocked here.
{
  const { context, page } = await newPage({ serviceWorkers: 'block' });
  let failNext = true;
  await page.route(`**${MODEL}`, async (route) => {
    if (failNext) {
      failNext = false;
      await route.abort('failed');
    } else {
      await route.continue();
    }
  });
  await page.goto(PAGE, { waitUntil: 'load' });
  await page.getByRole('button', { name: 'Xem 3D' }).click();
  await waitStatus(page, 'error');
  const posterVisibleOnError = await page.getByAltText('Ghế SheenChair (model mẫu)').isVisible();
  await page.getByRole('button', { name: 'Thử lại' }).click();
  await waitStatus(page, 'ready');
  failNext = true;
  await page.getByRole('button', { name: 'Quay về ảnh' }).click();
  await page.getByRole('button', { name: 'Xem 3D' }).click();
  await waitStatus(page, 'error');
  await page.getByRole('button', { name: 'Quay về ảnh' }).click();
  await waitStatus(page, 'image');
  results.failure = {
    posterVisibleOnError,
    retryReachesReady: true,
    backToPhotoFromError: await page.getByAltText('Ghế SheenChair (model mẫu)').isVisible(),
  };
  await context.close();
}

// 8. No WebGL2: photo only, no "Xem 3D". Mobile viewport: photo and page still work.
{
  const { context, page } = await newPage();
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...rest) {
      return type === 'webgl2' ? null : original.call(this, type, ...rest);
    };
  });
  await page.goto(PAGE, { waitUntil: 'load' });
  await page.waitForTimeout(3_000);
  results.noWebGL2 = {
    openButtonShown: await page.getByRole('button', { name: 'Xem 3D' }).isVisible(),
    posterVisible: await page.getByAltText('Ghế SheenChair (model mẫu)').isVisible(),
  };
  await context.close();
}
{
  const { context, page, requests } = await newPage({ viewport: { width: 390, height: 844 }, mobile: true });
  await page.goto(PAGE, { waitUntil: 'load' });
  await page.waitForTimeout(3_000);
  await page.screenshot({ path: new URL('mobile.png', OUT).pathname, fullPage: true });
  results.mobile = {
    posterVisible: await page.getByAltText('Ghế SheenChair (model mẫu)').isVisible(),
    openButtonShown: await page.getByRole('button', { name: 'Xem 3D' }).isVisible(),
    modelRequested: requests.some((r) => r.url.includes(MODEL)),
    horizontalOverflow: await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth),
  };
  await context.close();
}

await browser.close();
writeFileSync(new URL('results.json', OUT), `${JSON.stringify(results, null, 2)}\n`);
process.stdout.write(`${JSON.stringify(results, null, 2)}\n`);
