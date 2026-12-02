'use client';

import { useQuery } from '@tanstack/react-query';

import { orderKeys } from '@/app/[locale]/(shop)/products/_lib/queries/orderKeys';
import { getOrder } from '@/integrations/backend/endpoints/orders';

export const useOrder = (id: string) =>
  useQuery({
    queryKey: orderKeys.detail(id),
    queryFn: async () => getOrder(id),
  });
