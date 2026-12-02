export const ROUTES = {
  HOME: '/',
  PRODUCT: (slug: string) => `/products/${slug}`,
  CART: '/cart',
  CHECKOUT: '/checkout',
  CHECKOUT_SUCCESS: '/checkout/success',
  CHECKOUT_FAILED: '/checkout/failed',
  AUTH: {
    LOGIN: '/login',
    REGISTER: '/register',
    FORGOT_PASSWORD: '/forgot-password',
  },
  ORDERS: '/orders',
  ORDER: (id: string | number) => `/orders/${String(id)}`,
  ACCOUNT: {
    PROFILE: '/account/profile',
    ADDRESSES: '/account/addresses',
  },
} as const;
