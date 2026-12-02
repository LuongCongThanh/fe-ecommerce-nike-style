'use client';

import { useQuery } from '@tanstack/react-query';

import { orderKeys } from '@/app/[locale]/(shop)/products/_lib/queries/orderKeys';
import { getOrders } from '@/shared/api/endpoints/orders';

export const useOrders = () =>
  useQuery({
    queryKey: orderKeys.list(),
    queryFn: getOrders,
  });
