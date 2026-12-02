---
status: in-progress
blocked-by:
  - 59-shop-route-structure
pr:
kind: refactor
approved:
  files: []
  commands: []
retro-turns:
allow-test-changes: true
---

# Spec 64: Code màn hình đăng nhập nằm trong một `_lib` chung của `(auth)`

Branch: `chore/64-auth-route-group-lib`

Work Item: `P0-FND-SF-AUTHLIB` trong Phase 0 (workspace `docs/business-implementation/phases/phase-0.md`).

## Problem Statement

ADR 0003 (Ticket 59) đưa code màn hình chỉ một route dùng về `_lib` của route, nhưng chỉ áp cho `(shop)`. Route group `(auth)` (`login`, `register`, `forgot-password`, `reset-password/[token]`) vẫn để code màn hình trong `src/modules/auth`:

- Mỗi form (`LoginForm`, `RegisterForm`, `ForgotPasswordForm`, `ResetPasswordForm`) chỉ một route dùng, mỗi form nằm một mình trong `modules/auth/<màn hình>/components/`.
- `ApiErrorAlert`, `PasswordInput`, `useApiErrorMessage`, `auth.schema` chỉ các trang trong `(auth)` dùng, nhưng nằm cạnh session (`AuthGuard`, `useAuth`, `auth.store`) là phần `layouts`, `providers` và `(shop)/(protected)` dùng.
- `login/page.tsx` là `'use client'` dài 98 dòng, chứa cả form, nút mạng xã hội và phần trang trí; các page khác chỉ render một thành phần.

## Solution

- **Không gộp `(auth)` vào `(shop)`.** `(auth)` không có Header/Footer, `(shop)` có; ESLint tách hai group. URL không đổi.
- **Một `_lib` chung cho cả group.** `src/app/[locale]/(auth)/_lib/`:
  - `components/{login,register,forgot-password,reset-password}/`: các form; `login/LoginScreen.tsx` là phần thân tách từ `login/page.tsx`.
  - `components/shared/`: `ApiErrorAlert`, `PasswordInput` (+ test).
  - `hooks/useApiErrorMessage.ts`, `schemas/auth.schema.ts`.
- **`modules/auth` chỉ còn** `session/*`, `stores/auth.store.ts`, `services/auth.service.ts` (phần Ticket 50 sẽ sửa).
- `login/page.tsx` thành server component chỉ render `LoginScreen`.
- ADR 0003 thêm quy tắc: một route group có thể có một `_lib` chung khi các route trong group dùng chung code màn hình mà ngoài group không ai dùng; khi đó route trong group không có `_lib` riêng. Áp cho `(shop)` và `(auth)`.
- `scripts/route-lib-structure.test.ts` quét mọi `_lib` trong `src/app/[locale]` và chặn `_lib` riêng của route nằm trong group đã có `_lib` chung.

## Acceptance criteria

- [ ] `src/modules/auth` không còn `components/`, `hooks/`, `schemas/`, `login/`, `register/`, `forgot-password/`, `reset-password/`.
- [ ] Không file nào ngoài `(auth)` import `(auth)/_lib`.
- [ ] `login/page.tsx` không còn `'use client'`.
- [ ] Test cấu trúc quét cả `(auth)` và đỏ khi thêm `(auth)/login/_lib/`.
- [ ] `/vi/login`, `/vi/register`, `/vi/forgot-password`, `/vi/reset-password/<token>?uid=…` render như trước; danh sách route của `next build` không đổi.
- [ ] `pnpm lint` (gồm boundary), `pnpm typecheck`, `pnpm test`, `pnpm format:check`, `pnpm docs:check` xanh; Playwright `auth.spec.ts` chạy local xanh.

## Ghi chú/rủi ro

- Merge trước Ticket 50.
- Ngoài phạm vi: chữ tiếng Việt ghi cứng trong 4 page auth và `LoginScreen` ("Đăng nhập", "Tạo tài khoản"…); cần một Ticket i18n riêng.
