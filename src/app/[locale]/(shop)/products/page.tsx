// Hallmark redesign · design-system: DESIGN.md · scope: app page (functional, no enrichment)
import { HydrationBoundary } from '@tanstack/react-query';

import { FilterSidebar } from '@/app/[locale]/(shop)/products/_lib/components/listing/FilterSidebar';
import ProductsClient from '@/app/[locale]/(shop)/products/_lib/components/listing/ProductsClient';
import { prefetchProductsListing } from '@/app/[locale]/(shop)/products/_lib/server/prefetchCatalog';
import { toSearchParams } from '@/app/[locale]/(shop)/products/_lib/utils/catalogUrlState';
import { PageShell } from '@/shared/components/PageShell';

interface ProductsPageProps {
  readonly searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const dehydratedState = await prefetchProductsListing(toSearchParams(await searchParams));

  return (
    <HydrationBoundary state={dehydratedState}>
      <PageShell.Browse className="py-6 md:py-10">
        <div className="border-border/80 flex flex-col border-y lg:grid lg:grid-cols-[17rem_minmax(0,1fr)] lg:items-start">
          <div className="border-border/80 w-full border-b lg:sticky lg:top-(--header-offset) lg:max-h-[calc(100vh-var(--header-offset))] lg:overflow-y-auto lg:overscroll-contain lg:border-r lg:border-b-0">
            <FilterSidebar />
          </div>
          <div className="min-w-0 px-0 py-7 lg:px-8 lg:py-10">
            <ProductsClient />
          </div>
        </div>
      </PageShell.Browse>
    </HydrationBoundary>
  );
}
