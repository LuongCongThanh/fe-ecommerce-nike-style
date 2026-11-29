# Report 23

- **PR:** #156
- **Ngày merge:** 30/11/2026 (squash, CI xanh)

## Đã làm

- `captureError` chỉ còn `console.error('[Error]', error, context)` ở mọi môi trường; bỏ import Sentry.
- Tên file cuối cùng: `src/shared/monitoring/sentry.ts` (giữ tên, vì test cũ mock path này). Consumer: `src/layouts/components/RouteErrorState.tsx` (chỉ đổi một comment).
- `pnpm remove @sentry/nextjs` (lockfile do pnpm sinh); bỏ `'@sentry/cli'` khỏi `allowBuilds`; bỏ `NEXT_PUBLIC_SENTRY_DSN` khỏi `src/shared/lib/env.ts` và `.env.example`.

## Lệch so với spec và rủi ro còn lại

- Spec nhắc `src/app/[locale]/error.tsx`; file đó đã thành `RouteErrorState.tsx`.
- Prefix log đổi từ `[Dev Error]` sang `[Error]` vì nay áp dụng cả production.
- Task 22 viết lại `env.ts` và `.env.example`; sau merge chỉ xoá dòng Sentry còn sót (kèm comment chờ task 23). `package.json` lấy bản tích hợp rồi `pnpm remove @sentry/nextjs`; lockfile do pnpm sinh, `pnpm why` trống.

## Test cũ đã chạm

Không có (`RouteErrorState.test.tsx` giữ nguyên).

## Kiểm tra

- `pnpm lint`: pass (eslint + module boundaries, 0 exception).
- `pnpm typecheck`: pass.
- `pnpm test`: 1327 tests pass (after merging the integration tip with tasks 22, 24-28, 30, 31).
- `pnpm format:check`: pass (sau khi prettier sửa `env.ts`).
- `pnpm build`: pass (NEXT_PUBLIC_SITE_URL and API_ORIGIN set).

## Acceptance criteria: chạy tay

- `grep -rni sentry src package.json pnpm-workspace.yaml .env.example next.config.ts` chỉ còn tên file `monitoring/sentry` ở import/mock.
- `pnpm why @sentry/nextjs`: không in package nào.

## Đề xuất cho môi trường

Khi có môi trường deploy thật, thêm giám sát lỗi bằng task riêng.
