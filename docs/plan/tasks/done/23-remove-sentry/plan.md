# Plan 23

## Các bước

1. Đường dẫn hiện hành: `src/shared/monitoring/sentry.ts` (đã chuyển từ `shared/lib/monitoring/`). Consumer duy nhất: `src/layouts/components/RouteErrorState.tsx` (không còn `src/app/[locale]/error.tsx`).
2. Giữ tên file và chữ ký `captureError(error, context)`; test cũ mock đúng đường dẫn này và `allow-test-changes: false`. Thân hàm chỉ còn `console.error`.
3. `pnpm remove @sentry/nextjs` (lockfile do pnpm sinh).
4. Bỏ `'@sentry/cli'` khỏi `allowBuilds`, `NEXT_PUBLIC_SENTRY_DSN` khỏi `src/shared/lib/env.ts` và `.env.example` (task 22 xử lý song song; xung đột nếu có thì bỏ qua bước này).
5. Sửa comment "Log the error to Sentry" trong `RouteErrorState.tsx`.

## Seam và rủi ro

- Không có seam hành vi mới: hàm chỉ ghi log, test hiện có mock nó. Acceptance criteria là kiểm tra.
- Rủi ro: xung đột `.env.example`/`env.ts` với task 22 (diff giữ tối thiểu).
