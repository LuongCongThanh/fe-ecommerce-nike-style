// @vitest-environment node
import { defaultCache } from '@serwist/next/worker';
import type { RuntimeCaching } from 'serwist';
import { Strategy } from 'serwist';
import { describe, expect, it } from 'vitest';

import { ASSET_3D_CACHE_NAME } from '@/pwa/asset-3d';
import { runtimeCaching } from '@/pwa/runtime-caching';

const ORIGIN = 'https://shop.example';
// No matcher here reads the event; it only has to satisfy the type.
const event: ExtendableEvent = Object.assign(new Event('fetch'), { waitUntil: () => undefined });

// Mirrors how Serwist's router picks a rule: the first rule whose matcher matches wins. A RegExp only
// matches a cross-origin URL when the match starts at the beginning of the URL.
function matches(rule: RuntimeCaching, href: string): boolean {
  const url = new URL(href);
  const sameOrigin = url.origin === ORIGIN;
  const { matcher } = rule;
  if (matcher instanceof RegExp) {
    const result = matcher.exec(url.href);
    return result !== null && (sameOrigin || result.index === 0);
  }
  if (typeof matcher === 'function') {
    const request = new Request(url);
    return Boolean(matcher({ url, request, sameOrigin, event }));
  }
  throw new Error(`unexpected matcher type for ${href}`);
}

function ruleFor(rules: RuntimeCaching[], href: string): RuntimeCaching | undefined {
  return rules.find((candidate) => matches(candidate, href));
}

function cacheFor(href: string): string | undefined {
  const rule = ruleFor(runtimeCaching, href);
  if (rule === undefined) return undefined;
  return rule.handler instanceof Strategy ? rule.handler.cacheName : undefined;
}

describe('runtimeCaching', () => {
  // Written out on purpose: renaming the cache strands every file customers already have in the old one.
  it('keeps the 3D cache name stable', () => {
    expect(ASSET_3D_CACHE_NAME).toBe('3d-assets');
  });

  it('puts same-origin .glb and .ktx2 files in the 3D cache', () => {
    expect(cacheFor(`${ORIGIN}/models/vest-a1b2c3d4.glb`)).toBe(ASSET_3D_CACHE_NAME);
    expect(cacheFor(`${ORIGIN}/models/textures/wool-a1b2c3d4.ktx2`)).toBe(ASSET_3D_CACHE_NAME);
    expect(cacheFor(`${ORIGIN}/models/VEST-A1B2C3D4.GLB?v=2`)).toBe(ASSET_3D_CACHE_NAME);
  });

  // `defaultCache` differs between production and other builds, so compare against it directly.
  it.each([
    'https://cdn.example/models/vest-a1b2c3d4.glb',
    `${ORIGIN}/images/hero-placeholder.jpg`,
    `${ORIGIN}/models/vest.gltf`,
    `${ORIGIN}/vi/products/vest-glb`,
    `${ORIGIN}/api/v1/products`,
  ])('leaves %s to the default rules', (href) => {
    expect(cacheFor(href)).not.toBe(ASSET_3D_CACHE_NAME);
    expect(ruleFor(runtimeCaching, href)).toBe(ruleFor(defaultCache, href));
  });
});
