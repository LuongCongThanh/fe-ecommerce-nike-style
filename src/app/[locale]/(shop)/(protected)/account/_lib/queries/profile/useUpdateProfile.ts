'use client';

import { useQueryClient } from '@tanstack/react-query';

import type { AuthUser } from '@/shared/api/endpoints/auth';
import { updateProfile } from '@/shared/api/endpoints/profile';
import { useApiMutation } from '@/shared/queries/useApiMutation';

const profileKey = ['profile'] as const;

export const useUpdateProfile = () => {
  const qc = useQueryClient();
  return useApiMutation({
    mutationFn: async (data: Partial<AuthUser>) => updateProfile(data),
    successMessage: 'Cập nhật thông tin thành công',
    errorFallback: 'Cập nhật thông tin thất bại. Vui lòng thử lại.',
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: profileKey });
    },
  });
};
