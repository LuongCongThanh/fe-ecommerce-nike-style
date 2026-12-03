/**
 * Response headers and image hosts that `next.config.ts` applies. Kept here so they can be tested;
 * `next.config.ts` imports this module by relative path (the `@/` alias is not resolved there).
 */
export interface HeaderEntry {
  key: string;
  value: string;
}

export interface ImagePattern {
  protocol: 'http' | 'https';
  hostname: string;
}

const TWO_YEARS_SECONDS = 63_072_000;

export function securityHeaders(isProduction: boolean): HeaderEntry[] {
  const headers: HeaderEntry[] = [
    { key: 'X-Content-Type-Options', value: 'nosniff' },
    { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
    { key: 'X-Frame-Options', value: 'DENY' },
    { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  ];
  if (isProduction) {
    headers.push({ key: 'Strict-Transport-Security', value: `max-age=${String(TWO_YEARS_SECONDS)}; includeSubDomains` });
  }
  return headers;
}

/** Hosts `/_next/image` may fetch from. Each fixed host has a consumer in `src`; see task 28's spec. */
export function imageRemotePatterns(options: { isProduction: boolean; storageHost?: string | undefined }): ImagePattern[] {
  const patterns: ImagePattern[] = [
    { protocol: 'https', hostname: 'i.pravatar.cc' },
    { protocol: 'https', hostname: 'placehold.co' },
    { protocol: 'https', hostname: 'res.cloudinary.com' },
  ];
  if (!options.isProduction) patterns.unshift({ protocol: 'http', hostname: 'localhost' });
  if (options.storageHost !== undefined) patterns.push({ protocol: 'https', hostname: options.storageHost });
  return patterns;
}
