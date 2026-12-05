import { spawnSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';

import withBundleAnalyzer from '@next/bundle-analyzer';
import withSerwistInit from '@serwist/next';
import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

// The `@/` alias is not resolved while Next.js loads this file, so the import must be relative.
// eslint-disable-next-line no-relative-import-paths/no-relative-import-paths
import { ASSET_3D_FILE_PATTERN } from './src/pwa/asset-3d';
// eslint-disable-next-line no-relative-import-paths/no-relative-import-paths
import { parseEnv } from './src/shared/config/env';
// eslint-disable-next-line no-relative-import-paths/no-relative-import-paths
import { imageRemotePatterns, securityHeaders } from './src/shared/config/next-policy';

// `/~offline` is precached as a rendered document, so its revision must change whenever anything it
// renders changes (page, layout, styles), not only its own source file. Revision per commit, or per
// build when git is unavailable, as Serwist's precaching guide recommends.
function offlineFallbackRevision(): string {
  const commit = spawnSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).stdout?.trim();
  return commit !== undefined && commit.length > 0 ? commit : randomUUID();
}

const withAnalyzer = withBundleAnalyzer({
  enabled: process.env.ANALYZE === 'true',
});

const withSerwist = withSerwistInit({
  swSrc: 'src/pwa/sw.ts',
  swDest: 'public/sw.js',
  disable: process.env.NODE_ENV === 'development',
  register: true,
  cacheOnNavigation: false,
  reloadOnOnline: true,
  additionalPrecacheEntries: [{ url: '/~offline', revision: offlineFallbackRevision() }],
  // 3D files are never precached, even when bundled from `src/`: they only enter the `3d-assets`
  // runtime cache once viewed (src/pwa/runtime-caching.ts). Setting `additionalPrecacheEntries` already
  // keeps files in `public/` out of the precache.
  // Setting `exclude` replaces the plugin default, so its two entries are repeated first.
  exclude: [/\.map$/, /^manifest.*\.js$/, ASSET_3D_FILE_PATTERN],
});

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

// The browser calls the API same-origin through this proxy, so be-demo needs no CORS entry for the
// storefront and its cookies stay first-party. Server-only setting; see .env.example. Validating here
// makes `next dev`, `next build` and `next start` stop on a missing or malformed variable; only the
// validated `API_ORIGIN` is used below, so no server-only value reaches the client bundle.
const { API_ORIGIN, IMAGE_STORAGE_HOST, NODE_ENV } = parseEnv();
const isProduction = NODE_ENV === 'production';

const nextConfig: NextConfig = {
  turbopack: {},
  serverExternalPackages: ['msw', '@mswjs/interceptors'],
  // Playwright's default baseURL is 127.0.0.1 (see playwright.config.ts) — without this, Next.js
  // blocks dev-only asset/HMR requests from that origin and no client component ever hydrates.
  allowedDevOrigins: ['127.0.0.1'],
  images: {
    remotePatterns: imageRemotePatterns({ isProduction, storageHost: IMAGE_STORAGE_HOST }),
  },
  async rewrites() {
    return [{ source: '/api/v1/:path*', destination: `${API_ORIGIN}/api/v1/:path*` }];
  },
  async headers() {
    return [
      { source: '/:path*', headers: securityHeaders(isProduction) },
      {
        source: '/sw.js',
        headers: [
          { key: 'Content-Type', value: 'application/javascript; charset=utf-8' },
          { key: 'Cache-Control', value: 'no-cache, no-store, must-revalidate' },
        ],
      },
    ];
  },
};

export default withNextIntl(withSerwist(withAnalyzer(nextConfig)));
