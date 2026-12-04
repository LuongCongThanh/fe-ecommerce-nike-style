# Plan 30: Một phạm vi Prettier

## Các bước

1. Chọn cách dùng chung: để Prettier tự đọc `.prettierignore` (`prettier --check .` / `--write .`) thay vì export danh sách glob. `format` và `format:check` dùng `--ignore-unknown .`; lint-staged dùng `'*': prettier --write --ignore-unknown` nên cùng tập file và cùng `.prettierignore`.
2. `package.json`: `format` chỉ còn Prettier (bỏ `eslint src --fix`; đã có `lint:fix`).
3. `.prettierignore`: loại `.agents/`, `.claude/skills/`, `.github/skills/`, `.codex/`, `skills-lock.json` (skill lấy từ ngoài, giữ khớp nguồn).
4. Chạy `prettier --check .`; nếu hơn 20 file chưa đạt thì dừng và báo, ngược lại định dạng lại.
5. `CONTRIBUTING.md`: một câu mô tả phạm vi chung.
6. Kiểm: acceptance criteria trên branch nháp (sửa sai một `.md` ở `docs/` và một `.yml` ở `.github/`), `pnpm format:check`, `pnpm docs:check`, `pnpm lint`.

## Seam

Cấu hình thuần, không có logic để test; lệnh acceptance là test.
