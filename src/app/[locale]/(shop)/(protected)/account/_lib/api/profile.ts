import { ENDPOINTS } from '@/shared/api/endpoints';
import { apiClient } from '@/shared/api/legacy/fetcher';
import type { Profile, ProfileUpdateInput } from '@/shared/api/schemas/profile.schema';
import { ProfileSchema, ProfileUpdateInputSchema } from '@/shared/api/schemas/profile.schema';
import { API_BASE_URL } from '@/shared/config/env';

// Domain type lives once in `@/shared/api/schemas/profile.schema`; re-exported under the storefront's existing
// `StorefrontProfile` name. See `orders.ts` for why (same convention, same reasoning).
export type StorefrontProfile = Profile;

export async function getProfile(): Promise<StorefrontProfile> {
  return apiClient.get<StorefrontProfile>(`${API_BASE_URL}${ENDPOINTS.profile.me}`, undefined, { schema: ProfileSchema });
}

export async function updateProfile(data: ProfileUpdateInput): Promise<StorefrontProfile> {
  const parsed = ProfileUpdateInputSchema.parse(data);
  return apiClient.patch<StorefrontProfile>(`${API_BASE_URL}${ENDPOINTS.profile.update}`, parsed, { schema: ProfileSchema });
}
