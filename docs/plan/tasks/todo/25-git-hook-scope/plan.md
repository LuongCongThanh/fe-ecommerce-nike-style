# Plan 25: Git hook nhẹ, để build cho CI

## Các bước

1. `.husky/pre-commit`: chỉ `pnpm lint-staged`.
2. `.husky/pre-push`: `pnpm lint` rồi `pnpm typecheck`.
3. `CONTRIBUTING.md` (đoạn "Before every commit…") và `.claude/rules/process/git-workflow.md` (mục "Pre-commit checks"): mô tả hook mới, nhắc build chỉ có ở CI.
4. Kiểm: đo thời gian commit docs-only trước/sau, push với lỗi type cố ý lên remote bare cục bộ, `grep`, `pnpm docs:check`, `pnpm format:check`.

## Seam

Không có logic để test (cấu hình thuần). Các lệnh acceptance là test.

## Rủi ro

- Lỗi build chỉ lộ ở CI (đã chấp nhận trong spec); chạy `pnpm build` tay khi đổi `next.config.ts`, dependency hoặc route.
- Không đụng `.husky/commit-msg`, `lint-staged.config.mjs`, CI.
