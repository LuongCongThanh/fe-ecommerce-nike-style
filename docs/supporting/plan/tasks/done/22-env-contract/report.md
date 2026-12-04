# Report 22

- **PR:** #156
- **Ngày merge:** 30/11/2026 (squash, CI xanh)

## Đã làm

- `src/shared/lib/env.ts`: schema duy nhất (`NEXT_PUBLIC_SITE_URL` bắt buộc; `API_ORIGIN` bắt buộc khi production, mặc định `http://localhost:8080` ở dev/test; `NEXT_PUBLIC_API_MOCKING` `'true'|'false'`; `NEXT_PUBLIC_APP_NAME`, `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` tùy chọn; `NEXT_PUBLIC_SENTRY_DSN` giữ cho task 23). Xuất `parseEnv`, `EnvValidationError`. Có `env.test.ts` (9 test, viết trước).
- `next.config.ts` gọi `parseEnv()`; lỗi in danh sách biến và dừng `next dev/build/start`.
- `seo.ts` đọc `NEXT_PUBLIC_SITE_URL`; `seo.test.ts` chỉ đổi tên biến stub.
- Xoá `src/modules/checkout/constants/payment-config.ts`, biến VNPAY/MOMO/ZALOPAY, `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` (không có consumer).
- Sửa `.env.example`, `.github/workflows/ci.yml` (hai khối env), `README.md`, `docs/canonical/architecture/api-integration.md`, `docs/supporting/research/nextjs-naming-conventions.md`, comment `src/modules/catalog/mock-content.ts`.
- Vị trí cuối của file schema: `src/shared/lib/env.ts` (không đổi; inventory của task 18 cần ghi là đã có consumer là `next.config.ts` và `env.test.ts`).

## Lệch so với spec và rủi ro còn lại

- `vitest.config.ts` không sửa: giữ `src/shared/lib/env.ts` trong coverage `exclude` (bỏ ra thì coverage-manifest của `pnpm lint` báo thiếu mục). File vẫn có test riêng.
- `mock-content.ts` nay ở `src/modules/catalog/`, không phải `src/shared/lib/`; `payment-config.ts` ở `src/modules/checkout/constants/` (đường dẫn sau tái cấu trúc).
- `next.config.ts` dùng import tương đối kèm eslint-disable vì alias `@/` chưa được phân giải khi Next nạp config.
- Hook pre-commit chạy `pnpm build` ở production nên người dùng phải có `NEXT_PUBLIC_SITE_URL` và `API_ORIGIN` trong `.env.local` hoặc shell (đúng yêu cầu của spec).
- `NEXT_PUBLIC_API_MOCKING` mà `src/integrations/backend/env/config.ts` đọc giờ được kiểm tra là `true|false`; nhánh `VITE_*` không đụng tới.

## Test cũ đã chạm

- `src/shared/lib/seo.test.ts`: chỉ đổi `NEXT_PUBLIC_APP_URL` thành `NEXT_PUBLIC_SITE_URL` (stub và `delete`).

## Kiểm tra

- `pnpm lint` (kèm `lint:boundaries`), `pnpm typecheck`, `pnpm test` (124 file, 1321 test), `pnpm format:check`, `pnpm docs:check`, `pnpm build`: xanh.

## Acceptance criteria: chạy tay

Trước khi sửa, `grep -rhoE "process\.env\.[A-Z_]+" src next.config.ts | sort | uniq -c`:

```
ANALYZE 1; API_ORIGIN 2; MOMO_PARTNER_CODE 1; NEXT_PUBLIC_API_MOCKING 1; NEXT_PUBLIC_APP_NAME 2;
NEXT_PUBLIC_APP_URL 3; NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME 2; NEXT_PUBLIC_SITE_URL 2; NEXT_PUBLIC_X 1 (comment);
NEXT_RUNTIME 1; NODE_ENV 6; ZALOPAY_APP_ID 1
```

Consumer trước khi sửa: `PAYMENT_CONFIG`/`PAYMENT_LABELS` chỉ có định nghĩa trong `payment-config.ts` và link trong `docs/supporting/research/nextjs-naming-conventions.md`; `buildMetadata` chỉ có `seo.ts` và `seo.test.ts`. Không có consumer production mới.

Sau khi sửa:

- `grep -rnE "NEXT_PUBLIC_APP_URL|NEXT_PUBLIC_API_URL|VNPAY|MOMO_|ZALOPAY" src .env.example .github docs README.md --exclude-dir=tasks` rỗng.
- Thiếu `API_ORIGIN`: `env -u API_ORIGIN NODE_ENV=production NEXT_PUBLIC_SITE_URL=http://127.0.0.1:3122 pnpm build` thất bại:
  `Error [EnvValidationError]: Invalid environment variables:` / `  - API_ORIGIN: is required when NODE_ENV=production (the Backend origin the /api/v1 proxy targets)`.
- Thiếu `NEXT_PUBLIC_SITE_URL`: `env -u NEXT_PUBLIC_SITE_URL NODE_ENV=production API_ORIGIN=http://localhost:8080 pnpm build` thất bại:
  `  - NEXT_PUBLIC_SITE_URL: Invalid input: expected string, received undefined`.
- `.env.example` copy sang `.env.local`, `next dev -p 3122`: `Environments: .env.local`, `Ready`, `GET /vi` trả 200; đã dừng server và xoá `.env.local`.
- Build với `API_ORIGIN=http://localhost:8080 NEXT_PUBLIC_SITE_URL=http://127.0.0.1:3000 NEXT_PUBLIC_API_MOCKING=false`: `grep -r "localhost:8080" .next/static` rỗng.
