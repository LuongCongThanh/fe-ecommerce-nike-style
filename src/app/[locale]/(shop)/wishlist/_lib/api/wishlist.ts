import { apiClient } from '@/shared/api/client/fetcher';
import { ENDPOINTS } from '@/shared/api/endpoints';
import type { Product, WishlistItem } from '@/shared/api/schemas/wishlist/wishlist.schema';
import { API_BASE_URL } from '@/shared/lib/env';

/** Resolves live Product data for a set of wishlist productIds — WishlistItem never caches display fields (mirrors Cart's `getSkusByIds`). */
export async function getProductsByIds(productIds: string[]): Promise<Product[]> {
  if (productIds.length === 0) return [];
  const data = await apiClient.get<{ data: Product[] }>(`${API_BASE_URL}${ENDPOINTS.wishlist.products}`, { ids: productIds.join(',') });
  return data.data;
}

/** Merges the guest wishlist into the signed-in account's wishlist — union by Product, dedupe, no quantity concept (glossary.md — Merge Wishlist). */
export async function mergeWishlistAfterLogin(items: WishlistItem[]): Promise<Product[]> {
  const data = await apiClient.post<{ data: Product[] }>(`${API_BASE_URL}${ENDPOINTS.wishlist.merge}`, { items });
  return data.data;
}
