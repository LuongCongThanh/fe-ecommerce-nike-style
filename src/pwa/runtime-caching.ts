import { defaultCache } from '@serwist/next/worker';
import type { RuntimeCaching } from 'serwist';
import { CacheableResponsePlugin, CacheFirst, ExpirationPlugin } from 'serwist';

import { ASSET_3D_CACHE_NAME, ASSET_3D_FILE_PATTERN } from '@/pwa/asset-3d';

// Starting limit from ticket 76: a few models with their textures, at 2–4 MB each.
const ASSET_3D_MAX_ENTRIES = 10;
const ASSET_3D_MAX_AGE_SECONDS = 30 * 24 * 60 * 60;

// 3D files (models and their textures) get their own cache-first cache instead of Serwist's shared
// `others` cache (network first, 32 entries): a returning customer opens the saved copy, and a few
// 2–4 MB models no longer push pages out. Safe because 3D file names carry a content hash, so an
// updated model has a new URL (ADR 0008; Architecture "3D trong storefront").
// Age and the entry limit count from the last use, as in `defaultCache`: a model the customer keeps
// opening is never downloaded again, and the least recently used file leaves first.
const asset3dRule: RuntimeCaching = {
  matcher: ({ sameOrigin, url: { pathname } }) => sameOrigin && ASSET_3D_FILE_PATTERN.test(pathname),
  handler: new CacheFirst({
    cacheName: ASSET_3D_CACHE_NAME,
    plugins: [
      new CacheableResponsePlugin({ statuses: [200] }),
      new ExpirationPlugin({ maxEntries: ASSET_3D_MAX_ENTRIES, maxAgeSeconds: ASSET_3D_MAX_AGE_SECONDS, maxAgeFrom: 'last-used' }),
    ],
  }),
};

// Order matters: Serwist uses the first rule that matches, so the 3D rule must come before
// `defaultCache`, whose last rule catches every same-origin request.
export const runtimeCaching: RuntimeCaching[] = [asset3dRule, ...defaultCache];
