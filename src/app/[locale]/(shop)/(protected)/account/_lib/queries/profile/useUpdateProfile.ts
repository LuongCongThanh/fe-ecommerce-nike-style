'use client';

import { useQueryClient } from '@tanstack/react-query';

import { updateProfile } from '@/app/[locale]/(shop)/(protected)/account/_lib/api/profile';
import type { Profile } from '@/shared/api/schemas/profile/profile.schema';
import { useApiMutation } from '@/shared/queries/useApiMutation';

const profileKey = ['profile'] as const;

export const useUpdateProfile = () => {
  const qc = useQueryClient();
  return useApiMutation({
    mutationFn: async (data: Partial<Profile>) => updateProfile(data),
    successMessage: 'Cập nhật thông tin thành công',
    errorFallback: 'Cập nhật thông tin thất bại. Vui lòng thử lại.',
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: profileKey });
    },
  });
};
