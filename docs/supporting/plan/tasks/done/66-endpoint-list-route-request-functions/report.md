# Report 66: Một danh sách Endpoint, hàm gọi API về route sở hữu

- **PR:** #204 (gộp cả việc dọn type `models/` và `schemas/catalog`)
- **Ngày merge:** 2026-12-03

## Quyết định đã chốt (không bàn lại)

- **Tên gọi:** Endpoint là method và path của Backend; hàm gọi API là hàm gọi Endpoint đó rồi parse response.
- **Một danh sách Endpoint:** `src/shared/api/endpoints.ts` (`ENDPOINTS`). Path không kèm origin; hàm gọi API tự ghép `API_BASE_URL`, MSW ghép `*`. Path `:id` của MSW gọi hàm path với `':id'`. Path của contract nằm trong `ENDPOINTS.contract` với `satisfies Record<string, keyof paths>`; các nhóm còn lại là mock API cũ, bị xoá dần theo ticket 50–53.
- **Hàm gọi API:** ở `_lib/api/` của route sở hữu domain; route khác cùng group import thẳng (ADR 0003). `src/shared/api/` chỉ còn client, `ApiError`, session store, contract sinh tự động, `endpoints.ts` và schema.
- **Ngoại lệ chéo group duy nhất:** `account/_lib/api/profile.ts`, category `cross-group-api` trong `boundaryFiles` (`eslint.boundaries.mjs`). Dùng file descriptor (`boundaries/files`) vì element descriptor của eslint-plugin-boundaries 7 chỉ khớp thư mục (`mode: 'file'` đã deprecated, `partialMatch: false` không gán được element).
- **Làm ngay, không chờ 50–53:** chấp nhận một số hàm sẽ bị các ticket đó viết lại; spec 50–53 đã đổi tiêu chí vị trí sang ADR 0005.
- **Type dọn trong cùng PR:** type catalog vào `products/_lib/api/catalog.api.ts`; `User` bỏ, dùng `AuthUser` (`(auth)/_lib/api/auth.ts`) hoặc `Profile` (schema) — `account` dùng `Profile` để không tạo cạnh chéo group; `Product`/`Sku` của mock wishlist thành interface trong `schemas/wishlist/wishlist.schema.ts`; `Category`/`Gender` chữ thường nằm trong `catalog-fixtures.ts`.

## Đã làm

- `git mv` 16 file từ `src/shared/api/endpoints/` sang `_lib/api/` của 7 route (giữ lịch sử); 64 file đổi import.
- Thêm `src/shared/api/endpoints.ts`; 7 bảng `*_API` và 23 path MSW, `REFRESH_PATH` của typed client, 5 path catalog chuyển sang `ENDPOINTS`.
- ESLint: `boundaryFiles` và policy cho `cross-group-api`. Coverage: `vitest.config.ts` và `COVERAGE_MANIFEST` theo đường dẫn mới, thêm `endpoints.ts`.
- Tài liệu: ADR 0005, ghi chú ở ADR 0004, `AGENTS.md`, `.claude/rules` (project-structure, frontend-architecture, api-data, imports-and-reuse, typescript-react), `docs/canonical/architecture/README.md`, `api-integration.md`, spec 50–53.

## Lệch so với spec và rủi ro còn lại

- Không đổi hành vi; chỉ đổi đường dẫn và nơi khai báo path.
- Máy local: `npx` chạy shim `.CMD` lỗi `%~dp0` khi tên lệnh có ngoặc kép, làm hook `commit-msg` hỏng. Commit và push bằng `npm_config_script_shell=<Git Bash>` để hook vẫn chạy đủ; chưa sửa cấu hình máy.

## Test cũ đã chạm

Chỉ đường dẫn file test (đi theo file nguồn) và đường dẫn import/`vi.mock`; không đổi assertion.

## Kiểm tra

- `pnpm lint` (ESLint, boundary 840 cạnh, 0 ngoại lệ), `pnpm typecheck`, `pnpm format:check`, `pnpm docs:check`: pass.
- `pnpm test`: 126 file, 1348 test pass; test của `scripts/`: 23 file, 309 test pass.
- Kiểm tra tay: một file `(shop)` import `(auth)/_lib/api/auth` vẫn bị ESLint chặn.
