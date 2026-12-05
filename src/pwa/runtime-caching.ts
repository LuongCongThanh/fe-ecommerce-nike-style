import { defaultCache } from '@serwist/next/worker';
import type { RuntimeCaching } from 'serwist';
import { CacheableResponsePlugin, CacheFirst, ExpirationPlugin } from 'serwist';

const MODEL_ASSET_PATH = /\.(?:glb|ktx2)$/i;
const THIRTY_DAYS_IN_SECONDS = 30 * 24 * 60 * 60;

// 3D files (models and their textures) get their own cache-first cache instead of Serwist's shared
// `others` cache (network first, 32 entries): a returning customer opens the saved copy, and a few
// 2–4 MB models no longer push pages out. Safe because 3D file names carry a content hash, so an
// updated model has a new URL (ADR 0008; Architecture "3D trong storefront").
const modelAssetCache: RuntimeCaching = {
  matcher: ({ sameOrigin, url: { pathname } }) => sameOrigin && MODEL_ASSET_PATH.test(pathname),
  handler: new CacheFirst({
    cacheName: '3d-assets',
    plugins: [new CacheableResponsePlugin({ statuses: [200] }), new ExpirationPlugin({ maxEntries: 10, maxAgeSeconds: THIRTY_DAYS_IN_SECONDS })],
  }),
};

// Order matters: Serwist uses the first rule that matches, so the 3D rule must come before
// `defaultCache`, whose last rule catches every same-origin request.
export const runtimeCaching: RuntimeCaching[] = [modelAssetCache, ...defaultCache];
