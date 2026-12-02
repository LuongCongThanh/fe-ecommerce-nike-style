import type { AuthUser } from '@/integrations/backend/endpoints/auth';

/** Shared account contract used by guard and profile; form validation belongs to the feature. */
export type User = AuthUser;
