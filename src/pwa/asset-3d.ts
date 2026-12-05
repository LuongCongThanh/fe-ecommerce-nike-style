// One home for what counts as a 3D file and where it is cached. Imported by the service worker rule
// (runtime-caching.ts), by next.config.ts (kept out of the precache) and by tests. No dependencies,
// so next.config.ts can load it before the `@/` alias exists.

/** Model and texture files: `.glb` and `.ktx2`, any case, matched against a URL path. */
export const ASSET_3D_FILE_PATTERN = /\.(?:glb|ktx2)$/i;

/** Service-worker cache that holds viewed 3D files (ADR 0008). */
export const ASSET_3D_CACHE_NAME = '3d-assets';
