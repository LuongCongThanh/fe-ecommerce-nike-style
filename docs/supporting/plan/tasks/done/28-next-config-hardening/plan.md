# Plan 28: Hardening `next.config.ts`

## Quyết định

- Header và host ảnh nằm trong `src/shared/lib/next-policy.ts` (`securityHeaders`, `imageRemotePatterns`) để kiểm thử được; `next.config.ts` import tương đối (alias `@/` chưa phân giải khi Next nạp config) như `env.ts`.
- `IMAGE_STORAGE_HOST` là hostname trần (regex, không scheme, không wildcard) trong `envSchema` của task 22; luôn thêm qua https. Không đặt thì không có host storage.
- `http://localhost` chỉ khi `NODE_ENV !== 'production'`. Bỏ `images.unsplash.com` và `**.amazonaws.com`.
- HSTS `max-age=63072000; includeSubDomains` chỉ khi production. Không CSP (ngoài phạm vi).
- `scripts/check-module-boundaries.ts` COVERAGE_MANIFEST cần mục `null` cho file mới (gate `pnpm lint`).

## Bước (TDD)

1. `next-policy.test.ts` và ca `IMAGE_STORAGE_HOST` trong `env.test.ts` đỏ.
2. Viết `next-policy.ts`, sửa `env.ts` cho xanh.
3. Nối `next.config.ts`, `.env.example`, `docs/canonical/architecture/api-integration.md`.
4. Chạy acceptance (build/start cổng 3128, curl, e2e chromium), ghi report.

## Rủi ro

- `X-Frame-Options: DENY` chặn iframe (đã ghi trong spec).
- `playwright.config.ts` cố định `pnpm dev` (cổng 3000); chạy e2e trên 3128 dùng config tạm không commit.
