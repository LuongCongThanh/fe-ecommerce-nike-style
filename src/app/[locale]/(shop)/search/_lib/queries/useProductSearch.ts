'use client';

import { useQuery } from '@tanstack/react-query';

import { getProducts } from '@/app/[locale]/(shop)/products/_lib/api/catalog';
import { catalogKeys } from '@/app/[locale]/(shop)/products/_lib/queries/catalogKeys';
import { buildSearchQuery } from '@/app/[locale]/(shop)/products/_lib/queries/catalogQuery';
import { normalizeSearchQuery } from '@/app/[locale]/(shop)/products/_lib/utils/catalogUrlState';

/**
 * Search results — the same list call PLP uses, scoped to `q` only. Deliberately has no category,
 * gender, sort or price state so Search never reads or writes the PLP filter URL-state (issue #11).
 * Keying by `(query, page)` means a slow, older request can never overwrite a newer one's result.
 */
export function useProductSearch(query: string, page: number) {
  const q = normalizeSearchQuery(query);
  return useQuery({
    queryKey: catalogKeys.search(q, page),
    enabled: q.length > 0,
    queryFn: async () => getProducts(buildSearchQuery(q, page)),
  });
}
