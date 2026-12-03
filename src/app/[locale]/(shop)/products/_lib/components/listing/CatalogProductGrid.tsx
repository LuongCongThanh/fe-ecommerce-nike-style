// Hallmark redesign · design-system: DESIGN.md · scope: app page (functional, no enrichment)
// Apple Design pass · §8 the reveal points down the page, in reading order · §14 reduced motion
'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { useLocale, useTranslations } from 'next-intl';

import type { ProductSummary } from '@/app/[locale]/(shop)/products/_lib/api/catalog.api';
import { ProductCard } from '@/app/[locale]/(shop)/products/_lib/components/shared/ProductCard';
import { SPRING_MOVE } from '@/shared/styles/motion';

interface CatalogProductGridProps {
  readonly products: readonly ProductSummary[];
  /** Rendered under the empty-state message — e.g. a "clear filters" button when the caller knows
   * an active filter narrowed the result set to zero (UI/UX audit finding, PLP § 3). Omit for
   * contexts with no filters to clear (search results, PDP related-products). */
  readonly emptyStateAction?: React.ReactNode;
  /** Per-product overlay action (client composition only; never pass from a Server Component). Omit for no action. */
  readonly renderWishlistAction?: (productId: string) => React.ReactNode;
}

/** Cards keep arriving after the eighth — the *stagger* stops, so a full page never feels slow. */
const MAX_STAGGERED_CARDS = 8;
const STAGGER_STEP_SECONDS = 0.035;

/** PLP, Category, Search and related-products grid; a card shows the lowest active Variant price. */
export function CatalogProductGrid({ products, emptyStateAction, renderWishlistAction }: CatalogProductGridProps): React.JSX.Element {
  const locale = useLocale();
  const t = useTranslations('product');
  const prefersReducedMotion = useReducedMotion() ?? false;

  if (products.length === 0) {
    return (
      <div className="border-border flex min-h-100 flex-col items-center justify-center gap-3 border-y py-16 text-center">
        <p className="font-display text-xl font-semibold tracking-tight">{t('noProducts')}</p>
        <p className="text-muted-foreground max-w-sm text-sm leading-6">{t('noProductsDescription')}</p>
        {emptyStateAction}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-12">
      {products.map((product, index) => {
        return (
          <motion.div
            key={product.id}
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              ...(prefersReducedMotion ? { duration: 0.2, ease: 'easeOut' } : SPRING_MOVE),
              delay: prefersReducedMotion ? 0 : Math.min(index, MAX_STAGGERED_CARDS) * STAGGER_STEP_SECONDS,
            }}
          >
            <ProductCard
              id={product.id}
              name={product.name}
              slug={product.slug}
              price={product.minPrice}
              images={product.imageUrl === null ? [] : [product.imageUrl]}
              locale={locale}
              isPriceRange={product.minPrice !== product.maxPrice}
              wishlistAction={renderWishlistAction?.(product.id)}
            />
          </motion.div>
        );
      })}
    </div>
  );
}
