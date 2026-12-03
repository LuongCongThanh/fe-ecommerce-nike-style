// Hallmark redesign · design-system: DESIGN.md · scope: app page (functional, no enrichment)
'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';

import { useTranslations } from 'next-intl';

import { CatalogProductGrid } from '@/app/[locale]/(shop)/products/_lib/components/listing/CatalogProductGrid';
import { useCatalogListing } from '@/app/[locale]/(shop)/products/_lib/hooks/useCatalogListing';
import { Button } from '@/shared/components/Button';
import { Pagination } from '@/shared/components/Pagination';

interface CategoryClientProps {
  readonly categorySlug: string;
}

export function CategoryClient({ categorySlug }: CategoryClientProps): React.JSX.Element {
  const tProduct = useTranslations('product');
  const { data, isLoading, isError, onPageChange } = useCatalogListing(categorySlug);
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  // Any query param other than `category` itself is a narrowing filter (price, sort, gender…) —
  // this is what an empty result set with an active filter should offer to clear (UI/UX audit
  // finding, PLP § 3: empty state had no way back to the unfiltered listing).
  const hasActiveFilters = Array.from(searchParams.keys()).some((key) => key !== 'category');

  function clearFilters(): void {
    router.push(pathname);
  }

  if (isLoading) {
    return <p className="text-muted-foreground py-16 text-center text-sm">Đang tải sản phẩm…</p>;
  }

  if (isError || data === undefined) {
    return (
      <div className="flex min-h-100 flex-col items-center justify-center gap-1 rounded-xl border border-dashed py-16 text-center">
        <h3 className="text-lg font-semibold">Không thể tải sản phẩm</h3>
        <p className="text-muted-foreground text-sm">Vui lòng thử lại sau.</p>
      </div>
    );
  }

  if (data.data.length === 0) {
    return (
      <div className="flex min-h-100 flex-col items-center justify-center gap-3 rounded-xl border border-dashed py-16 text-center">
        <div className="space-y-1">
          <h3 className="text-lg font-semibold">Không tìm thấy sản phẩm nào</h3>
          <p className="text-muted-foreground text-sm">Thử thay đổi bộ lọc để tìm thấy nhiều kết quả hơn.</p>
        </div>
        {hasActiveFilters ? (
          <Button type="button" variant="outline" size="sm" onClick={clearFilters} className="cursor-pointer">
            Xoá bộ lọc
          </Button>
        ) : null}
      </div>
    );
  }

  return (
    <div className="space-y-8">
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
  );
}
