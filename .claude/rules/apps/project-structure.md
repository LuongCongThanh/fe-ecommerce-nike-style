---
paths:
  - 'src/**'
  - 'e2e/**'
---

# Storefront project structure

- Keep Next.js entry points in `src/app`. Place screen UI, React hooks, queries and orchestration under the owning module in `src/modules/<module>`. Create folders only when needed.
- Exception: the `account` and `orders` routes have no screen module. Screen code used only by one of these routes (components, hooks, queries, form schemas, tests) lives beside it in a private `_lib/` folder (`components/`, `hooks/`, `queries/`, `schemas/`): `src/app/[locale]/(shop)/account/<route>/_lib/` for `profile` and `addresses`, `src/app/[locale]/(shop)/orders/_lib/` for orders (URL `/orders`, outside `account`). Each top-level route has exactly one `_lib`; nested routes such as `orders/[id]` use their top-level route's `_lib`. Code shared with other routes (`auth`, `orders` cache keys and service) stays in `src/modules`.
- Put business logic used across routes in the owning `src/modules/<module>`. Put generic UI in `src/shared/components` and generic helpers in `src/shared/utils` (cn lives in `src/shared/styles`, currency in `src/shared/formatting`).
- Keep HTTP endpoints, OpenAPI and transitional MSW handlers in `src/integrations/backend`.
- Use TanStack Query for server state, Zustand for shared client state, and the URL for filters, sorting and pagination.
- Keep `*.test.ts(x)` beside the code or flow entry it exercises. Shared Vitest setup lives in `src/testing/setup.ts`, shared render support in `src/testing/render.tsx`; Playwright specs live in `e2e`.

See [the current structure](../../../docs/architecture/README.md) for concrete paths.
