'use client';

// Hallmark redesign · design-system: DESIGN.md · scope: app page (functional, no enrichment)
import Link from 'next/link';

import { useLocale, useTranslations } from 'next-intl';

import { OrderStatusBadge } from '@/app/[locale]/(shop)/(protected)/orders/_lib/components/shared/OrderStatusBadge';
import { useOrders } from '@/app/[locale]/(shop)/(protected)/orders/_lib/queries/orders/useOrders';
import { formatOrderDate } from '@/app/[locale]/(shop)/(protected)/orders/_lib/utils/formatOrderDate';
import { QueryState } from '@/shared/components/QueryState';
import { formatCurrency } from '@/shared/formatting/currency';

/**
 * Fetches client-side via `useOrders()` rather than taking a server-fetched prop — the mock auth token
 * only ever lives in browser memory (Decision #90), so a server-side fetch here would always 401/empty
 * regardless of whether the customer is actually signed in.
 */
export function OrdersClient(): React.JSX.Element {
  const locale = useLocale();
  const t = useTranslations('common');
  const tOrder = useTranslations('order');
  const { data: orders, isLoading, isError, refetch } = useOrders();

  return (
    <QueryState
      isLoading={isLoading}
      error={isError ? new Error(tOrder('loadError')) : null}
      onRetry={() => {
        refetch().catch(() => {
          /* error state already surfaced via isError */
        });
      }}
      loadingLabel={t('loading')}
      errorTitle={tOrder('loadError')}
      errorDescription={tOrder('retryHint')}
      errorFallbackDescription={t('errorDescription')}
      retryLabel={t('retry')}
    >
      {orders === undefined ? null : orders.length === 0 ? (
        <p className="text-muted-foreground py-10 text-center">Bạn chưa có đơn hàng nào.</p>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <Link
              key={order.id}
              href={`/${locale}/orders/${String(order.id)}`}
              className="bg-card hover:border-secondary-300 focus-visible:ring-ring block rounded-xl border p-4 transition-[border-color,box-shadow] duration-(--duration-fast) ease-out hover:shadow-sm focus-visible:ring-2 focus-visible:outline-none"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-medium">Đơn #{order.code}</p>
                  <p className="text-muted-foreground text-sm">{formatOrderDate(order.created_at, locale)}</p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  <p className="text-primary font-semibold">{formatCurrency(order.total)}</p>
                  <OrderStatusBadge status={order.status} />
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </QueryState>
  );
}
