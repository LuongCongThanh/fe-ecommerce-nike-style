import 'client-only';

import type { BackendClient } from '@/integrations/backend/client/backend-client';
import { createBackendClient } from '@/integrations/backend/client/backend-client';
import type { SessionStore } from '@/integrations/backend/client/session-store';
import { createMemorySessionStore } from '@/integrations/backend/client/session-store';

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

/** The tab's client: the page origin, so requests go through the `/api/v1` rewrite; refresh on 401 enabled. */
export function getBrowserBackendClient(): BackendClient {
  assertBrowser();
  browserClient ??= createBackendClient({ baseUrl: window.location.origin, session: getBrowserSessionStore(), refresh: true });
  return browserClient;
}
