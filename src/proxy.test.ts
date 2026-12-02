// @vitest-environment node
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
});
