# Plan 22: Hợp đồng biến môi trường

## Quyết định

- Giữ schema tại `src/shared/lib/env.ts` (không đổi vị trí, nên `vitest.config.ts` giữ nguyên coverage `exclude`). Đổi từ `export const env = parse(process.env)` (không ai import) sang hàm `parseEnv(source = process.env)` và `EnvValidationError`, để kiểm thử được và không parse ở module load.
- `next.config.ts` import tương đối `./src/shared/lib/env` (alias `@/` chưa phân giải khi Next nạp config; có eslint-disable kèm lý do) rồi gọi `parseEnv()`. Chỉ `API_ORIGIN` đã kiểm tra được dùng trong rewrite; không export giá trị nào vào `env:` của Next, nên không có server-only value trong client bundle.
- App code không import `env.ts` (comment trong `mock-content.ts` giữ lý do).
- `API_ORIGIN` bắt buộc khi `NODE_ENV=production` nhưng schema Zod bỏ qua refinement khi object đã có lỗi khác, nên quy tắc này nằm trong `parseEnv` để mọi lỗi được báo cùng lúc.
- `NEXT_PUBLIC_CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET`: không có consumer, xoá. `NEXT_PUBLIC_SENTRY_DSN`: giữ optional trong schema và `.env.example` (đã comment) cho task 23.
- Task 28 thêm biến host storage: thêm một dòng `z.string()...optional()` vào `envSchema`, một mục trong `.env.example` và hai khối env CI nếu bắt buộc.

## Bước (TDD)

1. `env.test.ts` đỏ: default dev/test, production thiếu `API_ORIGIN`, thiếu `NEXT_PUBLIC_SITE_URL`, URL sai, `API_MOCKING` sai, tên biến trong lỗi, gom nhiều lỗi.
2. Viết `env.ts` cho xanh.
3. Nối `next.config.ts`; `seo.ts` sang `NEXT_PUBLIC_SITE_URL` (+ stub trong `seo.test.ts`).
4. Xoá `payment-config.ts`, biến thanh toán và `APP_URL`/`API_URL` ở `.env.example`, CI, README, docs.
5. Chạy các lệnh acceptance, ghi vào report.

## Rủi ro

- Pre-commit hook chạy `pnpm build` (NODE_ENV=production) nên cần `NEXT_PUBLIC_SITE_URL` và `API_ORIGIN` trong `.env.local` hoặc shell, đúng như CI.
