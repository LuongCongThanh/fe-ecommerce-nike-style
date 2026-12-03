import { afterEach, describe, expect, it, vi } from 'vitest';

// The origin is read once at module load, so each test loads a fresh copy after stubbing the environment.
async function loadFresh(): Promise<typeof import('@/shared/api/legacy/base-url')> {
  vi.resetModules();
  return import('@/shared/api/legacy/base-url');
}

afterEach(() => {
  vi.resetModules();
});

describe('API_BASE_URL', () => {
  it('is the configured Storefront origin', async () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://shop.example');
    const { API_BASE_URL } = await loadFresh();

    expect(API_BASE_URL).toBe('https://shop.example');
  });

  it('falls back to the local Storefront when the origin is unset', async () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', undefined);
    const { API_BASE_URL } = await loadFresh();

    expect(API_BASE_URL).toBe('http://localhost:3000');
  });
});
