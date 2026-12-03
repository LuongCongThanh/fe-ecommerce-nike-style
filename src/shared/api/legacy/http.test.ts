import { http as mswHttp, HttpResponse } from 'msw';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

import { API_BASE_URL, apiClient } from '@/shared/api/legacy/http';
import { server } from '@/testing/msw/msw-server';

const PROBE_URL = `${API_BASE_URL}/api/legacy-http-probe`;

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => {
  server.resetHandlers();
  vi.resetModules();
});
afterAll(() => server.close());

/** The query string the server received for a GET with these params. */
async function receivedSearch(url: string, params?: Parameters<typeof apiClient.get>[1]): Promise<string> {
  server.use(mswHttp.get('*/api/legacy-http-probe', ({ request }) => HttpResponse.json({ search: new URL(request.url).search })));
  const body = await apiClient.get<{ search: string }>(url, params);
  return body.search;
}

describe('apiClient query params', () => {
  it('sends the url untouched without params or with only empty values', async () => {
    expect(await receivedSearch(PROBE_URL)).toBe('');
    expect(await receivedSearch(PROBE_URL, { a: undefined, b: null })).toBe('');
  });

  it('repeats array keys and stringifies scalars', async () => {
    expect(await receivedSearch(PROBE_URL, { page: 2, size: ['M', 'L'], q: 'a b' })).toBe('?page=2&size=M&size=L&q=a+b');
  });

  it('appends to a query already in the url', async () => {
    expect(await receivedSearch(`${PROBE_URL}?a=1`, { b: true })).toBe('?a=1&b=true');
  });
});

describe('API_BASE_URL', () => {
  // The origin is read once at module load, so each test loads a fresh copy after stubbing the environment.
  async function loadFresh(): Promise<typeof import('@/shared/api/legacy/http')> {
    vi.resetModules();
    return import('@/shared/api/legacy/http');
  }

  it('is the configured Storefront origin', async () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://shop.example');
    const fresh = await loadFresh();

    expect(fresh.API_BASE_URL).toBe('https://shop.example');
  });

  it('falls back to the local Storefront when the origin is unset', async () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', undefined);
    const fresh = await loadFresh();

    expect(fresh.API_BASE_URL).toBe('http://localhost:3000');
  });
});
