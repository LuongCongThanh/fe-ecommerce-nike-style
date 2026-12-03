'use client';

import { useQuery } from '@tanstack/react-query';

import { getOrder } from '@/app/[locale]/(shop)/(protected)/orders/_lib/api/orders';
import { orderKeys } from '@/app/[locale]/(shop)/products/_lib/queries/orderKeys';

export const useOrder = (id: string) =>
  useQuery({
    queryKey: orderKeys.detail(id),
    queryFn: async () => getOrder(id),
  });
