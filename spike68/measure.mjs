// Spike 68 measurements: LCP on/off, scroll frame times, memory over 5 scroll cycles, fallbacks.
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';

const require = createRequire('E:/my-doc/project/FT/fashion-store/fe-spike68/package.json');
const { chromium, devices } = require('@playwright/test');

const BASE = process.env.BASE ?? 'http://127.0.0.1:3100';
const RUNS = Number(process.env.RUNS ?? 5);
const OUT = process.argv[2] ?? 'results.json';
const results = { base: BASE, runs: RUNS };

const INIT = () => {
  window.__lcp = [];
  new PerformanceObserver((list) => {
    for (const e of list.getEntries()) {
      const el = e.element;
      window.__lcp.push({
        time: e.startTime,
        size: e.size,
        tag: el ? el.tagName : null,
        id: el ? el.id || el.closest('[id]')?.id || null : null,
        url: e.url || null,
      });
    }
  }).observe({ type: 'largest-contentful-paint', buffered: true });
  window.__requests = [];
};

const browser = await chromium.launch({ channel: 'chrome', headless: false, args: ['--enable-precise-memory-info'] });
results.browserVersion = browser.version();

async function newPage(options = {}) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, ...options });
  const page = await context.newPage();
  await page.addInitScript(INIT);
  const scripts = [];
  page.on('request', (r) => {
    if (r.resourceType() === 'script') scripts.push({ url: r.url(), at: Date.now() });
  });
  return { context, page, scripts };
}

async function throttle(page, profile) {
  if (profile === 'none') return;
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.enable');
  // Lighthouse desktop preset: 40 ms RTT, 10 Mbps down, 1x CPU.
  await cdp.send('Network.emulateNetworkConditions', {
    offline: false,
    latency: 40,
    downloadThroughput: (10240 * 1024) / 8,
    uploadThroughput: (10240 * 1024) / 8,
  });
}

async function waitScene(page, timeout = 8000) {
  try {
    await page.waitForFunction(() => window.__homeScene?.status === 'ready' || window.__homeScene?.status === 'lost', null, {
      timeout,
    });
  } catch {}
  return page.evaluate(() => window.__homeScene ?? null);
}

// ---------- GPU info ----------
{
  const { context, page } = await newPage();
  await page.goto(`${BASE}/vi/home`, { waitUntil: 'load' });
  results.gpu = await page.evaluate(() => {
    const gl = document.createElement('canvas').getContext('webgl2');
    const ext = gl?.getExtension('WEBGL_debug_renderer_info');
    return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : 'unknown';
  });
  await context.close();
}

// ---------- LCP on / off ----------
const sceneScripts = new Set();
results.lcp = {};
for (const profile of ['none', 'lh-desktop']) {
  for (const mode of ['off', 'on']) {
    const samples = [];
    for (let i = 0; i < RUNS; i++) {
      const { context, page, scripts } = await newPage();
      await throttle(page, profile);
      const t0 = Date.now();
      await page.goto(`${BASE}/vi/home${mode === 'off' ? '?scene=off' : ''}`, { waitUntil: 'load' });
      const loadAt = Date.now() - t0;
      const scene = await waitScene(page);
      await page.waitForTimeout(1500);
      // LCP is final once the user interacts; read the last entry before any input.
      const lcp = await page.evaluate(() => window.__lcp.at(-1) ?? null);
      const nav = await page.evaluate(() => {
        const n = performance.getEntriesByType('navigation')[0];
        return { ttfb: n.responseStart, dcl: n.domContentLoadedEventEnd, load: n.loadEventEnd };
      });
      const sceneReadyMark = await page.evaluate(() => performance.getEntriesByName('home-scene-ready')[0]?.startTime ?? null);
      samples.push({ lcp, nav, scene, sceneReadyMark, loadAt, scripts: scripts.map((s) => ({ url: s.url, at: s.at - t0 })) });
      await context.close();
    }
    results.lcp[`${profile}:${mode}`] = samples;
  }
  const offUrls = new Set(results.lcp[`${profile}:off`].flatMap((s) => s.scripts.map((x) => x.url)));
  for (const s of results.lcp[`${profile}:on`]) for (const x of s.scripts) if (!offUrls.has(x.url)) sceneScripts.add(x.url);
}
results.sceneOnlyScripts = [...sceneScripts];

// ---------- Scroll frame times + memory ----------
async function scrollRun(page, cdp, cycles) {
  return page.evaluate(async (cycles) => {
    const frames = [];
    let last = performance.now();
    let recording = true;
    const tick = (now) => {
      frames.push(now - last);
      last = now;
      if (recording) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    const max = document.documentElement.scrollHeight - innerHeight;
    const animate = (from, to, ms) =>
      new Promise((resolve) => {
        const start = performance.now();
        const step = (now) => {
          const t = Math.min((now - start) / ms, 1);
          window.scrollTo(0, from + (to - from) * t);
          if (t < 1) requestAnimationFrame(step);
          else resolve();
        };
        requestAnimationFrame(step);
      });
    const perCycle = [];
    for (let c = 0; c < cycles; c++) {
      await animate(0, max, 6000);
      await animate(max, 0, 6000);
      const r = window.__homeSceneRenderer;
      perCycle.push({
        geometries: r?.info.memory.geometries ?? null,
        textures: r?.info.memory.textures ?? null,
        programs: r?.info.programs?.length ?? null,
        heapMB: performance.memory ? performance.memory.usedJSHeapSize / 1048576 : null,
      });
    }
    recording = false;
    return { frames: frames.slice(1), perCycle, max };
  }, cycles);
}

function summarize(frames) {
  const sorted = [...frames].sort((a, b) => a - b);
  const pct = (p) => sorted[Math.min(sorted.length - 1, Math.floor((p / 100) * sorted.length))];
  const mean = frames.reduce((a, b) => a + b, 0) / frames.length;
  return {
    frames: frames.length,
    meanMs: +mean.toFixed(2),
    fps: +(1000 / mean).toFixed(1),
    p50: +pct(50).toFixed(2),
    p95: +pct(95).toFixed(2),
    p99: +pct(99).toFixed(2),
    over25ms: frames.filter((f) => f > 25).length,
    over50ms: frames.filter((f) => f > 50).length,
  };
}

results.scroll = {};
for (const mode of ['off', 'on']) {
  const { context, page } = await newPage();
  await page.goto(`${BASE}/vi/home${mode === 'off' ? '?scene=off' : ''}`, { waitUntil: 'load' });
  await waitScene(page);
  await page.waitForTimeout(1500);
  const cdp = await context.newCDPSession(page);
  await cdp.send('HeapProfiler.enable');
  await cdp.send('HeapProfiler.collectGarbage');
  const heapStart = await page.evaluate(() => performance.memory.usedJSHeapSize / 1048576);
  const run = await scrollRun(page, cdp, 5);
  await cdp.send('HeapProfiler.collectGarbage');
  const heapEndAfterGc = await page.evaluate(() => performance.memory.usedJSHeapSize / 1048576);
  const metrics = await cdp.send('Performance.enable').then(() => cdp.send('Performance.getMetrics'));
  results.scroll[mode] = {
    summary: summarize(run.frames),
    perCycle: run.perCycle,
    heapStartMB: +heapStart.toFixed(1),
    heapEndAfterGcMB: +heapEndAfterGc.toFixed(1),
    scrollHeight: run.max,
    status: await page.evaluate(() => window.__homeScene ?? null),
    jsHeapTotalMB: +(metrics.metrics.find((m) => m.name === 'JSHeapTotalSize').value / 1048576).toFixed(1),
  };
  await context.close();
}

// Frames only while the scene draws (sections 1-3), scene on vs off.
results.scrollTop = {};
for (const mode of ['off', 'on']) {
  const { context, page } = await newPage();
  await page.goto(`${BASE}/vi/home${mode === 'off' ? '?scene=off' : ''}`, { waitUntil: 'load' });
  await waitScene(page);
  await page.waitForTimeout(1500);
  const r = await page.evaluate(async () => {
    const frames = [];
    let last = performance.now();
    let recording = true;
    const tick = (now) => {
      frames.push(now - last);
      last = now;
      if (recording) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    const end = document.getElementById('tailoring-process').offsetTop;
    for (let c = 0; c < 3; c++) {
      for (const [from, to] of [
        [0, end],
        [end, 0],
      ]) {
        await new Promise((resolve) => {
          const start = performance.now();
          const step = (now) => {
            const t = Math.min((now - start) / 4000, 1);
            window.scrollTo(0, from + (to - from) * t);
            if (t < 1) requestAnimationFrame(step);
            else resolve();
          };
          requestAnimationFrame(step);
        });
      }
    }
    recording = false;
    return frames.slice(1);
  });
  results.scrollTop[mode] = summarize(r);
  await context.close();
}

// Stops drawing over section 5: count renderer frames while parked at the product grid.
{
  const { context, page } = await newPage();
  await page.goto(`${BASE}/vi/home`, { waitUntil: 'load' });
  await waitScene(page);
  const r = await page.evaluate(async () => {
    const renderer = window.__homeSceneRenderer;
    if (!renderer) return { error: 'no renderer', status: window.__homeScene ?? null };
    const y = document.getElementById('ready-to-wear').offsetTop;
    window.scrollTo(0, y);
    await new Promise((r) => setTimeout(r, 500));
    const before = renderer.info.render.frame;
    await new Promise((r) => setTimeout(r, 2000));
    const after = renderer.info.render.frame;
    window.scrollTo(0, 0);
    await new Promise((r) => setTimeout(r, 1000));
    const resumed = renderer.info.render.frame;
    const layer = document.querySelector('.home-scene-layer');
    return {
      framesWhileAtGrid: after - before,
      resumedFrames: resumed - after,
      layerVisibilityAtTop: layer ? getComputedStyle(layer).visibility : null,
    };
  });
  results.stopAtGrid = r;
  await context.close();
}

writeFileSync(OUT, JSON.stringify(results, null, 2));
// ---------- Fallbacks ----------
results.fallback = {};
async function fallbackCase(name, contextOptions, before) {
  const { context, page, scripts } = await newPage(contextOptions);
  if (before) await before(page);
  await page.goto(`${BASE}/vi/home`, { waitUntil: 'load' });
  const scene = await waitScene(page);
  await page.waitForTimeout(3000);
  const state = await page.evaluate(() => ({
    canvas: document.querySelectorAll('canvas').length,
    dataset: document.documentElement.dataset.homeScene ?? null,
    openingImageOpacity: getComputedStyle(document.querySelector('[data-home-visual="opening"]')).opacity,
  }));
  results.fallback[name] = { scene, ...state, sceneChunkLoaded: scripts.some((s) => sceneScripts.has(s.url)) };
  await context.close();
}
await fallbackCase('reducedMotion', { reducedMotion: 'reduce' });
await fallbackCase('viewport1000', { viewport: { width: 1000, height: 800 } });
await fallbackCase('mobileIphone', { ...devices['iPhone 13'] });
await fallbackCase('tabletIpad', { ...devices['iPad (gen 7) landscape'] });

// Forced context loss.
{
  const { context, page } = await newPage();
  await page.goto(`${BASE}/vi/home`, { waitUntil: 'load' });
  await waitScene(page);
  await page.waitForTimeout(500);
  const r = await page.evaluate(async () => {
    const canvas = document.querySelector('.home-scene-layer canvas');
    const gl = canvas.getContext('webgl2');
    gl.getExtension('WEBGL_lose_context').loseContext();
    await new Promise((r) => setTimeout(r, 1500));
    return {
      status: window.__homeScene?.status,
      canvas: document.querySelectorAll('canvas').length,
      dataset: document.documentElement.dataset.homeScene ?? null,
      openingImageOpacity: getComputedStyle(document.querySelector('[data-home-visual="opening"]')).opacity,
      openingBackground: getComputedStyle(document.getElementById('opening')).backgroundColor,
    };
  });
  results.fallback.contextLost = r;
  await context.close();
}

// ---------- Keyboard, anchor, find-in-page with the scene on ----------
{
  const { context, page } = await newPage();
  await page.goto(`${BASE}/vi/home`, { waitUntil: 'load' });
  await waitScene(page);
  await page.waitForTimeout(800);
  const link = page.getByRole('link', { name: /Khám phá may đo/i });
  const box = await link.boundingBox();
  const hit = await page.evaluate(
    ({ x, y }) => {
      const el = document.elementFromPoint(x, y);
      return el ? (el.closest('a')?.getAttribute('href') ?? el.tagName) : null;
    },
    { x: box.x + box.width / 2, y: box.y + box.height / 2 },
  );
  let tabs = 0;
  let focused = null;
  for (; tabs < 40; tabs++) {
    await page.keyboard.press('Tab');
    focused = await page.evaluate(() => document.activeElement?.getAttribute('href'));
    if (focused === '#tailoring-process') break;
  }
  await page.keyboard.press('Enter');
  await page.waitForTimeout(1500);
  const afterEnter = await page.evaluate(() => ({
    hash: location.hash,
    sectionTop: Math.round(document.getElementById('tailoring-process').getBoundingClientRect().top),
  }));
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.keyboard.press('PageDown');
  await page.waitForTimeout(600);
  const pageDownY = await page.evaluate(() => scrollY);
  const find = await page.evaluate(() => {
    window.scrollTo(0, 0);
    const found = window.find('Phong cách', false, false, true);
    const sel = window.getSelection();
    return { found, inSection: sel?.anchorNode?.parentElement?.closest('section')?.id ?? null };
  });
  const canvasA11y = await page.evaluate(() => {
    const layer = document.querySelector('.home-scene-layer');
    return { ariaHidden: layer?.getAttribute('aria-hidden'), pointerEvents: layer ? getComputedStyle(layer).pointerEvents : null };
  });
  results.interaction = { hitAtExploreButton: hit, tabsToExplore: tabs + 1, focused, afterEnter, pageDownY, find, canvasA11y };
  await page.screenshot({ path: OUT.replace(/\.json$/, '-scene-top.png') });
  await page.evaluate(() => window.scrollTo(0, document.getElementById('styles').offsetTop));
  await page.waitForTimeout(800);
  await page.screenshot({ path: OUT.replace(/\.json$/, '-scene-styles.png') });
  await context.close();
}

await browser.close();
writeFileSync(OUT, JSON.stringify(results, null, 2));
console.log('written', OUT);
