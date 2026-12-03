import { describe, expect, it } from 'vitest';

import { imageRemotePatterns, securityHeaders } from '@/shared/config/next-policy';

const keys = (headers: ReadonlyArray<{ key: string }>) => headers.map((header) => header.key);
const valueOf = (headers: ReadonlyArray<{ key: string; value: string }>, key: string) => headers.find((header) => header.key === key)?.value;

describe('securityHeaders', () => {
  it('sets the basic headers outside production, without HSTS', () => {
    const headers = securityHeaders(false);
    expect(valueOf(headers, 'X-Content-Type-Options')).toBe('nosniff');
    expect(valueOf(headers, 'Referrer-Policy')).toBe('strict-origin-when-cross-origin');
    expect(valueOf(headers, 'X-Frame-Options')).toBe('DENY');
    expect(valueOf(headers, 'Permissions-Policy')).toBe('camera=(), microphone=(), geolocation=()');
    expect(keys(headers)).not.toContain('Strict-Transport-Security');
  });

  it('adds HSTS in production', () => {
    expect(valueOf(securityHeaders(true), 'Strict-Transport-Security')).toBe('max-age=63072000; includeSubDomains');
  });
});

describe('imageRemotePatterns', () => {
  const hosts = (patterns: ReturnType<typeof imageRemotePatterns>) => patterns.map((pattern) => pattern.hostname);

  it('keeps the hosts that have a consumer and drops unsplash and the amazonaws wildcard', () => {
    const list = hosts(imageRemotePatterns({ isProduction: true }));
    expect(list).toEqual(['i.pravatar.cc', 'placehold.co', 'res.cloudinary.com']);
  });

  it('allows localhost only outside production', () => {
    expect(hosts(imageRemotePatterns({ isProduction: false }))).toContain('localhost');
    expect(hosts(imageRemotePatterns({ isProduction: true }))).not.toContain('localhost');
  });

  it('adds the configured storage host over https, and nothing when unset', () => {
    const patterns = imageRemotePatterns({ isProduction: true, storageHost: 'bucket.s3.amazonaws.com' });
    expect(patterns).toContainEqual({ protocol: 'https', hostname: 'bucket.s3.amazonaws.com' });
    expect(hosts(imageRemotePatterns({ isProduction: true }))).not.toContain('bucket.s3.amazonaws.com');
  });
});
