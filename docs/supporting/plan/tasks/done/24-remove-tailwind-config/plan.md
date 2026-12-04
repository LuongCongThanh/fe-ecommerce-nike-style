# Plan 24

1. `grep -rn "@config" src/styles` phải rỗng, nếu không dừng và hỏi.
2. Build trước, lưu `.next/static/css`.
3. `git rm tailwind.config.ts`, build lại, so sánh CSS.
4. Chạy lint, typecheck, test, format:check, build.

Seam: không có hành vi mới (ticket cấu hình thuần), nên không viết test mới; các lệnh acceptance là bài kiểm tra. Rủi ro: rất thấp, ESLint giữ glob `tailwind.config.*`.
