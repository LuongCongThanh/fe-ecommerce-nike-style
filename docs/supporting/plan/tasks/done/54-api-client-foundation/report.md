# Report 54: Nền client `/api/v1` cho browser và server

## Đã làm

- Pin `openapi-v0.9.0` (bản mới nhất, `gh release list --repo LuongCongThanh/be-demo` ngày 2026-12-02); `pnpm gen:api`. Contract thêm `nameVi`, `nameEn`, `thumbnailUrl`, `bannerUrl` vào `CategoryTreeNodeDto`: chỉ sửa fixture `e2e/support/catalog-fixtures.ts` (helper `categoryNode`), mapper không đọc field mới.
- `openapi-fetch@0.17.0` (pin chính xác; phát hành 2026-02-11, bản ổn định mới nhất, chỉ phụ thuộc `openapi-typescript-helpers`).
- File mới: `client/session-store.ts`, `client/backend-client.ts` (`createBackendClient`, `unwrap`), `client/browser-client.ts`, `server/backend-client.ts` (thay `server/http.ts`, đã xoá), `endpoints/catalog.api.ts` (`createCatalogApi`). `endpoints/catalog.ts` và `server/catalog.ts` giữ tên export, bind client tương ứng. Không file nào trong `src/modules` phải sửa.
- `client/api-error.ts`: `ApiErrorCode`, `codeForStatus`, `requestId`, `messages`; đọc `ErrorResponseDto` của Backend, giữ envelope MSW cũ. Constructor giữ 4 tham số cũ, thêm tham số thứ năm `{ requestId, messages }`.
- `toProductListParams` trả kiểu query của `GET /api/v1/products` theo contract (copy mảng readonly).
- `vitest.config.ts`, `COVERAGE_MANIFEST`: collect file mới, `server/http.ts` → `server/backend-client.ts`.
- `docs/canonical/architecture/api-integration.md`: pin, mục "Client `/api/v1`" (browser/server, cookie refresh của Backend, SSR không có cookie), bảng map lỗi; câu "Pin catalog không chứng minh checkout/auth đã cutover" giữ nguyên.

## Khác với spec

- Browser dùng `baseUrl: window.location.origin` thay cho `''`: cùng origin nên đi qua rewrite như nhau, và chạy được dưới jsdom (URL tương đối làm `new Request` lỗi `Invalid URL`).
- `fetch` mặc định gửi `fetch(url, init)` thay cho `fetch(Request)`: cùng request trên dây, nhưng giữ seam mà test trong `src/modules/catalog/server/prefetchCatalog.test.ts` đang quan sát (`init.credentials`), nên không phải sửa test của module. Vì vậy `server/catalog.test.ts` chỉ đổi import và test đọc `API_ORIGIN`.
- `ApiError` giữ constructor `(status, code, message, details?)` và thêm tham số thứ năm, thay vì đổi chữ ký.

## Kiểm tra

- `client/backend-client.test.ts` (MSW server, `onUnhandledRequest: 'error'`, 12 case): Bearer có/không; 401 → một refresh → thử lại một lần; ba 401 đồng thời → đúng một refresh, cả ba thử lại; retry vẫn 401 → `UNAUTHENTICATED`, không refresh lần hai; refresh 401 → session `null`, `onSessionExpired` một lần; refresh 429 → giữ session; `/api/v1/auth/*` không refresh; refresh không body, `credentials: 'same-origin'`; POST gửi lại đúng body; `refresh: false`; mạng, JSON hỏng, timeout, hủy.
- `server/backend-client.test.ts`: rethrow lỗi Next, mạng, timeout lúc chờ header và lúc đọc body, JSON hỏng; hai client server song song với hai session khác nhau chỉ gửi token của mình; không session thì không `Authorization`, không cookie, `no-store`, `omit`; 401 trên server không refresh.
- `client/api-error.test.ts`: bảng 400/401/403/404/409/422/429/500/503 → `code`, `messages`, `requestId`; message mảng; envelope MSW; body lạ.
- `grep -rn "apiClient\|API_BASE_URL\|serverGet" src/integrations/backend/endpoints/catalog*.ts src/integrations/backend/server`: rỗng. `grep -rn "localStorage\|sessionStorage" src/integrations/backend/client`: rỗng. Client mới không import `mocks/` hay `testing/`.
- `pnpm lint` (gồm `lint:boundaries`), `format:check`, `docs:check`, `typecheck`, `test` (1359 pass), `test:coverage` (99,25% lines), `build`, `pnpm gen:api && git diff --exit-code src/integrations/backend/generated` đạt.
- `pnpm test:e2e:production` (build với env của CI): 4 pass.
- Playwright chromium `catalog`, `pdp`, `search`, `home`: 15 pass khi chạy `--workers=1` (hai lần). Chạy song song, `Category tree … links into a Category page` có lúc fail vì dev server biên dịch route Category lần đầu quá 10 s; link và URL không đổi.

## Lỗi tìm thấy

- `e2e/support/catalog-fixtures.ts` dựng Biến thể PDP theo DTO Admin (`ProductDetailResponseDto`), thiếu `effectivePrice`: từ storefront#184 PDP đọc `effectivePrice`, nên `pdp.spec.ts` "resolves its Variant price" fail trên `dev`. CI không chạy spec dev nên không thấy. Sửa: fixture dùng `StorefrontProductDetailResponseDto` (`effectivePrice`, `salePrice: null`).
