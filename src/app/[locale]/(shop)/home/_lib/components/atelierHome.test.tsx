import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NextIntlClientProvider } from 'next-intl';
import type { AbstractIntlMessages } from 'use-intl';
import { afterEach, describe, expect, it } from 'vitest';

import { SectionContact } from '@/app/[locale]/(shop)/home/_lib/components/SectionContact';
import { SectionFabrics } from '@/app/[locale]/(shop)/home/_lib/components/SectionFabrics';
import { SectionOpening } from '@/app/[locale]/(shop)/home/_lib/components/SectionOpening';
import { SectionReadyToWear } from '@/app/[locale]/(shop)/home/_lib/components/SectionReadyToWear';
import { SectionSuitStyles } from '@/app/[locale]/(shop)/home/_lib/components/SectionSuitStyles';
import { SectionTailoringProcess } from '@/app/[locale]/(shop)/home/_lib/components/SectionTailoringProcess';
import type { CategoryNode, ProductSummary } from '@/app/[locale]/(shop)/products/_lib/api/catalog.api';
import { catalogKeys } from '@/app/[locale]/(shop)/products/_lib/queries/catalogKeys';
import { HOME_NEW_ARRIVALS_QUERY, toCategoryData } from '@/app/[locale]/(shop)/products/_lib/queries/catalogQuery';
import { resetSceneSignals, sceneSignals } from '@/app/[locale]/(shop)/home/_lib/motion/sceneSignals';
import { ApiError } from '@/shared/api/errors/api-error';
import common from '@/lang/en/common.json';
import enHome from '@/lang/en/home.json';
import product from '@/lang/en/product.json';
import viHome from '@/lang/vi/home.json';
import viCommon from '@/lang/vi/common.json';
import viProduct from '@/lang/vi/product.json';

const CATEGORIES: CategoryNode[] = [
  { id: 'c-1', slug: 'quan-au', name: 'Quần âu', children: [] },
  { id: 'c-2', slug: 'ao-so-mi', name: 'Áo sơ mi', children: [] },
];

const PRODUCTS: ProductSummary[] = [
  { id: 'p-1', slug: 'quan-au-xam', name: 'Quần âu xám', gender: 'MEN', imageUrl: null, minPrice: 650000, maxPrice: 650000 },
];

interface CatalogSeed {
  readonly categories: CategoryNode[];
  readonly products: ProductSummary[];
}

/** Seeds the cache the way `prefetchHome` hydrates it on the server, so no request leaves the test. */
function seededQueryClient(seed: CatalogSeed): QueryClient {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Number.POSITIVE_INFINITY } } });
  queryClient.setQueryData(catalogKeys.categories(), toCategoryData(seed.categories));
  queryClient.setQueryData(catalogKeys.products(HOME_NEW_ARRIVALS_QUERY), {
    data: seed.products,
    meta: { page: 1, total: seed.products.length, totalPages: 1 },
  });
  return queryClient;
}

/** Puts both catalog queries in the error state a timed-out request leaves, without sending a request. */
function failedQueryClient(error: ApiError): QueryClient {
  // retryOnMount: false giữ trạng thái lỗi khi section mount, thay vì gửi lại request.
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false, retryOnMount: false, staleTime: Number.POSITIVE_INFINITY } } });
  for (const queryKey of [catalogKeys.categories(), catalogKeys.products(HOME_NEW_ARRIVALS_QUERY)]) {
    queryClient.getQueryCache().build(queryClient, { queryKey }).setState({ status: 'error', error, fetchStatus: 'idle' });
  }
  return queryClient;
}

function renderHome(
  locale: 'vi' | 'en' = 'vi',
  seed: CatalogSeed = { categories: CATEGORIES, products: PRODUCTS },
  queryClient = seededQueryClient(seed),
) {
  const messages = (locale === 'vi'
    ? { common: viCommon, product: viProduct, home: viHome }
    : { common, product, home: enHome }) as unknown as AbstractIntlMessages;

  return render(
    <NextIntlClientProvider locale={locale} messages={messages}>
      <QueryClientProvider client={queryClient}>
        <SectionOpening />
        <SectionFabrics />
        <SectionSuitStyles />
        <SectionTailoringProcess />
        <SectionReadyToWear />
        <SectionContact />
      </QueryClientProvider>
    </NextIntlClientProvider>,
  );
}

describe('atelier home page', () => {
  afterEach(() => {
    resetSceneSignals();
  });

  it('renders the six sections in order, each with a stable anchor and its own image slot', () => {
    const { container } = renderHome();

    const sectionIds = Array.from(container.querySelectorAll(':scope > section')).map((section) => section.id);
    expect(sectionIds).toEqual(['opening', 'fabrics', 'styles', 'tailoring-process', 'ready-to-wear', 'contact']);
    for (const id of sectionIds) {
      expect(container.querySelector(`[data-home-visual="${id}"]`)).not.toBeNull();
    }
  });

  it('has one h1 and an h2 for every other section', () => {
    renderHome();

    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.id)).toEqual([
      'fabrics-title',
      'styles-title',
      'tailoring-process-title',
      'ready-to-wear-title',
      'contact-title',
    ]);
  });

  it('points "Khám phá may đo" at the tailoring process and "Mua hàng có sẵn" at the product listing', () => {
    renderHome();

    expect(screen.getByRole('link', { name: 'Khám phá may đo' })).toHaveAttribute('href', '#tailoring-process');
    expect(screen.getByRole('link', { name: 'Mua hàng có sẵn' })).toHaveAttribute('href', '/vi/products');
  });

  it('shows no Kiểu vest the tailor has not confirmed, and leads to the tailoring process instead', () => {
    renderHome();

    const styles = within(screen.getByRole('region', { name: 'Chọn kiểu cắt cùng thợ.' }));
    expect(styles.queryByRole('region', { name: 'Các kiểu vest' })).not.toBeInTheDocument();
    expect(styles.queryByRole('heading', { level: 3 })).not.toBeInTheDocument();
    expect(styles.getByText(/sau khi thợ của cửa hàng xác nhận/)).toBeInTheDocument();
    expect(styles.getByRole('link', { name: /Xem quy trình may đo/ })).toHaveAttribute('href', '#tailoring-process');
  });

  it('lets the buyer pick one illustrative colour at a time and hands it to the 3D scene', async () => {
    const user = userEvent.setup();
    renderHome();

    const navy = screen.getByRole('button', { name: 'Xanh navy' });
    await user.click(navy);
    expect(navy).toHaveAttribute('aria-pressed', 'true');
    expect(sceneSignals.swatch).toBe('navy');

    await user.click(navy);
    expect(navy).toHaveAttribute('aria-pressed', 'false');
    expect(sceneSignals.swatch).toBeNull();
  });

  it('lists the five tailoring steps in order, with the 30-day free alteration after delivery', () => {
    renderHome();

    const process = within(screen.getByRole('region', { name: 'Từ buổi tư vấn tới ngày nhận Bộ vest.' }));
    expect(process.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)).toEqual([
      'Tư vấn',
      'Đo',
      'Thử nháp',
      'Thử hoàn thiện',
      'Giao',
    ]);
    expect(process.getByText(/chỉnh miễn phí trong 30 ngày sau khi giao/)).toBeInTheDocument();
  });

  it('shows real catalog categories and products in the ready-to-wear section', () => {
    renderHome();

    const readyToWear = within(screen.getByRole('region', { name: /Mặc được ngay/ }));
    expect(readyToWear.getByRole('link', { name: 'Quần âu' })).toHaveAttribute('href', '/vi/categories/quan-au');
    expect(readyToWear.getByText('Quần âu xám')).toBeInTheDocument();
  });

  it('shows the empty states when the catalog has no categories or products', () => {
    renderHome('vi', { categories: [], products: [] });

    expect(screen.getByText('Danh mục đang được cập nhật')).toBeInTheDocument();
    expect(screen.getByText('Chưa có sản phẩm mới')).toBeInTheDocument();
  });

  it('shows a translated error with a retry, not the transport message, when the catalog request timed out', () => {
    renderHome('vi', undefined, failedQueryClient(new ApiError(0, 'REQUEST_TIMEOUT', 'Request timed out')));

    const readyToWear = within(screen.getByRole('region', { name: /Mặc được ngay/ }));
    expect(readyToWear.getAllByText('Chúng tôi không thể tải dữ liệu lúc này. Vui lòng thử lại sau.')).toHaveLength(2);
    expect(readyToWear.getAllByRole('button', { name: 'Thử lại' })).toHaveLength(2);
    expect(readyToWear.queryByText('Request timed out')).not.toBeInTheDocument();
  });

  it('marks the store contact details as pending instead of inventing them', () => {
    renderHome();

    const contact = within(screen.getByRole('region', { name: 'Đặt lịch tư vấn may đo.' }));
    expect(contact.getByText('Thông tin liên hệ đang chờ cửa hàng cung cấp')).toBeInTheDocument();
    expect(contact.getAllByText('Chờ cửa hàng cung cấp')).toHaveLength(3);
    expect(contact.getByRole('button', { name: 'Đăng ký nhận tin' })).toBeInTheDocument();
  });

  it.each(['vi', 'en'] as const)('makes no unsourced trust claim in %s', (locale) => {
    const { container } = renderHome(locale);

    expect(container.textContent).not.toMatch(/30 ngày.*đổi trả|đổi trả.*30 ngày|24\/7|chính hãng|30-day return|authentic/i);
  });
});
