import { expect, test } from '@playwright/test';

interface ProductPage {
  readonly data: ReadonlyArray<{ readonly name: string }>;
  readonly meta: { readonly total: number };
}

function isProductPage(body: unknown): body is ProductPage {
  if (typeof body !== 'object' || body === null || !('data' in body) || !('meta' in body)) return false;
  const { data, meta } = body;
  return (
    Array.isArray(data) &&
    data.every((item: unknown) => typeof item === 'object' && item !== null && 'name' in item && typeof item.name === 'string') &&
    typeof meta === 'object' &&
    meta !== null &&
    'total' in meta &&
    typeof meta.total === 'number'
  );
}

test.describe('Storefront on the real Backend', () => {
  test('the /api/v1 proxy reaches the Backend product list', async ({ request }) => {
    const response = await request.get('/api/v1/products?limit=1');

    expect(response.status()).toBe(200);
    const body: unknown = await response.json();
    expect(isProductPage(body)).toBe(true);
  });

  test('/vi/products renders the first Backend product in the server HTML, or the empty state', async ({ request }) => {
    const list: unknown = await (await request.get('/api/v1/products?limit=1')).json();
    if (!isProductPage(list)) throw new Error('unexpected product list shape');

    const page = await request.get('/vi/products');

    expect(page.status()).toBe(200);
    const html = await page.text();
    const first = list.data[0];
    expect(html).toContain(first === undefined ? 'Chưa có sản phẩm phù hợp' : first.name);
  });

  test('refresh without a cookie is a 401 error body', async ({ request }) => {
    const response = await request.post('/api/v1/auth/refresh');

    expect(response.status()).toBe(401);
    expect(await response.json()).toMatchObject({ statusCode: 401, message: expect.anything(), requestId: expect.any(String) });
  });
});
