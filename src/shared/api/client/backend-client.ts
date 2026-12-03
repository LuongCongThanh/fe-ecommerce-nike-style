import type { Client } from 'openapi-fetch';
import createClient from 'openapi-fetch';

import { ApiError } from '@/shared/api/client/api-error';
import type { SessionStore } from '@/shared/api/client/session-store';
import { ENDPOINTS } from '@/shared/api/endpoints';
import type { paths } from '@/shared/api/generated/openapi';

/** The typed `/api/v1` client: paths, query, body and responses checked against the pinned contract. */
export type BackendClient = Client<paths>;

export interface BackendClientOptions {
  /** '' in the browser (same origin, through the rewrite); `readServerApiOrigin()` on the server. */
  readonly baseUrl: string;
  readonly session: SessionStore;
  /** true: a 401 calls POST /api/v1/auth/refresh once, then retries. Always false on the server. */
  readonly refresh: boolean;
  /** Default 'same-origin' (browser); the server passes 'omit'. */
  readonly credentials?: RequestCredentials;
  readonly cache?: RequestCache;
  readonly timeoutMs?: number;
  /** Called when the refresh returns 401: the session has been cleared. Task 50 wires it to the auth store. */
  readonly onSessionExpired?: () => void;
  /** Injected in tests; defaults to globalThis.fetch. */
  readonly fetch?: typeof fetch;
  /**
   * Gives an error thrown by `fetch` a chance to propagate untouched before it becomes an `ApiError`.
   * The server passes Next's `unstable_rethrow`, so framework control-flow errors reach Next.
   */
  readonly rethrow?: (error: unknown) => void;
}

const AUTH_PATH = '/api/v1/auth/';
const REFRESH_PATH = ENDPOINTS.contract.authRefresh;

/** Maps a failure with no usable response: timeout (ours or the caller's TimeoutError), cancel, or network. */
function noResponseError(error: unknown, timedOut: boolean): ApiError {
  const name = error instanceof Error ? error.name : '';
  if (timedOut || name === 'TimeoutError') return new ApiError(0, 'REQUEST_TIMEOUT', 'Request timed out');
  if (name === 'AbortError') return new ApiError(0, 'REQUEST_CANCELED', 'Request canceled');
  return new ApiError(0, 'NETWORK_ERROR', 'Network request failed');
}

/**
 * Sends a `Request` as `fetch(url, init)`: the same request on the wire, in the shape the repo's fetch
 * mocks and Next's patched `fetch` observe (cache, credentials and signal as init fields).
 */
async function fetchAsUrlAndInit(request: Request): Promise<Response> {
  const hasBody = request.method !== 'GET' && request.method !== 'HEAD';
  return globalThis.fetch(request.url, {
    method: request.method,
    headers: request.headers,
    body: hasBody ? await request.arrayBuffer() : undefined,
    credentials: request.credentials,
    cache: request.cache,
    redirect: request.redirect,
    signal: request.signal,
  });
}

/**
 * Creates a client that owns transport only: base URL, auth header, one refresh on 401, timeout and
 * error mapping. Each instance has its own refresh promise; nothing is shared at module level.
 */
export function createBackendClient(options: BackendClientOptions): BackendClient {
  const { session, timeoutMs } = options;
  const credentials = options.credentials ?? 'same-origin';
  const baseFetch = options.fetch ?? fetchAsUrlAndInit;
  let inFlightRefresh: Promise<'refreshed' | 'expired'> | null = null;

  function withAuth(request: Request): Request {
    const token = session.getAccessToken();
    const headers = new Headers(request.headers);
    if (token !== null && token !== '') headers.set('Authorization', `Bearer ${token}`);
    else headers.delete('Authorization');
    return new Request(request, { headers, credentials, cache: options.cache });
  }

  /** Sends one request with a timeout; reads the body so a stall or bad JSON maps to an `ApiError`. */
  async function send(request: Request): Promise<Response> {
    const timeout = timeoutMs === undefined ? null : AbortSignal.timeout(timeoutMs);
    const signal = timeout === null ? request.signal : AbortSignal.any([request.signal, timeout]);
    try {
      const response = await baseFetch(new Request(request, { signal }));
      const text = await response.text();
      // openapi-fetch parses every 2xx body as JSON; a body that is not JSON is the Backend's fault, not ours.
      if (response.ok && text !== '') {
        try {
          JSON.parse(text);
        } catch {
          throw new ApiError(response.status, 'INVALID_RESPONSE', 'Response body is not valid JSON');
        }
      }
      return new Response(response.status === 204 ? null : text, {
        status: response.status,
        statusText: response.statusText,
        headers: response.headers,
      });
    } catch (error) {
      if (error instanceof ApiError) throw error;
      options.rethrow?.(error);
      throw noResponseError(error, timeout?.aborted === true);
    }
  }

  /** One refresh per instance at a time; concurrent 401s wait on the same promise. */
  async function refreshSession(base: string): Promise<'refreshed' | 'expired'> {
    inFlightRefresh ??= (async () => {
      try {
        // No body and no Authorization: the browser sends the HttpOnly `refresh_token` cookie itself.
        const response = await send(new Request(`${base}${REFRESH_PATH}`, { method: 'POST', credentials: 'same-origin' }));
        if (response.status === 401) {
          session.setAccessToken(null);
          options.onSessionExpired?.();
          return 'expired';
        }
        if (!response.ok) throw await ApiError.fromResponse(response);
        const body = (await response.json()) as { accessToken?: unknown };
        if (typeof body.accessToken !== 'string') throw new ApiError(response.status, 'INVALID_RESPONSE', 'Refresh response has no access token');
        session.setAccessToken(body.accessToken);
        return 'refreshed';
      } finally {
        inFlightRefresh = null;
      }
    })();
    return inFlightRefresh;
  }

  async function authFetch(request: Request): Promise<Response> {
    // Cloned before the first send, so a retry can resend the body.
    const retryable = request.clone();
    const response = await send(withAuth(request));
    const { origin, pathname } = new URL(request.url);
    if (response.status !== 401 || !options.refresh || pathname.startsWith(AUTH_PATH)) return response;

    // The refresh goes to the origin of the request that failed: the page in the browser.
    const outcome = await refreshSession(origin);
    if (outcome === 'expired') return response;
    // Retried once; a second 401 is returned as is and never triggers another refresh.
    return send(withAuth(retryable));
  }

  return createClient<paths>({ baseUrl: options.baseUrl, fetch: authFetch });
}

/** Returns `data`, or throws the `ApiError` mapped from `error` and the response status. */
export function unwrap<T>(result: { data?: T; error?: unknown; response: Response }): T {
  if (!result.response.ok) throw ApiError.fromPayload(result.response.status, result.error);
  // A 2xx carries the body typed by the contract; only a 204 has none, and its operation types `data` as never.
  return result.data as T;
}
