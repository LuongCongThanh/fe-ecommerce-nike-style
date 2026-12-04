# Report 64: Code màn hình đăng nhập nằm trong một `_lib` chung của `(auth)`

- **PR:** #200
- **Ngày merge:**

## Đã làm

- `src/app/[locale]/(auth)/_lib/`: `components/{login,register,forgot-password,reset-password}/` (4 form, `LoginScreen`), `components/shared/` (`ApiErrorAlert`, `PasswordInput` + test), `hooks/useApiErrorMessage.ts`, `schemas/auth.schema.ts`.
- `login/page.tsx` là server component render `LoginScreen` (phần thân cũ của page, giữ `'use client'`).
- `src/modules/auth` còn `session/*`, `stores/auth.store.ts`, `services/auth.service.ts`.
- Allowlist boundary: bỏ năm entry page → form/schema của module, thêm bốn entry form → `auth:services/auth.service`.
- ADR 0003 thêm quy tắc `_lib` cấp route group; `AGENTS.md`, rule `project-structure`, `docs/canonical/architecture/README.md` cập nhật.
- `scripts/route-lib-structure.test.ts` quét mọi `_lib` dưới `src/app/[locale]`, thêm test chặn `_lib` riêng của route trong group có `_lib` chung.

## Lệch so với spec và rủi ro còn lại

- Không lệch phạm vi. Chữ tiếng Việt ghi cứng ở các page auth vẫn còn (ngoài phạm vi).

## Test cũ đã chạm

`PasswordInput.test.tsx`: chỉ đường dẫn import.

## Kiểm tra

- `pnpm lint` (boundary 840 cạnh, 0 ngoại lệ), `pnpm typecheck`, `pnpm format:check`, `pnpm docs:check`: pass.
- `pnpm test`: 129 file, 1376 test pass; test cấu trúc thử đỏ với `(auth)/login/_lib/`.
- `pnpm build` với env CI: pass, bốn route auth giữ nguyên.
- Playwright chromium local: `auth.spec.ts`, `providers.spec.ts`, `checkout.spec.ts` 3/3 pass.

## Acceptance criteria: chạy tay

- Mở `/vi/login`, `/vi/register`, `/vi/forgot-password`: giao diện như trước.

## Đề xuất cho môi trường

Không có.
