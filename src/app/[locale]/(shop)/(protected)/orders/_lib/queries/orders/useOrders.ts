'use client';

import { useQuery } from '@tanstack/react-query';

import { getOrders } from '@/app/[locale]/(shop)/(protected)/orders/_lib/api/orders';
import { orderKeys } from '@/app/[locale]/(shop)/products/_lib/queries/orderKeys';

export const useOrders = () =>
  useQuery({
    queryKey: orderKeys.list(),
    queryFn: getOrders,
  });
