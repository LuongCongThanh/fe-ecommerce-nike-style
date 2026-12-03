'use client';

import { useQuery } from '@tanstack/react-query';

import { getAddresses } from '@/app/[locale]/(shop)/(protected)/account/_lib/api/address';
import { addressKeys } from '@/app/[locale]/(shop)/(protected)/account/_lib/queries/addresses/addressKeys';

export const useAddresses = () =>
  useQuery({
    queryKey: addressKeys.list(),
    queryFn: getAddresses,
  });
