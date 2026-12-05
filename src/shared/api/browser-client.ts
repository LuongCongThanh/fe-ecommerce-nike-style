import 'client-only';

import type { BackendClient } from '@/shared/api/backend-client';
import { createBackendClient } from '@/shared/api/backend-client';
import type { SessionStore } from '@/shared/api/session-store';
import { createMemorySessionStore } from '@/shared/api/session-store';

/**
 * Abort timeout for each browser request. Without it a stalled `/api/v1` rewrite (Backend down) keeps a
 * query loading for minutes and the page never reaches its error and retry state.
 */
export const BROWSER_REQUEST_TIMEOUT_MS = 10_000;

// Một instance cho mỗi tab, tạo khi dùng lần đầu: session và promise refresh thuộc về tab đó.
let browserSession: SessionStore | null = null;
let browserClient: BackendClient | null = null;

function assertBrowser(): void {
  if (typeof window === 'undefined') {
    throw new Error('The browser backend client cannot run on the server; use createServerBackendClient()');
  }
}

/** The tab's access-token store. Task 50 writes the token after login and on refresh. */
export function getBrowserSessionStore(): SessionStore {
  assertBrowser();
  browserSession ??= createMemorySessionStore();
  return browserSession;
}

/** The tab's client: the page origin, so requests go through the `/api/v1` rewrite; refresh on 401 enabled; 10 s timeout. */
export function getBrowserBackendClient(): BackendClient {
  assertBrowser();
  browserClient ??= createBackendClient({
    baseUrl: window.location.origin,
    session: getBrowserSessionStore(),
    refresh: true,
    timeoutMs: BROWSER_REQUEST_TIMEOUT_MS,
  });
  return browserClient;
}
