'use client';

import { useQuery } from '@tanstack/react-query';

import { getProductBySlug } from '@/app/[locale]/(shop)/products/_lib/api/catalog';
import { catalogKeys } from '@/app/[locale]/(shop)/products/_lib/queries/catalogKeys';
import { ApiError } from '@/shared/api/errors/api-error';

/** PDP lookup by slug. `null` means the API has no ACTIVE Product with that slug (404). */
export function useProduct(slug: string) {
  return useQuery({
    queryKey: catalogKeys.product(slug),
    queryFn: async () => {
      try {
        return await getProductBySlug(slug);
      } catch (error) {
        if (error instanceof ApiError && error.status === 404) return null;
        throw error;
      }
    },
  });
}
