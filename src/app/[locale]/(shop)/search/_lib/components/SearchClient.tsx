'use client';

import { SearchX } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { CatalogProductGrid } from '@/app/[locale]/(shop)/products/_lib/components/listing/CatalogProductGrid';
import { useProductSearchListing } from '@/app/[locale]/(shop)/search/_lib/hooks/useProductSearchListing';
import { Pagination } from '@/shared/components/Pagination';
import { QueryState } from '@/shared/components/QueryState';

export function SearchClient(): React.JSX.Element {
  const t = useTranslations('common');
  const tProduct = useTranslations('product');
  const { data, isLoading, isError, refetch, query, onPageChange } = useProductSearchListing();

  return (
    <QueryState
      isLoading={isLoading}
      error={isError ? new Error(tProduct('loadError')) : null}
      onRetry={() => {
        refetch().catch(() => {
          /* error state already surfaced via isError */
        });
      }}
      loadingLabel={t('loading')}
      errorTitle={tProduct('loadError')}
      errorDescription={t('errorDescription')}
      errorFallbackDescription={t('errorDescription')}
      retryLabel={t('retry')}
    >
      {data === undefined ? null : data.data.length === 0 ? (
        <div className="flex min-h-100 flex-col items-center justify-center rounded-2xl border border-dashed text-center">
          <SearchX className="text-muted-foreground mb-4 size-10" />
          <h3 className="text-lg font-medium">Không tìm thấy kết quả nào cho "{query}"</h3>
          <p className="text-muted-foreground mt-1">Vui lòng kiểm tra lại chính tả hoặc thử với từ khóa khác.</p>
        </div>
      ) : (
        <div className="space-y-8">
          <div className="flex items-center justify-between">
            <p className="text-muted-foreground text-sm">
              Tìm thấy <span className="text-foreground font-medium">{data.meta.total}</span> sản phẩm phù hợp
            </p>
          </div>

          <CatalogProductGrid products={data.data} />

          {data.meta.totalPages > 1 && (
            <Pagination
              currentPage={data.meta.page}
              totalPages={data.meta.totalPages}
              onPageChange={onPageChange}
              previousLabel={tProduct('previousPage')}
              nextLabel={tProduct('nextPage')}
              navigationLabel={tProduct('pagination')}
            />
          )}
        </div>
      )}
    </QueryState>
  );
}
