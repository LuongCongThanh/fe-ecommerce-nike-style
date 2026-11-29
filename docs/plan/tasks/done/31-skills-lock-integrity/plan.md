# Plan 31: Ghi commit nguồn cho skill bên ngoài

Branch: `chore/31-skills-lock-integrity` (từ nhánh tích hợp `chore/22-31-tooling-hardening`). Chỉ sửa `skills-lock.json`; `.agents/skills/` và các mirror không đổi.

## Mapping (manifest cũ -> hiện tại)

Manifest chỉ có `skills-lock.json` ở root; đường dẫn không đổi.

## Thiết kế

- Không dùng skills CLI để cài lại (sẽ ghi đè `.agents/skills/`). Tìm commit bằng cách dò lịch sử git của repo nguồn.
- Thuật toán hash: sao chép đúng `src/skill-hash.ts` (lock v2) của `vercel-labs/skills`, chạy bằng một script Node tạm ngoài repo; kiểm chứng trước trên 4 entry đã có `commit` và 13/13 hash hiện tại khớp thư mục `.agents/skills/<name>`.
- Với mỗi entry thiếu `commit`: duyệt các commit đã đụng thư mục skill (`git log -- <dir>`), xuất thư mục tại commit đó, hash, so với `computedHash`.
- Nếu hash thô không khớp: thử chạy Prettier của repo (`.prettierrc.mjs`) trên thư mục xuất ra rồi hash lại (xem giả thuyết bên dưới).
- Ghi `commit` ngay sau `source`, đúng thứ tự khóa CLI sinh ra, bằng `jq`; không đụng `computedHash`.

## Seams kiểm thử

Task cấu hình: lệnh trong acceptance criteria là test (jq rỗng, `git diff --stat`, `pnpm docs:check`). Seam hành vi duy nhất là phép tính hash, được kiểm bằng đối chiếu với 13 hash đã có.

## Rủi ro và rollback

- Nhiều commit cho cùng nội dung: chọn commit đã đụng thư mục skill (nội dung chính xác); commit sau đó không đổi thư mục cũng hợp lệ.
- Rollback: revert một commit chỉ chứa `skills-lock.json`.
