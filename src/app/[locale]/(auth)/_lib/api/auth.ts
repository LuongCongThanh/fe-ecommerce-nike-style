import type { AuthSessionResponse, RefreshSessionResponse } from '@/app/[locale]/(auth)/_lib/schemas/auth-response.schema';
import { AuthSessionResponseSchema, RefreshSessionResponseSchema } from '@/app/[locale]/(auth)/_lib/schemas/auth-response.schema';
import { ENDPOINTS } from '@/shared/api/endpoints';
import { API_BASE_URL } from '@/shared/api/legacy/base-url';
import { apiClient } from '@/shared/api/legacy/fetcher';
import type { Profile } from '@/shared/api/schemas/profile.schema';

// Domain type lives once in `@/shared/api/schemas/common`; re-exported under the storefront's existing
// `AuthUser` name — a login/register response's `user` is the same account Profile `GET /api/auth/me/`
// returns, so it's the same schema, not a fourth hand-typed shape. See `orders.ts` for the convention.
export type AuthUser = Profile;
export type { AuthSessionResponse, RefreshSessionResponse };

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

export interface ResetPasswordPayload {
  token: string;
  uid: string;
  password: string;
}

export interface ForgotPasswordPayload {
  email: string;
}

export async function login(payload: LoginPayload): Promise<AuthSessionResponse> {
  return apiClient.post<AuthSessionResponse>(`${API_BASE_URL}${ENDPOINTS.auth.login}`, payload, {
    skipRefresh: true,
    schema: AuthSessionResponseSchema,
  });
}

export async function register(payload: RegisterPayload): Promise<AuthSessionResponse> {
  return apiClient.post<AuthSessionResponse>(`${API_BASE_URL}${ENDPOINTS.auth.register}`, payload, {
    skipRefresh: true,
    schema: AuthSessionResponseSchema,
  });
}

/**
 * `refreshToken` is sent explicitly in the body rather than riding a cookie — mock-phase deviation
 * from ADR-0010, see docs/architecture/README.md, Session boundary (historical mock limitation) and `src/testing/msw/mocks/auth-fixtures.ts`.
 */
export async function refreshSession(refreshToken: string): Promise<RefreshSessionResponse> {
  return apiClient.post<RefreshSessionResponse>(
    `${API_BASE_URL}${ENDPOINTS.auth.refresh}`,
    { refreshToken },
    {
      skipRefresh: true,
      schema: RefreshSessionResponseSchema,
    },
  );
}

export async function forgotPassword(payload: ForgotPasswordPayload): Promise<void> {
  await apiClient.post<unknown>(`${API_BASE_URL}${ENDPOINTS.auth.forgotPassword}`, payload, {
    skipRefresh: true,
  });
}

export async function resetPassword(payload: ResetPasswordPayload): Promise<void> {
  await apiClient.post<unknown>(
    `${API_BASE_URL}${ENDPOINTS.auth.resetPassword}`,
    {
      token: payload.token,
      uid: payload.uid,
      new_password1: payload.password,
      new_password2: payload.password,
    },
    {
      skipRefresh: true,
    },
  );
}

export async function logout(refreshToken: string): Promise<void> {
  await apiClient.post<unknown>(
    `${API_BASE_URL}${ENDPOINTS.auth.logout}`,
    { refreshToken },
    {
      skipRefresh: true,
    },
  );
}
