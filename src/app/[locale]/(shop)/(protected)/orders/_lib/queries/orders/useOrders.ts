'use client';

import { useQuery } from '@tanstack/react-query';

import { orderKeys } from '@/app/[locale]/(shop)/products/_lib/queries/orderKeys';
import { getOrders } from '@/integrations/backend/endpoints/orders';

export const useOrders = () =>
  useQuery({
    queryKey: orderKeys.list(),
    queryFn: getOrders,
  });
