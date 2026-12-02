'use client';

import { useQuery } from '@tanstack/react-query';

import { addressKeys } from '@/app/[locale]/(shop)/(protected)/account/_lib/queries/addresses/addressKeys';
import { getAddresses } from '@/integrations/backend/endpoints/address';

export const useAddresses = () =>
  useQuery({
    queryKey: addressKeys.list(),
    queryFn: getAddresses,
  });
