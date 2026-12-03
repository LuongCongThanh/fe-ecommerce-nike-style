import type { AuthUser } from '@/app/[locale]/(auth)/_lib/api/auth';

export function isAdminRole(role: AuthUser['role'] | undefined | null): boolean {
  return role === 'admin' || role === 'staff';
}
