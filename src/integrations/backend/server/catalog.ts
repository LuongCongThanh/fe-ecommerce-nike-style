import 'server-only';

import { createCatalogApi } from '@/integrations/backend/endpoints/catalog.api';
import type { CategoryNode, ColorOption, ProductDetail, ProductPage, ProductQuery, SizeOption } from '@/integrations/backend/models/catalog';
import { createServerBackendClient } from '@/integrations/backend/server/backend-client';

/**
 * Public catalog reader for Server Components: the same implementation as `endpoints/catalog.ts`, bound
 * to a new anonymous server client on every call (uncached, 5 s timeout, no retry). Product 404 surfaces
 * as `ApiError` here; the catalog prefetch layer turns it into `null` like the browser hook does.
 */
const catalog = () => createCatalogApi(createServerBackendClient());

export async function getProductsServer(query: ProductQuery = {}): Promise<ProductPage> {
  return catalog().getProducts(query);
}

export async function getProductBySlugServer(slug: string): Promise<ProductDetail> {
  return catalog().getProductBySlug(slug);
}

export async function getCategoryTreeServer(): Promise<CategoryNode[]> {
  return catalog().getCategoryTree();
}

export async function getSizesServer(): Promise<SizeOption[]> {
  return catalog().getSizes();
}

export async function getColorsServer(): Promise<ColorOption[]> {
  return catalog().getColors();
}
