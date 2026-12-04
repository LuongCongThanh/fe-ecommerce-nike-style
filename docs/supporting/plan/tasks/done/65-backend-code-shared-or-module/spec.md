---
status: done
blocked-by:
  - 64-auth-route-group-lib
pr: 202
kind: refactor
approved:
  files: []
  commands: []
retro-turns:
allow-test-changes: true
---

# Spec 65: Code gọi Backend đặt theo ai dùng

Branch: `chore/backend-code-shared-api`

Work Item: `P0-FND-SF-BACKEND` trong Phase 0 (workspace `docs/business-implementation/phases/phase-0.md`).

## Problem Statement

`src/integrations/backend` gom mọi thứ liên quan Backend vào một folder riêng, đứng ngoài quy tắc của ADR 0003 (dùng chung thì ở `src/shared`, một route dùng thì ở `_lib`):

- Form schema địa chỉ (`createAddressFormSchema`) và regex số điện thoại nằm trong schema API, dù chỉ giao diện dùng.
- Hai nơi đọc biến môi trường (`integrations/backend/env/config.ts` và `src/shared/lib/env.ts`), mỗi nơi khai báo origin mặc định riêng; còn phần tương thích `VITE_*` đã chết.
- `src/layouts` là một folder nữa đứng ngoài quy tắc; header của nó import cart, wishlist và session từ `_lib`.
- Code chết: `ERROR_CODES`, `ROUTES.ADMIN`, `ROUTES.CATALOG`, `CatalogWishlistAction`.

## Solution

[ADR 0004](../../../../../canonical/adr/0004-backend-code-shared-or-module.md): code gọi Backend đặt theo ai dùng.

- PR 201: header và navigation vào `(shop)/_lib/`, footer và các trang lỗi vào `src/shared/components`, bỏ `src/layouts`; hàm đọc env gộp vào `src/shared/lib/env.ts`; `VIETNAM_PHONE_REGEX` vào `src/shared/utils/phone.ts`; form schema địa chỉ vào `account/_lib`; xoá code chết; glossary Người mua, Khách vãng lai, Khách hàng; tiêu chí đặt endpoint cho spec 50–53.
- PR của ticket này: `src/integrations/backend` → `src/shared/api/` (client, contract, endpoint/schema/model); MSW → `src/testing/msw/`; `server/catalog` → `products/_lib/server/`. ESLint vẫn chặn code production import handler, fixture và worker của MSW; chỉ hai adapter được import.
- Endpoint cũ chỉ một route gọi chờ ticket 50–53 viết lại thẳng vào `_lib` của route.

## Acceptance criteria

- [x] Không còn `src/integrations` và `src/layouts`.
- [x] Code production import `@/testing/msw/mocks/*` hoặc worker MSW bị ESLint chặn; `pnpm check:no-msw` xanh sau `pnpm build`.
- [x] `pnpm gen:api` sinh vào `src/shared/api/generated/openapi.ts` và không tạo diff.
- [x] `pnpm lint` (gồm boundary), `pnpm typecheck`, `pnpm test:coverage`, `pnpm format:check`, `pnpm docs:check`, `pnpm build` xanh.

## Ghi chú/rủi ro

- Merge sau PR 201, trước 50–53.
- Đợt đổi "session"→"guard" của PR 201 đã sửa nhầm skill vendored `.agents/skills/playwright-best-practices`, `scripts/agent-run` và `token-usage`; cần một PR riêng để trả lại.
