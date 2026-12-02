---
status: accepted
---

# Colocate single-route screen code in private route libraries

ADR 0001 keeps the App Router thin and gives business modules ownership, but route-only screen code across the shop routes is easier to maintain beside its route. Put code used by only one of `account`, `cart`, `categories`, `checkout`, `home`, `orders`, `products`, `search` or `wishlist` in that route's private `_lib/`, and code used only by the `(auth)` routes in `(auth)/_lib/`, grouped by category (`components/`, `hooks/`, `queries/`, `schemas/`, `utils/`, …). Code several routes share follows the owner-route rule below. Nested routes use their top-level route's `_lib`. This changes code ownership, not URLs, API contracts, authorization or state ownership.

Inside a category, add a feature folder only when that category holds two or more features (for example `account/_lib/queries/{addresses,profile}/`); a category with one feature keeps its files directly (`cart/_lib/components/CartClient.tsx`). A folder that only repeats the route name adds path length and allowlist entries without information. `scripts/route-lib-structure.test.ts` enforces this.

A route group may instead have one shared `_lib` (`(auth)/_lib/`) when its routes share screen code that nothing outside the group uses; its routes then have no `_lib` of their own. `(auth)` does this: the login, register, forgot-password and reset-password forms share `ApiErrorAlert`, `PasswordInput`, `useApiErrorMessage` and the form schemas. The session (`AuthGuard`, `useAuth`, `AuthRuntimeProvider`, the auth store and service) also lives in `(auth)/_lib/`; its `guard/` folder is the one part of `(auth)/_lib` that other groups, layouts and providers may import (the `core-guard` element in `eslint.boundaries.mjs`). `(auth)` stays a separate group from `(shop)` because it renders without the shop header and footer. The same test enforces this rule.

Shop routes that need a signed-in Customer (`account`, `checkout`, `orders`) sit in the `(shop)/(protected)/` route group, whose one layout applies `AuthGuard`. `PROTECTED_PATTERNS` in `src/proxy.ts` stays the server-side check; `src/proxy.test.ts` keeps the two lists in step.

A domain whose code several shop routes share lives in the `_lib` of the route that owns it; there is no `src/modules` any more. The catalog (product queries and keys, listing URL state, filters, `ProductCard`, the SSR prefetch) and the order keys and `getOrderOrNull` live in `products/_lib/`, because `/categories` and `/search` are filtered product listings, `/home` shows products, and orders are bought products; the cart lives in `cart/_lib/` and the wishlist in `wishlist/_lib/`. Other shop routes and `src/layouts` import those files directly. Code that only one of the other routes uses still goes to that route's `_lib` (`CategoryCard` in `home`, `priceRange` and `variantResolution` in `wishlist`, `useProductSearch` in `search`), and code only layouts use goes to `src/layouts` (`useHeaderSearch`). These cross-route imports are a convention: ESLint only keeps route groups apart, and `scripts/check-module-boundaries.ts` no longer has public entries for them.

This supersedes ADR 0001 for the location of screen and domain code: it now lives in route `_lib` folders, not `src/modules`. ADR 0001's dependency direction (app and layouts → shared → integrations) still holds.
