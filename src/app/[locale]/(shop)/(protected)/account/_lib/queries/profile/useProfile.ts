'use client';

import { useQuery } from '@tanstack/react-query';

import { getProfile } from '@/app/[locale]/(shop)/(protected)/account/_lib/api/profile';

const profileKey = ['profile'] as const;

export const useProfile = () =>
  useQuery({
    queryKey: profileKey,
    queryFn: getProfile,
  });
