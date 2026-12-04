# Report 30

- **PR:** #156
- **Ngày merge:** 30/11/2026 (squash, CI xanh)

## Đã làm

- `package.json`: `format` = `prettier --write --ignore-unknown .`, `format:check` = `prettier --check --ignore-unknown .`; không còn `eslint` trong `format`.
- `lint-staged.config.mjs`: một glob `*` chạy `prettier --write --ignore-unknown`; cùng tập file với hai script trên, tuân theo `.prettierignore`.
- `.prettierignore`: thêm `.agents/`, `.claude/skills/`, `.github/skills/`, `.codex/`, `skills-lock.json` (skill ngoài, mirror).
- `CONTRIBUTING.md`: một câu về phạm vi chung.
- Phạm vi mới làm lộ 4 file chưa đạt (dưới ngưỡng 20), đã định dạng lại: 3 file trong `docs/supporting/plan/tasks/done/` (`12-.../plan.md`, `17-.../inventory.md`, `21-.../handoff.md`) và `docs/supporting/plan/tasks/todo/25-git-hook-scope/report.md`.
- `scripts/check-docs.ts`, `.prettierrc.mjs`: không sửa.

## File mà `format:check` kiểm

- Trước: 423 file (`{src,e2e}/**/*.{ts,tsx,json,css}` + `*.{ts,mjs,json}`, bỏ `.d.ts` và lockfile).
- Sau: 719 file: md 222, ts 274, tsx 175, json 29, mjs 9, yml 4, css 4, yaml 1, mts 1.
- Trước khi loại `.agents/` v.v. và trước khi định dạng lại, `prettier --check .` báo ~62 file `.agents/skills/**` (nguồn ngoài, nên loại) và 4 file docs nói trên.

## Lệch so với spec và rủi ro còn lại

- Không lệch. Rủi ro: file mới thuộc loại Prettier hỗ trợ (ví dụ `.html`, `.scss`) sẽ tự vào phạm vi; muốn loại thì thêm vào `.prettierignore`.
- `docs/supporting/plan/tasks/todo/**` không bị loại; report/plan của agent phải đạt Prettier.

## Test cũ đã chạm

Không có (`allow-test-changes: false`).

## Kiểm tra

- `pnpm format:check`: "All matched files use Prettier code style!"
- `pnpm docs:check`: "Documentation checks passed."
- `pnpm lint`: eslint sạch; "Module boundaries: 827 internal edges checked, 0 known exception(s)."

## Acceptance criteria: chạy tay

Trong worktree nháp, thêm dòng sai định dạng vào `docs/canonical/architecture/README.md` và `.github/workflows/pr-body.yml` (không commit, đã khôi phục):

- `pnpm format:check` báo `[warn] .github/workflows/pr-body.yml`, `[warn] docs/canonical/architecture/README.md`, "Code style issues found in 2 files."
- Sau `git add` hai file, `pnpm exec lint-staged` chạy `prettier --write --ignore-unknown` thành công; `.yml` thành `extra: { a: 1, b: 2 }`, danh sách `.md` được chuẩn hóa.
