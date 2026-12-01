// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/integrations/backend/client/api-error';
import { unwrap } from '@/integrations/backend/client/backend-client';
import { createMemorySessionStore } from '@/integrations/backend/client/session-store';
import { createServerBackendClient, SERVER_REQUEST_TIMEOUT_MS } from '@/integrations/backend/server/backend-client';

vi.mock('server-only', () => ({}));

const fetchMock = vi.fn<typeof fetch>();
const json = (body: unknown, status = 200): Response =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

beforeEach(() => {
  vi.stubEnv('API_ORIGIN', 'http://backend.test');
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  fetchMock.mockReset();
});

async function failure(): Promise<unknown> {
  return createServerBackendClient()
    .GET('/api/v1/sizes')
    .then(unwrap)
    .then(
      () => undefined,
      (error: unknown) => error,
    );
}

describe('server backend client: error mapping', () => {
  it('rethrows Next.js internal errors instead of turning them into NETWORK_ERROR', async () => {
    const internal = Object.assign(new Error('NEXT_HTTP_ERROR_FALLBACK;404'), { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' });
    fetchMock.mockRejectedValue(internal);

    expect(await failure()).toBe(internal);
  });

  it('maps a plain network failure to NETWORK_ERROR', async () => {
    fetchMock.mockRejectedValue(new TypeError('fetch failed'));

    expect(await failure()).toMatchObject({ status: 0, code: 'NETWORK_ERROR' });
  });

  it('maps an abort while waiting for headers to REQUEST_TIMEOUT', async () => {
    fetchMock.mockRejectedValue(new DOMException('timed out', 'TimeoutError'));

    expect(await failure()).toMatchObject({ status: 0, code: 'REQUEST_TIMEOUT' });
  });

  it('maps an abort while reading the body to REQUEST_TIMEOUT, not INVALID_RESPONSE', async () => {
    const stalled = new Response(
      new ReadableStream({
        start(controller) {
          controller.error(new DOMException('timed out', 'TimeoutError'));
        },
      }),
      { status: 200 },
    );
    fetchMock.mockResolvedValue(stalled);

    const error = await failure();
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status: 0, code: 'REQUEST_TIMEOUT' });
  });

  it('keeps INVALID_RESPONSE for a body that is not JSON', async () => {
    fetchMock.mockResolvedValue(new Response('<html>', { status: 200 }));

    expect(await failure()).toMatchObject({ status: 200, code: 'INVALID_RESPONSE' });
  });
});

describe('server backend client: isolation', () => {
  it('sends each request with only its own session token when two clients run in parallel', async () => {
    fetchMock.mockImplementation(() => Promise.resolve(json([])));
    const alice = createServerBackendClient({ session: createMemorySessionStore('token-alice') });
    const bob = createServerBackendClient({ session: createMemorySessionStore('token-bob') });

    await Promise.all([alice.GET('/api/v1/sizes'), bob.GET('/api/v1/colors'), alice.GET('/api/v1/colors'), bob.GET('/api/v1/sizes')]);

    const sent = fetchMock.mock.calls.map(([, init]) => new Headers(init?.headers).get('Authorization'));
    expect([...sent].sort()).toEqual(['Bearer token-alice', 'Bearer token-alice', 'Bearer token-bob', 'Bearer token-bob']);
  });

  it('sends no Authorization and no cookie without a session, uncached with a timeout', async () => {
    fetchMock.mockResolvedValue(json([]));

    await createServerBackendClient().GET('/api/v1/sizes');

    const [, init] = fetchMock.mock.calls[0] ?? [];
    const headers = new Headers(init?.headers);
    expect(headers.get('Authorization')).toBeNull();
    expect(headers.get('Cookie')).toBeNull();
    expect(init?.credentials).toBe('omit');
    expect(init?.cache).toBe('no-store');
    expect(init?.signal).toBeInstanceOf(AbortSignal);
    expect(SERVER_REQUEST_TIMEOUT_MS).toBe(5000);
  });

  it('never refreshes on the server: a 401 is returned as UNAUTHENTICATED after one request', async () => {
    fetchMock.mockResolvedValue(json({ statusCode: 401, message: 'Unauthorized', requestId: 'r1' }, 401));

    const error = await createServerBackendClient({ session: createMemorySessionStore('expired') })
      .GET('/api/v1/sizes')
      .then(unwrap)
      .catch((caught: unknown) => caught);

    expect(error).toMatchObject({ status: 401, code: 'UNAUTHENTICATED', requestId: 'r1' });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
