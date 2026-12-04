---
status: review
blocked-by:
  - 65-backend-code-shared-or-module
pr: 204
kind: refactor
approved:
  files: []
  commands: []
retro-turns:
allow-test-changes: true
---

# Spec 66: Một danh sách Endpoint, hàm gọi API về route sở hữu

Branch: `chore/colocate-api-types`

## Problem Statement

`src/shared/api/endpoints/` trộn hai thứ khác nhau: Endpoint (method và path của Backend) và hàm gọi API (gọi Endpoint rồi parse response). Mỗi file tự khai báo một bảng URL (`ORDERS_API`, `AUTH_API`, …) và MSW handlers gõ lại cùng path đó. Theo ADR 0004, hàm gọi API mà nhiều route dùng vẫn nằm trong `src/shared/api/`, xa màn hình dùng nó. Cùng PR này còn dọn các type đặt sai chỗ: `models/catalog.ts`, `models/user.types.ts` và zod schema `schemas/catalog` không còn ai parse.

## Solution

- Một file `src/shared/api/endpoints.ts` chứa mọi Endpoint (path không kèm origin), chia theo domain. Path của contract nằm trong `ENDPOINTS.contract` và được kiểm tra với `keyof paths`. Hàm gọi API, typed client (refresh) và MSW handlers đọc cùng object này.
- Hàm gọi API và mapper nằm trong `_lib/api/` của route sở hữu domain: catalog → `products`, orders và order transitions → `orders`, profile và address → `account`, auth → `(auth)`, cart → `cart`, checkout → `checkout`, wishlist → `wishlist`.
- `account/_lib/api/profile.ts` là file duy nhất cả hai route group được import (session store của `(auth)` nạp profile của Khách hàng).
- ADR 0005 thay phần vị trí endpoint của ADR 0004; spec 50–53 viết hàm mới theo quy tắc này.

## Acceptance Criteria

- [x] `src/shared/api/` không còn thư mục `endpoints/`, `models/`, `schemas/catalog/`; không hàm gọi API nào nằm trong `src/shared`.
- [x] Không còn bảng URL riêng trong hàm gọi API, không còn path `'*/api/...'` viết tay trong MSW handlers; mọi path lấy từ `ENDPOINTS`.
- [x] ESLint vẫn chặn import chéo `(auth)` ↔ `(shop)`, chỉ trừ `(auth)/_lib/guard` và `account/_lib/api/profile.ts`.
- [x] ADR 0005, ADR 0004 (ghi chú), `AGENTS.md`, `.claude/rules`, `docs/canonical/architecture` và spec 50–53 nói cùng một quy tắc.
- [x] `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm format:check`, `pnpm docs:check` pass.
