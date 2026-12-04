# Report 65: Code gọi Backend đặt theo ai dùng

- **PR:** #201 (bước 1), #202 (bước 2)
- **Ngày merge:** 2026-12-03

## Đã làm

- #201: bỏ `src/layouts` (header, navigation và hai hook vào `(shop)/_lib/`; footer và các trang lỗi, not-found, offline vào `src/shared/components`); hàm đọc env gộp vào `src/shared/lib/env.ts`, bỏ `VITE_*`; `VIETNAM_PHONE_REGEX` vào `src/shared/utils/phone.ts`; form schema địa chỉ vào `account/_lib` với `satisfies z.ZodType<AddressInput>`; xoá `ERROR_CODES`, `ROUTES.ADMIN`, `ROUTES.CATALOG`, `CatalogWishlistAction`; ADR 0004; glossary Người mua, Khách vãng lai, Khách hàng; tiêu chí đặt endpoint cho spec 50–53; sinh lại `openapi.ts` mà đợt đổi "session"→"guard" đã sửa nhầm.
- #202: `src/integrations/backend` → `src/shared/api/`; MSW → `src/testing/msw/`; `server/catalog` → `products/_lib/server/`; rule ESLint MSW, coverage, boundary, `gen:api`, `contract-bump.sh`, CI và tài liệu theo đường dẫn mới.

## Lệch so với spec và rủi ro còn lại

- Endpoint cũ chỉ một route gọi tạm nằm trong `src/shared/api/` cho tới ticket 50–53.
- Đợt đổi "session"→"guard" còn sửa nhầm skill vendored `playwright-best-practices`, `scripts/agent-run`, `token-usage` (cần PR riêng).

## Test cũ đã chạm

Chỉ đường dẫn import và `vi.mock`; `config.test.ts` gộp vào `src/shared/lib/env.test.ts`; bỏ hai assertion `ROUTES.ADMIN`.

## Kiểm tra

- `pnpm lint` (boundary 834 cạnh, 0 ngoại lệ), `pnpm typecheck`, `pnpm format:check`, `pnpm docs:check`: pass.
- `pnpm test:coverage`: 127 file, 1370 test pass, coverage 99.2%.
- `pnpm build` với env CI, `pnpm check:no-msw`, `pnpm gen:api` không diff: pass.
- CI #201 và #202: mọi job xanh, gồm Production browser (Chromium).
