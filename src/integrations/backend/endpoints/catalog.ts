import { getBrowserBackendClient } from '@/integrations/backend/client/browser-client';
import { createCatalogApi } from '@/integrations/backend/endpoints/catalog.api';
import type { CategoryNode, ColorOption, ProductDetail, ProductPage, ProductQuery, SizeOption } from '@/integrations/backend/models/catalog';

/** be-demo public catalog from the browser, through the Next.js `/api/v1` rewrite (next.config.ts). */
const catalog = () => createCatalogApi(getBrowserBackendClient());

export async function getProducts(query: ProductQuery = {}): Promise<ProductPage> {
  return catalog().getProducts(query);
}

export async function getProductBySlug(slug: string): Promise<ProductDetail> {
  return catalog().getProductBySlug(slug);
}

/** Visible Category tree; roots and children ordered by the back-office sort order. */
export async function getCategoryTree(): Promise<CategoryNode[]> {
  return catalog().getCategoryTree();
}

/** Visible sizes, in display order — the PLP size filter. */
export async function getSizes(): Promise<SizeOption[]> {
  return catalog().getSizes();
}

/** Visible colors — the PLP color filter. */
export async function getColors(): Promise<ColorOption[]> {
  return catalog().getColors();
}
