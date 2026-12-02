---
paths:
  - 'src/**'
  - 'e2e/**'
---

# Storefront project structure

- Keep Next.js entry points in `src/app`. Screen code used only by a single route lives in that route's private `_lib/`; group it by category (`components/`, `hooks/`, `queries/`, `schemas/`) and add a feature folder only when a category holds two or more features. Routes that need a signed-in Customer (`account`, `checkout`, `orders`) sit in the `(shop)/(protected)/` route group, whose one layout applies `AuthGuard`. The `(auth)` routes share one group-level `(auth)/_lib/` and have no `_lib` of their own; `src/modules/auth` keeps only the session, store and service. This applies to the shop routes `account`, `cart`, `categories`, `checkout`, `home`, `orders`, `products`, `search` and `wishlist`. Nested routes use their top-level route's `_lib`.
- Keep code shared across routes in the owning `src/modules/<module>` and import it only through the exact public entries in `scripts/check-module-boundaries.ts`. Route `_lib` files must not become dependencies of other routes or modules. Keep HTTP endpoints and API schemas in `src/integrations/backend`. See [ADR 0003](../../../docs/adr/0003-route-local-screen-code.md) for the decision.
- Put business logic used across routes in the owning `src/modules/<module>`. Put generic UI in `src/shared/components` and generic helpers in `src/shared/utils` (cn lives in `src/shared/styles`, currency in `src/shared/formatting`).
- Keep HTTP endpoints, OpenAPI and transitional MSW handlers in `src/integrations/backend`.
- Use TanStack Query for server state, Zustand for shared client state, and the URL for filters, sorting and pagination.
- Keep `*.test.ts(x)` beside the code or flow entry it exercises. Shared Vitest setup lives in `src/testing/setup.ts`, shared render support in `src/testing/render.tsx`; Playwright specs live in `e2e`.

See [the current structure](../../../docs/architecture/README.md) for concrete paths.
