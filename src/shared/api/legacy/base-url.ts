/**
 * Absolute Storefront origin for the legacy mock-API request functions: Node's `fetch`, unlike a browser,
 * cannot resolve a path-only URL. Next.js inlines `NEXT_PUBLIC_*` only where the code names the variable
 * literally, so it is read as `process.env.NEXT_PUBLIC_SITE_URL`, never through a dynamic key.
 *
 * Only the axios transport in this folder uses it; tickets 50–53 delete it with the rest of `legacy/`.
 */
export const API_BASE_URL = (typeof process !== 'undefined' ? process.env.NEXT_PUBLIC_SITE_URL : undefined) ?? 'http://localhost:3000';
