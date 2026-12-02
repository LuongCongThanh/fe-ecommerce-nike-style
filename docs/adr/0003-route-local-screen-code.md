---
status: accepted
---

# Colocate single-route screen code in private route libraries

ADR 0001 keeps the App Router thin and gives business modules ownership, but route-only screen code across the shop routes is easier to maintain beside its route. Put code used by only one of `account`, `cart`, `categories`, `checkout`, `home`, `orders`, `products`, `search` or `wishlist` in that route's private `_lib/`, and code used only by the `(auth)` routes in `(auth)/_lib/`, grouped by category (`components/`, `hooks/`, `queries/`, `schemas/`, `utils/`, …); keep cross-route behavior and reusable domain code in `src/modules`. Nested routes use their top-level route's `_lib`. This changes code ownership, not URLs, API contracts, authorization or state ownership. The exact module-to-route imports remain allowlisted in `scripts/check-module-boundaries.ts`.

Inside a category, add a feature folder only when that category holds two or more features (for example `account/_lib/queries/{addresses,profile}/`); a category with one feature keeps its files directly (`cart/_lib/components/CartClient.tsx`). A folder that only repeats the route name adds path length and allowlist entries without information. `scripts/route-lib-structure.test.ts` enforces this.

A route group may instead have one shared `_lib` (`(auth)/_lib/`) when its routes share screen code that nothing outside the group uses; its routes then have no `_lib` of their own. `(auth)` does this: the login, register, forgot-password and reset-password forms share `ApiErrorAlert`, `PasswordInput`, `useApiErrorMessage` and the form schemas, while the session (`AuthGuard`, `useAuth`, the auth store and service) stays in `src/modules/auth` because layouts, providers and shop routes use it. `(auth)` stays a separate group from `(shop)` because it renders without the shop header and footer. The same test enforces this rule.

Shop routes that need a signed-in Customer (`account`, `checkout`, `orders`) sit in the `(shop)/(protected)/` route group, whose one layout applies `AuthGuard`. `PROTECTED_PATTERNS` in `src/proxy.ts` stays the server-side check; `src/proxy.test.ts` keeps the two lists in step.

This supersedes ADR 0001 only for the location of screen code used by one route; its module ownership and dependency rules continue to govern shared code.
