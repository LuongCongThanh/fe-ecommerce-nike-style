---
paths:
  - 'src/**/*.{ts,tsx}'
description: High-level dependency direction and state-ownership rules for the single-app layout.
---

# Frontend architecture

- Keep the dependency direction: `src/app` and `src/providers` -> `src/shared`. `src/shared` never imports `src/app` or `src/providers`, except the shop chrome files of ADR 0003.
- Features call the Backend through request functions built on the `src/shared/api` clients; do not add direct `fetch`/Axios calls for application endpoints.
- Use `@/*` (mapped to `src/*`) for cross-folder imports. The repo is one app at the root; `apps/admin`, `apps/cms` and `packages/*` have been removed and must not be imported.
- Do not create barrel `index.ts` files or deep-import another module's private files.
- Use TanStack Query for server state, Zustand for shared client state, React Hook Form for forms, and the URL for shareable filter/sort/pagination state.
- Put transport validation in the owning route's `_lib/schemas/` when only that route uses it, or in `src/shared/api/schemas/` when it is shared across routes or needed by shared clients. Keep every Endpoint path in `src/shared/api/endpoints.ts` and request functions in the owning route's `_lib/api/` (ADR 0004 and ADR 0005).
- Client-side auth guards exist for UX only. The backend must enforce authorization.
- Do not hand-edit `src/shared/api/generated/openapi.ts`; use `pnpm gen:api`.
- Other routes import files from the owning route's `_lib` directly (ADR 0003); there are no domain modules, so the public entry matrix in `scripts/check-module-boundaries.ts` is empty. `pnpm lint:boundaries` still rejects layer violations, unresolved imports and unregistered `src/` roots; `eslint.boundaries.mjs` holds the zones between route groups and between `src/shared` and `src/app`.
- The old roots (`src/features`, `src/lib`, `shared/ui`, `app/_composition`) are gone and no rule accepts them. When a slice moves a file, update the checker's entries, snapshot and coverage manifest in the same change.
- A known violation is recorded as one exact edge with a reason and the delivery slice that deletes it; never widen it to a folder or a wildcard. A snapshot without a consumer fails the check and must be removed.
