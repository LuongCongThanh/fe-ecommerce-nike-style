import { z } from 'zod';

export const WishlistItemSchema = z.object({
  productId: z.string(),
});

export type WishlistItem = z.infer<typeof WishlistItemSchema>;

/**
 * Sellable/stock unit of the mock-API Product below. Price lives here, not on the Product: SKUs of
 * one Product may differ in price. `color` and `size` both `null` mark the hidden 1:1 SKU of a
 * Product with no Variant.
 */
export interface Sku {
  id: string;
  price: number;
  stock: number;
  color: string | null;
  size: string | null;
}

/**
 * Product as the mock wishlist API (`/api/wishlist/*`, served by MSW) returns it. Not the be-demo
 * catalog model: that one is `ProductDetail` in `endpoints/catalog.api.ts`.
 */
export interface Product {
  id: string;
  slug: string;
  name: string;
  description: string;
  images: string[];
  categoryId: string;
  gender: 'men' | 'women' | 'kids' | 'unisex';
  skus: Sku[];
  rating: number;
  reviewCount: number;
}
