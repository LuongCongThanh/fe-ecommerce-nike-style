import { unstable_rethrow } from 'next/navigation';

import 'server-only';

import type { BackendClient } from '@/integrations/backend/client/backend-client';
import { createBackendClient } from '@/integrations/backend/client/backend-client';
import type { SessionStore } from '@/integrations/backend/client/session-store';
import { anonymousSession } from '@/integrations/backend/client/session-store';
import { readServerApiOrigin } from '@/integrations/backend/env/config';

/** Abort timeout for each SSR request; the server client never retries (runtime.md). */
export const SERVER_REQUEST_TIMEOUT_MS = 5_000;

export interface ServerBackendClientOptions {
  /** A session for this request only; anonymous by default. */
  readonly session?: SessionStore;
  /** Injected in tests; defaults to globalThis.fetch. */
  readonly fetch?: typeof fetch;
}

/**
 * A new client for each call, so no session or refresh promise is shared between requests. Uncached,
 * no cookie, 5 s timeout, never refreshes. Next's control-flow errors reach the framework.
 */
export function createServerBackendClient(options: ServerBackendClientOptions = {}): BackendClient {
  return createBackendClient({
    baseUrl: readServerApiOrigin(),
    session: options.session ?? anonymousSession,
    refresh: false,
    credentials: 'omit',
    cache: 'no-store',
    timeoutMs: SERVER_REQUEST_TIMEOUT_MS,
    fetch: options.fetch,
    rethrow: unstable_rethrow,
  });
}
