import type { AuthUser } from '@/app/[locale]/(auth)/_lib/api/auth';
import { forgotPassword, login, register, resetPassword } from '@/app/[locale]/(auth)/_lib/api/auth';
import { setAccessToken, setRefreshToken, setUser } from '@/app/[locale]/(auth)/_lib/stores/auth.store';
import { ensureApiMockingReady } from '@/shared/api/adapters/browser-bootstrap';

interface LoginPayload {
  email: string;
  password: string;
}

interface RegisterPayload {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

// No `toStorefrontUser` mapper here — `AuthSessionResponse['user']` (api-sdk's `AuthUser`) and the
// storefront's `AuthUser` are the same `@/shared/api/schemas/profile` type, not two shapes that happen to match.
export async function loginAction(payload: LoginPayload): Promise<AuthUser> {
  await ensureApiMockingReady();
  const data = await login(payload);
  setAccessToken(data.access);
  setRefreshToken(data.refresh);
  setUser(data.user);
  return data.user;
}

export async function registerAction(payload: RegisterPayload): Promise<AuthUser> {
  await ensureApiMockingReady();
  const data = await register(payload);
  setAccessToken(data.access);
  setRefreshToken(data.refresh);
  setUser(data.user);
  return data.user;
}

export async function forgotPasswordAction(email: string): Promise<void> {
  await ensureApiMockingReady();
  await forgotPassword({ email });
}

export async function resetPasswordAction(payload: { token: string; uid: string; password: string }): Promise<void> {
  await ensureApiMockingReady();
  await resetPassword({
    token: payload.token,
    uid: payload.uid,
    password: payload.password,
  });
}
