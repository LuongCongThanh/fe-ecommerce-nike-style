import { describe, expect, it } from 'vitest';

import { ROUTES } from '@/shared/routing/routes';

describe('ROUTES', () => {
  it('exposes static paths', () => {
    expect(ROUTES.HOME).toBe('/');
    expect(ROUTES.CART).toBe('/cart');
    expect(ROUTES.CHECKOUT_SUCCESS).toBe('/checkout/success');
    expect(ROUTES.AUTH.LOGIN).toBe('/login');
    expect(ROUTES.ACCOUNT.PROFILE).toBe('/account/profile');
  });

  it('builds dynamic paths from slugs and ids', () => {
    expect(ROUTES.PRODUCT('air-max')).toBe('/products/air-max');
    expect(ROUTES.ORDER(42)).toBe('/orders/42');
    expect(ROUTES.ORDER('abc')).toBe('/orders/abc');
    expect(ROUTES.ADMIN.PRODUCT_EDIT(7)).toBe('/admin/products/7/edit');
    expect(ROUTES.ADMIN.ORDER('o1')).toBe('/admin/orders/o1');
  });
});
