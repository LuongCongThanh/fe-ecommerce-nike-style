# Report 28

- **PR:** #156
- **Ngày merge:** 30/11/2026 (squash, CI xanh)

## Đã làm

- `src/shared/lib/next-policy.ts` (mới) + `next-policy.test.ts` (viết trước): `securityHeaders(isProduction)`, `imageRemotePatterns({ isProduction, storageHost })`.
- `next.config.ts`: header cho `/:path*` (`X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`, HSTS chỉ production); `/sw.js` giữ nguyên rule riêng. `remotePatterns` còn `i.pravatar.cc`, `placehold.co`, `res.cloudinary.com`, `localhost` (không production), và `IMAGE_STORAGE_HOST` nếu đặt. Bỏ `images.unsplash.com`, `**.amazonaws.com`.
- `src/shared/lib/env.ts`: biến tùy chọn `IMAGE_STORAGE_HOST` (hostname trần); thêm ca vào `env.test.ts`.
- `.env.example`, `docs/canonical/architecture/api-integration.md` cập nhật. `scripts/check-module-boundaries.ts`: mục `'src/shared/lib/next-policy.ts': null` trong COVERAGE_MANIFEST (gate lint yêu cầu).

## Lệch so với spec và rủi ro còn lại

- Đường dẫn trong bảng spec đã đổi sau tái cấu trúc (`src/modules/home/home-content.ts`, `src/integrations/backend/mocks/catalog-fixtures.ts`); consumer không đổi.
- `X-Frame-Options: DENY` chặn mọi iframe (CMS preview cần đổi sang `SAMEORIGIN`/CSP ở task riêng).
- `next dev` tự ghi block vào `AGENTS.md`; đã hoàn nguyên, không commit.
- Backend không chạy; e2e dùng catalog harness (`e2e/support/catalog-server.ts`) nên không cần Backend. `pnpm build` cần `NEXT_PUBLIC_SITE_URL`, `API_ORIGIN` (đặt qua shell).

## Test cũ đã chạm

- Không sửa test cũ. `env.test.ts` chỉ thêm một ca mới.

## Kiểm tra

- `pnpm lint` (kèm `lint:boundaries`), `pnpm typecheck`, `pnpm test` (125 file, 1327 test), `pnpm format:check`, `pnpm build`: xanh (env: `NEXT_PUBLIC_SITE_URL=http://127.0.0.1:3128 API_ORIGIN=http://127.0.0.1:8080`).

## Acceptance criteria: chạy tay

Trước khi sửa, `grep -rn` từng host trong `src e2e` (khớp bảng spec, trừ đường dẫn đã chuyển):

- `amazonaws`: không có. `unsplash`: không có.
- `i.pravatar.cc`: `src/modules/home/home-content.ts` (4 avatar).
- `placehold.co`: `src/modules/home/home-content.ts`, `src/integrations/backend/mocks/catalog-fixtures.ts`.
- `res.cloudinary.com`: `src/shared/lib/cloudinary.ts` (+ `cloudinary.test.ts`).
- `localhost`: chỉ trong `env.ts`, `config.ts`, `layout.tsx` (URL mặc định) và test; không có ảnh. (Backend dev MinIO `localhost:9000` không có trong source.)

`pnpm build && pnpm exec next start -p 3128`, `curl -sI http://127.0.0.1:3128/vi`:

```
HTTP/1.1 200 OK
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
X-Frame-Options: DENY
Permissions-Policy: camera=(), microphone=(), geolocation=()
Strict-Transport-Security: max-age=63072000; includeSubDomains
```

`next dev -p 3128`: bốn header đầu có, không có `Strict-Transport-Security`.

`/sw.js` (production): `Content-Type: application/javascript; charset=utf-8`, `Cache-Control: no-cache, no-store, must-revalidate`, kèm `X-Content-Type-Options: nosniff`.

`/_next/image?w=640&q=75&url=...` (production):

```
http://localhost:9000/a.png                 -> 400
https://images.unsplash.com/a.jpg           -> 400
https://placehold.co/800x800.png?text=x     -> 200
```

Playwright chromium `e2e/home.spec.ts e2e/catalog.spec.ts`: 7 passed. `playwright.config.ts` gắn cứng `pnpm dev` (cổng 3000) nên chạy qua một bản sao tạm của config với `next dev --port 3128` (`PLAYWRIGHT_BASE_URL=http://127.0.0.1:3128 E2E_CATALOG_PORT=4128`), đã xoá, không commit. Log dev có cảnh báo hydration của `nprogress` style có sẵn từ trước, không liên quan.
