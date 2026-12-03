import type { AuthUser } from '@/shared/api/endpoints/auth';

export function isAdminRole(role: AuthUser['role'] | undefined | null): boolean {
  return role === 'admin' || role === 'staff';
}
