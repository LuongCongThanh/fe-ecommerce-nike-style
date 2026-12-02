// @vitest-environment node
import { readdirSync } from 'node:fs';
import { join } from 'node:path';

import { NextRequest, NextResponse } from 'next/server';
import { describe, expect, it, vi } from 'vitest';

const { intlMiddleware } = vi.hoisted(() => ({ intlMiddleware: vi.fn() }));
vi.mock('next-intl/middleware', () => ({
  default: () => intlMiddleware.mockImplementation(() => NextResponse.next()),
}));

const { proxy } = await import('@/proxy');

function makeRequest(path: string, cookies: Record<string, string> = {}): NextRequest {
  const request = new NextRequest(new URL(path, 'http://localhost:3000'));
  Object.entries(cookies).forEach(([name, value]) => {
    request.cookies.set(name, value);
  });
  return request;
}

describe('proxy', () => {
  it('serves the root offline fallback without a locale redirect', () => {
    const res = proxy(makeRequest('/~offline'));
    expect(res.status).toBe(200);
    expect(res.headers.get('location')).toBeNull();
    expect(intlMiddleware).not.toHaveBeenCalled();
  });

  it('redirects to login when accessing a protected path without a token', () => {
    const res = proxy(makeRequest('/vi/checkout'));
    expect(res.status).toBe(307);
    expect(res.headers.get('location')).toContain('/vi/login');
  });

  it('redirects to login when opening orders without a token', () => {
    const res = proxy(makeRequest('/vi/orders/42'));
    expect(res.status).toBe(307);
    expect(res.headers.get('location')).toContain('/vi/login');
  });

  it('lets a logged-in user through to a protected path', () => {
    const res = proxy(makeRequest('/vi/checkout', { access_token: 'tok' }));
    expect(res.status).not.toBe(307);
  });

  it('protects exactly the shop routes that sit in the (protected) route group', () => {
    const shop = join(process.cwd(), 'src/app/[locale]/(shop)');
    const routesIn = (dir: string) =>
      readdirSync(dir, { withFileTypes: true })
        .filter((entry) => entry.isDirectory() && !entry.name.startsWith('(') && !entry.name.startsWith('_'))
        .map((entry) => entry.name);
    const protectedRoutes = routesIn(join(shop, '(protected)'));
    const publicRoutes = routesIn(shop);

    expect(protectedRoutes.sort()).toEqual(['account', 'checkout', 'orders']);
    const redirectsToLogin = (route: string) =>
      proxy(makeRequest(`/vi/${route}`))
        .headers.get('location')
        ?.includes('/login') ?? false;

    expect(protectedRoutes.filter((route) => !redirectsToLogin(route))).toEqual([]);
    expect(publicRoutes.filter(redirectsToLogin)).toEqual([]);
  });
});
