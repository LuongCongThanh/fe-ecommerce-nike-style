# Report 23

- **PR:**
- **Ngày merge:**

## Đã làm

- `captureError` chỉ còn `console.error('[Error]', error, context)` ở mọi môi trường; bỏ import Sentry.
- Tên file cuối cùng: `src/shared/monitoring/sentry.ts` (giữ tên, vì test cũ mock path này). Consumer: `src/layouts/components/RouteErrorState.tsx` (chỉ đổi một comment).
- `pnpm remove @sentry/nextjs` (lockfile do pnpm sinh); bỏ `'@sentry/cli'` khỏi `allowBuilds`; bỏ `NEXT_PUBLIC_SENTRY_DSN` khỏi `src/shared/lib/env.ts` và `.env.example`.

## Lệch so với spec và rủi ro còn lại

- Spec nhắc `src/app/[locale]/error.tsx`; file đó đã thành `RouteErrorState.tsx`.
- Prefix log đổi từ `[Dev Error]` sang `[Error]` vì nay áp dụng cả production.
- Giao nhau với task 22 ở `.env.example` và `env.ts`: khi merge, nếu 22 đã xoá dòng này thì bỏ qua.

## Test cũ đã chạm

Không có (`RouteErrorState.test.tsx` giữ nguyên).

## Kiểm tra

- `pnpm lint`: pass (eslint + module boundaries, 0 exception).
- `pnpm typecheck`: pass.
- `pnpm test`: 123 files, 1312 tests pass.
- `pnpm format:check`: pass (sau khi prettier sửa `env.ts`).
- `pnpm build`: pass.

## Acceptance criteria: chạy tay

- `grep -rni sentry src package.json pnpm-workspace.yaml .env.example next.config.ts` chỉ còn tên file `monitoring/sentry` ở import/mock.
- `pnpm why @sentry/nextjs`: không in package nào.

## Đề xuất cho môi trường

Khi có môi trường deploy thật, thêm giám sát lỗi bằng task riêng.
