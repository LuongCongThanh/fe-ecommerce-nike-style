import type { AuthUser } from '@/shared/api/endpoints/auth';

/** Shared account contract used by session and profile; form validation belongs to the feature. */
export type User = AuthUser;
