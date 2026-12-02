---
paths:
  - 'src/**'
  - 'e2e/**'
---

# Storefront project structure

- Keep Next.js entry points in `src/app`. Screen code used only by a single route lives in that route's private `_lib/`; group it by category (`components/`, `hooks/`, `queries/`, `schemas/`) and add a feature folder only when a category holds two or more features. Routes that need a signed-in Customer (`account`, `checkout`, `orders`) sit in the `(shop)/(protected)/` route group, whose one layout applies `AuthGuard`. The `(auth)` routes share one group-level `(auth)/_lib/` and have no `_lib` of their own; it also holds the session, store and service, and `(auth)/_lib/guard/` is the only part of it other groups, layouts and providers may import. `(shop)/_lib/` holds only the shop layout's header and navigation (`components/`, `hooks/`); the footer and the error, not-found and offline states, which import nothing from `src/app`, live in `src/shared/components`. This applies to the shop routes `account`, `cart`, `categories`, `checkout`, `home`, `orders`, `products`, `search` and `wishlist`. Nested routes use their top-level route's `_lib`.
- A domain shared by several shop routes lives in the `_lib` of the route that owns it: the catalog and the order keys/service in `products/_lib/`, the cart in `cart/_lib/`, the wishlist in `wishlist/_lib/`. Other shop routes and the shop layout's `(shop)/_lib` import those files directly. There is no `src/modules`. Keep HTTP endpoints and API schemas in `src/integrations/backend`. See [ADR 0003](../../../docs/adr/0003-route-local-screen-code.md) for the decision.
- Put generic UI in `src/shared/components` and generic helpers in `src/shared/utils`, one file per helper (`currency.ts`, `pagination.ts`, `notification.ts`, `capture-error.ts`, `createPersistedListStore.ts`); `cn` lives in `src/shared/styles`.
- Keep HTTP endpoints, their mappers, the schemas and models of Backend responses, OpenAPI and transitional MSW handlers in `src/integrations/backend`. ADR 0004 moves this code by who uses it: what several routes use to `src/shared/api/`, what one route uses to its `_lib`, MSW to `src/testing/msw/`. Form schemas and display-only helpers go to the route `_lib` or `src/shared`; environment readers live in `src/shared/lib/env.ts` ([ADR 0004](../../../docs/adr/0004-backend-code-shared-or-module.md)).
- Use TanStack Query for server state, Zustand for shared client state, and the URL for filters, sorting and pagination.
- Keep `*.test.ts(x)` beside the code or flow entry it exercises. Shared Vitest setup lives in `src/testing/setup.ts`, shared render support in `src/testing/render.tsx`; Playwright specs live in `e2e`.

See [the current structure](../../../docs/architecture/README.md) for concrete paths.
