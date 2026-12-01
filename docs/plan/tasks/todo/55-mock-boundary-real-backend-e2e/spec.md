---
status: todo
blocked-by: [54-api-client-foundation]
pr:
kind: refactor
approved:
  files:
    - package.json
    - .gitignore
    - public/mockServiceWorker.js
    - eslint.config.mjs
    - playwright.config.ts
    - playwright.real-backend.config.ts
    - e2e/support/playwright-base.ts
    - .github/workflows/ci.yml
    - src/shared/lib/env.ts
    - scripts/check-module-boundaries.ts
  commands:
    - pnpm build
    - pnpm check:no-msw
    - pnpm exec msw init public --save=false
    - pnpm test:e2e:real-backend
    - pnpm test:e2e:production
retro-turns:
allow-test-changes: true
---

# Spec 55: Ranh giới MSW và Playwright trên Backend thật

Branch: `chore/55-mock-boundary-real-backend-e2e`

Cross-repo blocked by: —

Work Item: `P0-FND-SF-MOCK` trong Phase 0 (workspace `docs/business-implementation/phases/phase-0.md`). Mở khoá điều kiện Feature Done "không MSW trong code path phát hành" và "test trên Backend thật" cho F04, F06, F08, F09, F11 (workspace `docs/business-implementation/features.md`).

## Problem Statement

Không có gì bảo đảm build production không chứa MSW:

- `adapters/browser.ts` và `adapters/server.ts` chặn `import()` của `testing/msw-browser` và `testing/msw-server` bằng `IS_API_MOCKING`. Đây là biến export từ `env/config.ts`, không phải so sánh literal ngay trong `if`. Webpack vẫn tạo chunk cho `import()` dù build với `NEXT_PUBLIC_API_MOCKING=false`, nên handler và fixture vẫn có trong output.
- `public/mockServiceWorker.js` được commit và được phục vụ ở production. `package.json` đặt `msw.workerDirectory: ["public"]`.
- Không check tự động nào trên output build. `src/shared/lib/env.ts` cho phép `NEXT_PUBLIC_API_MOCKING=true` khi `NODE_ENV=production`.
- Không có lint rule chặn code production import `mocks/` hoặc `testing/` của `src/integrations/backend`.

Playwright chưa bao giờ chạy với Backend thật. `playwright.config.ts` (dev, MSW bật) và `playwright.production.config.ts` đều khởi động harness `e2e/support/catalog-server.ts` làm `API_ORIGIN`. `webServer` là cấu hình cấp file, nên không thêm được một project dùng Backend thật vào hai file này.

Wishlist không có user story và không có endpoint Backend. Quyết định ngày 2026-12-01 (workspace `features.md`): ẩn khỏi Storefront phát hành cho tới khi có story. Hiện wishlist lộ ra ở link và badge trong `src/layouts/components/Header.tsx`, route `src/app/[locale]/(shop)/wishlist/page.tsx` và `mergeWishlistOnLogin` trong `src/layouts/hooks/useMergeGuestDataOnLogin.ts`. `CatalogWishlistAction` chưa được nối vào grid nào.

## Solution

### 1. MSW chỉ ở development và test

- Mỗi `import()` tới module MSW nằm trong `if (process.env.NEXT_PUBLIC_API_MOCKING === 'true')`, viết literal ngay tại `if` đó, để parser webpack bỏ nhánh chết trước khi dựng chunk. Áp dụng cho `adapters/browser.ts` và `adapters/server.ts`. `IS_API_MOCKING` trong `env/config.ts` đổi thành so sánh literal `process.env.NEXT_PUBLIC_API_MOCKING === 'true'` và bỏ nhánh `VITE_API_MOCKING`.
- `src/shared/lib/env.ts`: `NODE_ENV=production` kèm `NEXT_PUBLIC_API_MOCKING=true` thì `next build/start` dừng, thông báo nêu tên biến. Có test cho schema.
- Worker file: bỏ `public/mockServiceWorker.js` khỏi git, thêm vào `.gitignore`, bỏ khoá `msw.workerDirectory` trong `package.json`. Thêm script `predev` chạy `msw init public --save=false` và `prebuild` xoá `public/mockServiceWorker.js` nếu có. Playwright dev config chạy `pnpm dev` nên vẫn có worker; Vitest dùng `msw/node`, không cần file này.
- `eslint.config.mjs`: thêm `no-restricted-imports` cấm `msw`, `msw/*`, `@/integrations/backend/mocks/*` và `@/integrations/backend/testing/*` trong `src/**`. Ngoại lệ: chính thư mục `mocks/` và `testing/`, `src/integrations/backend/adapters/{browser,server}.ts`, `src/testing/**`, `**/*.test.{ts,tsx}`. `e2e/**` và `scripts/**` không thuộc rule này.

### 2. Check tự động trên output build

- `scripts/check-no-msw.ts` (chạy bằng `tsx`), script `pnpm check:no-msw`. Script quét mọi file `.js` dưới `.next/static` và `.next/server`, fail khi gặp một trong các chuỗi `mockServiceWorker`, `[MSW]`, `msw/browser`, `msw/node`, `@mswjs/interceptors`, `setupWorker`, `setupServer`; fail khi `public/mockServiceWorker.js` tồn tại; fail khi không có `.next/BUILD_ID` (chưa build). Output liệt kê file và chuỗi tìm thấy. Danh sách chuỗi là một hằng export để test dùng lại.
- `scripts/check-no-msw.test.ts`: dựng thư mục tạm, kiểm từng chuỗi bị phát hiện, thư mục sạch thì pass, và báo lỗi khi thiếu build.
- CI: job `build` chạy `pnpm check:no-msw` ngay sau `pnpm run build`; job `production-browser` cũng vậy.
- Trước khi sửa adapters, chạy build và check trên `dev` hiện tại, ghi vào `report.md` là check **fail** (bằng chứng check bắt được lỗi thật). Sau khi sửa, ghi lại lần chạy pass.

### 3. Wishlist không tới được trong build production

Chọn feature flag gắn với mock thay vì xoá module:

- `env/config.ts` export `IS_WISHLIST_ENABLED = IS_API_MOCKING`, kèm comment: wishlist không có endpoint Backend, chỉ chạy được trên mock.
- Lý do chọn: wishlist đã phụ thuộc MSW, nên một điều kiện mô tả đúng phụ thuộc thật, không thêm biến môi trường. Mục 1 đã cấm mock trong production, nên flag luôn tắt ở production. Xoá module đụng khoảng 20 file và test cho một quyết định tạm "tới khi có story", và sẽ phải viết lại khi Backend có contract.
- `Header.tsx`: tách link và badge sang component riêng trong `src/layouts/components/` (component này gọi `useWishlist`), chỉ render khi `IS_WISHLIST_ENABLED`, để hook không bị gọi có điều kiện.
- Route `wishlist/page.tsx`: `notFound()` khi flag tắt.
- `useMergeGuestDataOnLogin`: chỉ gọi `mergeWishlistOnLogin` khi flag bật.
- Giữ nguyên module `src/modules/wishlist`, handler và fixture. Không đổi hành vi khi chạy dev với mock.
- Cập nhật matrix public entry trong `scripts/check-module-boundaries.ts` nếu consumer của `wishlist:hooks/useWishlist` đổi.

### 4. Playwright trên Backend local

- `playwright.real-backend.config.ts`: một project `real-backend` (Desktop Chrome), `testDir: './e2e/real-backend'`. Bắt buộc biến `E2E_BACKEND_ORIGIN` (ví dụ `http://localhost:8080`); thiếu biến thì config ném lỗi nêu tên biến.
- `webServer` chỉ chạy app: `pnpm start --port 3102` trên build có sẵn, giống production config. Env: `API_ORIGIN=$E2E_BACKEND_ORIGIN`, `NEXT_PUBLIC_API_MOCKING=false`, `NEXT_PUBLIC_SITE_URL=http://localhost:3102`. Dùng `localhost` thay `127.0.0.1`, vì cookie `refresh_token` của Backend có `Secure` và trình duyệt chỉ nhận cookie đó trên `http://localhost`. Thêm `realBackendApp: 3102` vào `E2E_PORTS` trong `e2e/support/playwright-base.ts`, dùng lại `sharedRunnerConfig` và `sharedUseOptions`.
- `globalSetup` (`e2e/real-backend/global-setup.ts`): `GET $E2E_BACKEND_ORIGIN/api/v1/health/ready` phải trả 200. Nếu không, dừng với thông báo chỉ cách khởi động Backend (workspace `mprocs`).
- `e2e/real-backend/catalog-smoke.spec.ts`:
  - `GET /api/v1/products?limit=1` qua origin Storefront trả 200, body đúng shape `PaginatedProductListResponseDto` (chứng minh rewrite tới Backend).
  - `/vi/products` render được: danh sách Backend có Sản phẩm thì tên Sản phẩm đầu tiên hiện trong HTML SSR; danh sách rỗng thì hiện empty state. Không dùng dữ liệu cố định.
  - `POST /api/v1/auth/refresh` không cookie qua origin Storefront trả 401 với body `ErrorResponseDto`.
- `playwright.config.ts` thêm `**/real-backend/**` vào `testIgnore`. `playwright.production.config.ts` chỉ đọc `./e2e/production` nên không cần sửa.
- Script `test:e2e:real-backend`: `playwright test --config=playwright.real-backend.config.ts`. Không thêm vào CI PR (CI Storefront không có Backend); suite full-stack hằng đêm thuộc workspace#01. Ghi cách chạy vào `docs/testing/strategy.md` (bảng tầng test) và `README.md` nếu README có mục lệnh test.

## Phạm vi

Trong phạm vi: `src/integrations/backend/adapters/{browser,server}.ts`, `src/integrations/backend/env/config.ts` và test, `src/shared/lib/env.ts` và test, `public/mockServiceWorker.js` (xoá khỏi git), `.gitignore`, `package.json` (scripts, bỏ khoá `msw`), `eslint.config.mjs`, `scripts/check-no-msw.ts` và test, `.github/workflows/ci.yml`, `src/layouts/components/Header.tsx` và component link wishlist mới, `src/app/[locale]/(shop)/wishlist/page.tsx`, `src/layouts/hooks/useMergeGuestDataOnLogin.ts`, `scripts/check-module-boundaries.ts` (nếu matrix đổi), `playwright.config.ts`, `playwright.real-backend.config.ts`, `e2e/support/playwright-base.ts`, `e2e/real-backend/**`, `e2e/production/**` (assertion mới ở dưới), `docs/architecture/api-integration.md` (mục MSW boundary), `docs/testing/strategy.md`.

Ngoài phạm vi: xoá handler hay fixture MSW của auth, cart, checkout, orders (thuộc [50](../50-auth-session-real-api/spec.md)–[53](../53-order-history-guest-lookup/spec.md)); xoá module wishlist; seed dữ liệu Backend; chạy suite real-backend trong CI.

`allow-test-changes: true` chỉ cho: `Header.test.tsx` và `useMergeGuestDataOnLogin.test.tsx` (thêm trường hợp flag tắt, giữ assertion cũ cho flag bật), `src/integrations/backend/env/config.test.ts` (bỏ case `VITE_API_MOCKING`), `adapters/server.test.ts` nếu seam env đổi. Không sửa test wishlist trong `src/modules/wishlist`.

## Acceptance criteria

- [ ] `report.md` có output `pnpm check:no-msw` trên build của `dev` trước khi sửa (fail, liệt kê file) và sau khi sửa (pass).
- [ ] `pnpm build && pnpm check:no-msw` pass. CI chạy check này trong job `build` và `production-browser`.
- [ ] `NODE_ENV=production NEXT_PUBLIC_API_MOCKING=true pnpm build` thất bại, thông báo nêu `NEXT_PUBLIC_API_MOCKING`; ghi lệnh và output vào `report.md`.
- [ ] `git ls-files public/mockServiceWorker.js` rỗng; `pnpm dev` vẫn tạo file và luồng MSW dev chạy như trước (`pnpm exec playwright test --project=chromium` trên config dev xanh).
- [ ] Import `@/integrations/backend/mocks/handlers` từ một file trong `src/modules` làm `pnpm lint` lỗi (kiểm bằng một file tạm, không commit, ghi vào `report.md`).
- [ ] Build production: Header không có link wishlist, `/vi/wishlist` và `/en/wishlist` trả 404, `mergeWishlistOnLogin` không được gọi. `/mockServiceWorker.js` trả 404. Có assertion trong `e2e/production/` (spec mới `mock-boundary.spec.ts`) và unit test cho Header và hook khi flag tắt.
- [ ] Dev với mock: wishlist hoạt động như cũ (test wishlist hiện có xanh, không sửa).
- [ ] `E2E_BACKEND_ORIGIN=http://localhost:8080 pnpm test:e2e:real-backend` xanh trên Backend local đang chạy; thiếu biến hoặc Backend không ready thì dừng với thông báo rõ. Ghi môi trường, Contract Version của Backend và kết quả vào `report.md`.
- [ ] `pnpm lint`, `pnpm format:check`, `pnpm docs:check`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm test:e2e:production` xanh.

## Kiểm tra

- Focused: `pnpm exec vitest run scripts/check-no-msw.test.ts src/shared/lib src/integrations/backend/env src/integrations/backend/adapters src/layouts`.
- Build: `pnpm build && pnpm check:no-msw`; `pnpm test:e2e:production`.
- Dev browser: `pnpm exec playwright test --project=chromium`.
- Backend thật: khởi động Backend local (`mprocs` ở workspace), rồi `pnpm build && E2E_BACKEND_ORIGIN=http://localhost:8080 pnpm test:e2e:real-backend`.
- Root: `pnpm lint`, `pnpm format:check`, `pnpm docs:check`, `pnpm typecheck`, `pnpm test`.

## Ghi chú/rủi ro

- Guard agent hiện mở mọi path và lệnh. `approved` ghi các file cấu hình, CI và lệnh mà ticket cần, để vẫn chạy được nếu guard siết lại.
- Chuỗi trong check có thể khớp nhầm thư viện khác. Gặp trường hợp đó thì thu hẹp chuỗi và ghi lý do vào `report.md`; không thêm allowlist theo đường dẫn file.
- `prebuild` xoá file do `predev` sinh ra. Chạy `pnpm dev` lại sau một lần build local là có lại file.
- Khi có user story cho wishlist, ticket mới thay `IS_WISHLIST_ENABLED` bằng điều kiện theo contract Backend.

## Comments
