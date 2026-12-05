'use client';

import Link from 'next/link';

import { useQuery } from '@tanstack/react-query';
import { ArrowUpRight } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';

import { CategoryCard } from '@/app/[locale]/(shop)/home/_lib/components/CategoryCard';
import { HomeCarousel } from '@/app/[locale]/(shop)/home/_lib/components/HomeCarousel';
import { HomeSectionHeading } from '@/app/[locale]/(shop)/home/_lib/components/HomeSectionHeading';
import { HomeVisual } from '@/app/[locale]/(shop)/home/_lib/components/HomeVisual';
import { placeholderImage } from '@/app/[locale]/(shop)/home/_lib/content/home-content';
import { getProducts } from '@/app/[locale]/(shop)/products/_lib/api/catalog';
import type { ProductSummary } from '@/app/[locale]/(shop)/products/_lib/api/catalog.api';
import { ProductCard } from '@/app/[locale]/(shop)/products/_lib/components/shared/ProductCard';
import { catalogKeys } from '@/app/[locale]/(shop)/products/_lib/queries/catalogKeys';
import { HOME_NEW_ARRIVALS_QUERY as NEWEST } from '@/app/[locale]/(shop)/products/_lib/queries/catalogQuery';
import { useCategoryTree } from '@/app/[locale]/(shop)/products/_lib/queries/useCategoryTree';
import { QueryState } from '@/shared/components/QueryState';
import { Reveal } from '@/shared/components/Reveal';
import { Skeleton } from '@/shared/components/Skeleton';

const MAX_CATEGORIES = 6;
// Bằng `limit` của HOME_NEW_ARRIVALS_QUERY; skeleton chỉ vẽ số thẻ thấy được trên desktop.
const NEW_ARRIVALS_COUNT = 5;
const NEW_ARRIVALS_SKELETONS = 4;

function EmptyBlock({ title, description }: { readonly title: string; readonly description: string }): React.JSX.Element {
  return (
    <div className="border-border mt-6 border border-dashed px-6 py-10 text-center">
      <p className="text-foreground font-semibold">{title}</p>
      <p className="text-muted-foreground mx-auto mt-2 max-w-md text-sm leading-relaxed">{description}</p>
    </div>
  );
}

function CategoriesBlock(): React.JSX.Element {
  const locale = useLocale();
  const t = useTranslations('home.readyToWear.categories');
  const tCommon = useTranslations('common');
  const { data, isLoading, error, refetch } = useCategoryTree();
  const categories = (data?.tree ?? []).slice(0, MAX_CATEGORIES);

  return (
    <div>
      <h3 className="text-foreground text-lg font-semibold">{t('title')}</h3>
      <QueryState
        isLoading={isLoading}
        error={error}
        onRetry={refetch}
        loadingFallback={
          <div className="mt-6 grid grid-cols-3 gap-4 sm:grid-cols-6" aria-hidden="true">
            {Array.from({ length: MAX_CATEGORIES }).map((_, index) => (
              <Skeleton key={`category-skeleton-${index.toString()}`} className="aspect-square rounded-xl" />
            ))}
          </div>
        }
        loadingLabel={tCommon('loading')}
        errorTitle={tCommon('errorTitle')}
        errorDescription={tCommon('errorDescription')}
        errorFallbackDescription={tCommon('errorDescription')}
        retryLabel={tCommon('retry')}
      >
        {categories.length === 0 ? (
          <EmptyBlock title={t('emptyTitle')} description={t('emptyDescription')} />
        ) : (
          <ul className="mt-6 grid grid-cols-3 gap-x-4 gap-y-6 sm:grid-cols-6">
            {categories.map((category) => (
              <li key={category.id}>
                <CategoryCard
                  name={category.name}
                  image={placeholderImage(category.slug, '600x600', category.name)}
                  href={`/${locale}/categories/${category.slug}`}
                />
              </li>
            ))}
          </ul>
        )}
      </QueryState>
    </div>
  );
}

function NewArrivalsBlock(): React.JSX.Element {
  const locale = useLocale();
  const t = useTranslations('home.readyToWear.newArrivals');
  const tCommon = useTranslations('common');
  // Same key and query as the SSR prefetch in `prefetchHome`, so the products arrive hydrated.
  const { data, isLoading, error, refetch } = useQuery({ queryKey: catalogKeys.products(NEWEST), queryFn: async () => getProducts(NEWEST) });
  const products: readonly ProductSummary[] = (data?.data ?? []).slice(0, NEW_ARRIVALS_COUNT);

  return (
    <div>
      <h3 className="text-foreground text-lg font-semibold">{t('title')}</h3>
      <QueryState
        isLoading={isLoading}
        error={error}
        onRetry={refetch}
        loadingFallback={
          <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4" aria-hidden="true">
            {Array.from({ length: NEW_ARRIVALS_SKELETONS }).map((_, index) => (
              <Skeleton key={`new-arrival-skeleton-${index.toString()}`} className="aspect-[4/5] rounded-xl" />
            ))}
          </div>
        }
        loadingLabel={tCommon('loading')}
        errorTitle={tCommon('errorTitle')}
        errorDescription={tCommon('errorDescription')}
        errorFallbackDescription={tCommon('errorDescription')}
        retryLabel={tCommon('retry')}
      >
        {products.length === 0 ? (
          <EmptyBlock title={t('emptyTitle')} description={t('emptyDescription')} />
        ) : (
          <HomeCarousel
            className="mt-6"
            label={t('title')}
            previousLabel={t('previous')}
            nextLabel={t('next')}
            slideLabel={(index, total) => `${index.toString()} / ${total.toString()}`}
            slideClassName="basis-[70%] sm:basis-[45%] lg:basis-1/4"
            slides={products.map((product) => ({
              id: product.id,
              content: (
                <ProductCard
                  id={product.id}
                  name={product.name}
                  slug={product.slug}
                  price={product.minPrice}
                  images={product.imageUrl === null ? [] : [product.imageUrl]}
                  isPriceRange={product.minPrice !== product.maxPrice}
                  badges={['new']}
                  locale={locale}
                />
              ),
            }))}
          />
        )}
      </QueryState>
    </div>
  );
}

/** Section 5: ready-to-wear, from the real catalog (categories and the newest products, both prefetched on the server). */
export function SectionReadyToWear(): React.JSX.Element {
  const locale = useLocale();
  const t = useTranslations('home.readyToWear');

  return (
    <section id="ready-to-wear" aria-labelledby="ready-to-wear-title" className="bg-background scroll-mt-(--header-offset)">
      <Reveal className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="grid items-end gap-8 lg:grid-cols-[1fr_0.6fr] lg:gap-16">
          <div className="flex flex-col items-start gap-6">
            <HomeSectionHeading headingId="ready-to-wear-title" eyebrow={t('eyebrow')} title={t('title')} subtitle={t('subtitle')} />
            <Link
              href={`/${locale}/products`}
              className="text-foreground border-foreground hover:text-muted-foreground focus-visible:ring-ring inline-flex items-center gap-2 border-b pb-1 text-sm font-semibold transition-colors focus-visible:ring-2 focus-visible:outline-none"
            >
              {t('viewAll')}
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
          <HomeVisual
            section="ready-to-wear"
            src="/images/categories/quan.jpg"
            alt={t('imageAlt')}
            sizes="(max-width: 1024px) 100vw, 36vw"
            className="hidden aspect-[4/3] lg:block"
          />
        </div>
        <div className="mt-12 flex flex-col gap-14">
          <CategoriesBlock />
          <NewArrivalsBlock />
        </div>
      </Reveal>
    </section>
  );
}
