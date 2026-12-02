import type { User } from '@/shared/api/models/user.types';

export function isAdminRole(role: User['role'] | undefined | null): boolean {
  return role === 'admin' || role === 'staff';
}
