import type { BackendClient } from '@/integrations/backend/client/backend-client';
import { unwrap } from '@/integrations/backend/client/backend-client';
import { toCategory, toColors, toDetail, toProductListParams, toProductPage, toSizes } from '@/integrations/backend/endpoints/catalog.mapper';
import type { CategoryNode, ColorOption, ProductDetail, ProductPage, ProductQuery, SizeOption } from '@/integrations/backend/models/catalog';

export interface CatalogApi {
  getProducts(query?: ProductQuery): Promise<ProductPage>;
  getProductBySlug(slug: string): Promise<ProductDetail>;
  /** Visible Category tree; roots and children ordered by the back-office sort order. */
  getCategoryTree(): Promise<CategoryNode[]>;
  /** Visible sizes, in display order — the PLP size filter. */
  getSizes(): Promise<SizeOption[]>;
  /** Visible colors — the PLP color filter. */
  getColors(): Promise<ColorOption[]>;
}

/** The one catalog implementation, for the browser and the server alike: the caller picks the client. */
export function createCatalogApi(client: BackendClient): CatalogApi {
  return {
    async getProducts(query = {}) {
      return toProductPage(unwrap(await client.GET('/api/v1/products', { params: { query: toProductListParams(query) } })));
    },
    async getProductBySlug(slug) {
      return toDetail(unwrap(await client.GET('/api/v1/products/slug/{slug}', { params: { path: { slug } } })));
    },
    async getCategoryTree() {
      return unwrap(await client.GET('/api/v1/categories')).map(toCategory);
    },
    async getSizes() {
      return toSizes(unwrap(await client.GET('/api/v1/sizes')));
    },
    async getColors() {
      return toColors(unwrap(await client.GET('/api/v1/colors')));
    },
  };
}
