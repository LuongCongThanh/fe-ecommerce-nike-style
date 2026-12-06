import { http } from 'msw';
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

import { BROWSER_REQUEST_TIMEOUT_MS, getBrowserBackendClient } from '@/shared/api/browser-client';

const server = setupServer();

beforeAll(() => {
  server.listen({ onUnhandledRequest: 'error' });
});
afterEach(() => {
  server.resetHandlers();
  vi.restoreAllMocks();
});
afterAll(() => {
  server.close();
});

describe('browser backend client', () => {
  it('gives up on a stalled request with REQUEST_TIMEOUT after BROWSER_REQUEST_TIMEOUT_MS', async () => {
    // Backend tắt thì rewrite `/api/v1` treo mãi: handler không bao giờ trả lời.
    server.use(http.get(`${window.location.origin}/api/v1/categories`, () => new Promise<never>(() => undefined)));
    // Thay đồng hồ thật 10 giây bằng một signal đã hết giờ, để test không phải chờ.
    const timeout = vi.spyOn(AbortSignal, 'timeout').mockImplementation(() => AbortSignal.abort(new DOMException('Timed out', 'TimeoutError')));

    await expect(getBrowserBackendClient().GET('/api/v1/categories')).rejects.toMatchObject({ status: 0, code: 'REQUEST_TIMEOUT' });
    expect(timeout).toHaveBeenCalledWith(BROWSER_REQUEST_TIMEOUT_MS);
  });
});
