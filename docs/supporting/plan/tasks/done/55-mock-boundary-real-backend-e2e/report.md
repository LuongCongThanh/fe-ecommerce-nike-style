# Report 55: Ranh giới MSW và Playwright trên Backend thật

## Đã làm

- `adapters/browser.ts`, `adapters/server.ts`: `import()` MSW nằm trong `if (process.env.NEXT_PUBLIC_API_MOCKING === 'true')` viết literal ngay tại `if`. `env/config.ts`: `IS_API_MOCKING` so sánh literal `process.env.NEXT_PUBLIC_API_MOCKING === 'true'`, bỏ nhánh `VITE_API_MOCKING` (`readEnv` vẫn dùng cho `VITE_SITE_URL`). Không còn consumer nào của `IS_API_MOCKING` trong `src/`; giữ lại theo spec.
- `src/shared/lib/env.ts`: `NODE_ENV=production` kèm `NEXT_PUBLIC_API_MOCKING=true` thì `parseEnv` ném lỗi nêu tên biến. Test: production + `true` bị từ chối, production + `false` được; development/test vẫn cho `true`.
- Worker: `public/mockServiceWorker.js` bỏ khỏi git, thêm vào `.gitignore`; bỏ khoá `msw.workerDirectory`; `predev` chạy `msw init public --save=false`, `prebuild` xoá file (kiểm: pnpm 11 chạy cả hai hook; `pnpm dev` tạo lại file, `pnpm build` xoá).
- `eslint.config.mjs`: block `src/**/*.{ts,tsx}` cấm `msw`, `msw/*`, `@/integrations/backend/mocks/*`, `@/integrations/backend/testing/*`; ngoại lệ hai thư mục đó, hai adapter, `src/testing/**`, `**/*.test.{ts,tsx}`. Block lặp lại `paths` `next/router`, `next/head` của cấu hình gốc vì `no-restricted-imports` ở block sau thay block trước.
- `scripts/check-no-msw.ts` (`pnpm check:no-msw`), hằng `MSW_MARKERS` export; test 12 case (từng chuỗi, output server, file không phải JS, worker trong `public/`, thiếu build). CI: job `build` và `production-browser` chạy ngay sau `pnpm run build`.
- `playwright.real-backend.config.ts` (project `real-backend`, `localhost:3102`, `E2E_PORTS.realBackendApp`), `e2e/real-backend/global-setup.ts`, `e2e/real-backend/catalog-smoke.spec.ts` (3 case theo spec), script `test:e2e:real-backend`. `playwright.config.ts` bỏ qua `**/real-backend/**`. `e2e/production/mock-boundary.spec.ts`: `/mockServiceWorker.js` trả 404.
- Docs: `docs/canonical/architecture/api-integration.md` (mục MSW boundary), `docs/canonical/testing/strategy.md` (tầng "E2E Backend local", gate PR có `check:no-msw`), `README.md` (lệnh chạy).

## Bằng chứng

`pnpm check:no-msw` trên build của `dev` trước khi sửa (`NEXT_PUBLIC_API_MOCKING=false`), **fail**, 26 vấn đề; 5 dòng đầu:

```text
MSW found in the production build (26):
- public/mockServiceWorker.js exists and would be served in production.
- .next/static/chunks/690.9d0c6f3a7fb3fb25.js: mockServiceWorker, [MSW], setupWorker
- .next/server/instrumentation.js: msw/node
- .next/server/app/page.js: msw/browser
```

Các dòng còn lại: `msw/browser` trong mọi trang server dưới `.next/server/app/**/page.js`.

Sau khi sửa, build với env của job `build` và của job `production-browser`: `No MSW in the production build.`

`NODE_ENV=production NEXT_PUBLIC_SITE_URL=http://localhost:3000 API_ORIGIN=http://localhost:8080 NEXT_PUBLIC_API_MOCKING=true pnpm build`: exit 1,

```text
Error [EnvValidationError]: Invalid environment variables:
  - NEXT_PUBLIC_API_MOCKING: must not be "true" when NODE_ENV=production (MSW never ships in a production build)
```

File tạm `src/modules/mswProbe.ts` import `@/integrations/backend/mocks/handlers` (đã xoá, không commit): `pnpm exec eslint` báo `no-restricted-imports` "MSW handlers, fixtures and workers are for development and tests only; production code must not import them".

## Backend thật

- Môi trường: be-demo nhánh `dev` (Contract Version `openapi-v0.9.0`), `npm run build && node dist/main` với `.env` của máy (PostgreSQL native, Redis của workspace), cổng 8080; `GET /api/v1/health/ready` 200; 10 Sản phẩm `ACTIVE`.
- `pnpm build && E2E_BACKEND_ORIGIN=http://localhost:8080 pnpm test:e2e:real-backend`: 3 pass (proxy 200 đúng shape; `/vi/products` SSR chứa tên Sản phẩm đầu tiên; refresh không cookie 401 với `statusCode`, `message`, `requestId`).
- Không đặt `E2E_BACKEND_ORIGIN`: config dừng với `E2E_BACKEND_ORIGIN is required, e.g. …`. Backend không chạy (`http://localhost:8099`): global setup dừng với `Backend is not ready at http://localhost:8099/api/v1/health/ready (no response). Start it from the workspace root with mprocs …`.

## Kiểm tra

- Focused: `pnpm exec vitest run scripts/check-no-msw.test.ts src/shared/lib src/integrations/backend/env src/integrations/backend/adapters`: 54 pass.
- `pnpm lint`, `format:check`, `docs:check`, `typecheck`, `test` (1372 pass), `build`, `check:no-msw`, `test:e2e:production` (5 pass, gồm `mock-boundary.spec.ts`) đạt.
- Dev với MSW: `pnpm exec playwright test --project=chromium --workers=1`: 22 pass, không sửa spec nào; `public/mockServiceWorker.js` được `predev` tạo lại.
- `git ls-files public/mockServiceWorker.js`: rỗng.

## Ghi chú

- `pnpm dev` của Next tự chèn khối "nextjs-agent-rules" vào `AGENTS.md`; đã gỡ, không thuộc ticket.
- Wishlist (F23) không đổi; build production vẫn hiện wishlist nhưng chưa có Backend.
