---
status: accepted
---

# Backend code follows the same shared-or-module rule as screen code

> Where Endpoints and request functions live is replaced by [ADR 0005](0005-one-endpoint-list-request-functions-in-routes.md): one Endpoint list in `src/shared/api/endpoints.ts`, request functions in the owning route's `_lib/api/`. The rest of this ADR (clients, schemas, MSW, environment readers) stands.

Code the Storefront uses to talk to the Backend is placed by who uses it, like screen code (ADR 0003): what several routes use, or what every call needs, lives in `src/shared/api/`; what one route uses lives in that route's `_lib`. There is no `src/integrations` folder at the end of the migration.

- `src/shared/api/`: the browser and server clients, the session store, `ApiError`, the generated contract (`generated/openapi.ts`), and the endpoints, mappers, schemas and models several routes use (the catalog, orders, profile, the saved address shape).
- A route's `_lib`: an endpoint with its schema and model that only that route calls (`checkout/_lib` for the checkout endpoint, `cart/_lib` for the cart), and screen-only schemas such as the address-book form in `account/_lib/schemas/addresses/`.
- `src/shared/utils/` and `src/shared/lib/env.ts`: helpers with no Backend tie, such as `VIETNAM_PHONE_REGEX` and the environment readers.
- `src/testing/msw/`: the MSW stand-in for the Backend (handlers, fixtures, the browser and server workers and their adapters). The handlers import endpoints and schemas from route `_lib` folders, and `src/shared` may not import `src/app`, so MSW cannot live in `src/shared`. It stays out of production builds (`check:no-msw`, the ESLint guard on its path).

The dependency direction stays `src/app → src/shared`: a route `_lib` endpoint imports the client from `src/shared/api`, never the other way.

## Migration

1. Storefront PR 201: environment readers merged into `src/shared/lib/env.ts`, the address form and the phone pattern out of `integrations`.
2. Done in the next Storefront PR: `src/integrations/backend` moved to `src/shared/api/`, MSW to `src/testing/msw/`, `server/catalog` to `products/_lib/server/`. The legacy endpoints only one route calls (auth, cart, checkout, address, order transitions, wishlist) wait in `src/shared/api/` for step 3, so they move only once.
3. Tickets 50–53 write each flow's new endpoint straight into its route `_lib` (or `src/shared/api/` when several routes call it) and delete the legacy one.

## Considered options

- **Keep `src/integrations` as one Backend boundary holding every endpoint.** One folder to fix on a Contract Version bump, but it is a second "shared" with its own rule; code one route uses would sit far from that route, against ADR 0003.
- **Models and schemas in route `_lib`, endpoints in a shared folder.** An endpoint parses with the schema and returns the model, so the shared endpoint would import `src/app`, which ESLint forbids.

## Consequences

- A Contract Version bump touches `src/shared/api/` and the route `_lib` folders whose endpoints changed; `tsc` finds them through the generated `paths` types.
- A form schema may differ from the transport schema (ADR 0001) and keeps in step with it through `satisfies z.ZodType<…>`.
