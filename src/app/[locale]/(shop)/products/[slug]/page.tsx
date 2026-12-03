import { HydrationBoundary } from '@tanstack/react-query';

import { ProductDetailPageClient } from '@/app/[locale]/(shop)/products/_lib/components/detail/ProductDetailPageClient';
import { prefetchProductDetail } from '@/app/[locale]/(shop)/products/_lib/server/prefetchCatalog';

interface ProductPageProps {
  readonly params: Promise<{
    locale: string;
    slug: string;
  }>;
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { locale, slug } = await params;
  const dehydratedState = await prefetchProductDetail(slug);

  return (
    <HydrationBoundary state={dehydratedState}>
      <ProductDetailPageClient slug={slug} locale={locale} />
    </HydrationBoundary>
  );
}
