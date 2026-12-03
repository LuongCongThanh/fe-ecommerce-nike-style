/**
 * Where a client reads and writes the access token. The token lives in memory only: never in
 * Web Storage or the URL. The refresh token stays in the Backend's HttpOnly cookie.
 */
export interface SessionStore {
  getAccessToken(): string | null;
  setAccessToken(token: string | null): void;
}

/** A session held in memory, one per owner (a browser tab, or one server request). */
export function createMemorySessionStore(initialToken: string | null = null): SessionStore {
  let token = initialToken;
  return {
    getAccessToken: () => token,
    setAccessToken: (next) => {
      token = next;
    },
  };
}

/** No session: never returns a token and ignores writes. The default for server requests. */
export const anonymousSession: SessionStore = {
  getAccessToken: () => null,
  setAccessToken: () => undefined,
};
