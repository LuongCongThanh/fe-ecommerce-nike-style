'use client';

import { useQuery } from '@tanstack/react-query';

import { addressKeys } from '@/app/[locale]/(shop)/account/addresses/_lib/queries/addressKeys';
import { getAddresses } from '@/integrations/backend/endpoints/address';

export const useAddresses = () =>
  useQuery({
    queryKey: addressKeys.list(),
    queryFn: getAddresses,
  });
