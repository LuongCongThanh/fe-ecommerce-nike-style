import { HydrationBoundary } from '@tanstack/react-query';

import { CategoryPageClient } from '@/app/[locale]/(shop)/categories/_lib/components/CategoryPageClient';
import { prefetchCategoryListing } from '@/app/[locale]/(shop)/products/_lib/server/prefetchCatalog';
import { toSearchParams } from '@/app/[locale]/(shop)/products/_lib/utils/catalogUrlState';

interface CategoryPageProps {
  readonly params: Promise<{
    slug: string;
  }>;
  readonly searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function CategoryPage({ params, searchParams }: CategoryPageProps) {
  const { slug } = await params;
  const dehydratedState = await prefetchCategoryListing(slug, toSearchParams(await searchParams));

  return (
    <HydrationBoundary state={dehydratedState}>
      <CategoryPageClient slug={slug} />
    </HydrationBoundary>
  );
}
