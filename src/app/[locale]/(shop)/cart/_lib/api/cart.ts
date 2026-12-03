import { ENDPOINTS } from '@/shared/api/endpoints';
import { API_BASE_URL } from '@/shared/api/legacy/base-url';
import { apiClient } from '@/shared/api/legacy/fetcher';
import type { CartItem } from '@/shared/api/schemas/cart.schema';

export interface ResolvedCartLine {
  skuId: string;
  price: number;
  stock: number;
  color: string | null;
  size: string | null;
  productId: string;
  slug: string;
  name: string;
  image: string | null;
}

export interface ResolvedCartLineWithQuantity extends ResolvedCartLine {
  quantity: number;
}

/** Resolves live price/stock/display data for a set of SKU ids — CartItem never caches this (glossary.md). */
export async function getSkusByIds(skuIds: string[]): Promise<ResolvedCartLine[]> {
  if (skuIds.length === 0) return [];
  const data = await apiClient.get<{ data: ResolvedCartLine[] }>(`${API_BASE_URL}${ENDPOINTS.cart.skus}`, { ids: skuIds.join(',') });
  return data.data;
}

/** Merges the guest cart into the signed-in account's cart (Decision #36) — sum by SKU, then clamp to `available`. */
export async function mergeCartAfterLogin(items: CartItem[]): Promise<ResolvedCartLineWithQuantity[]> {
  const data = await apiClient.post<{ data: ResolvedCartLineWithQuantity[] }>(`${API_BASE_URL}${ENDPOINTS.cart.merge}`, { items });
  return data.data;
}
