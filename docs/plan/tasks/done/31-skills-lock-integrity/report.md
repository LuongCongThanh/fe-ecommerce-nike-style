# Report 31

- **PR:** #156
- **Ngày merge:** 30/11/2026 (squash, CI xanh)

## Đã làm

- Thêm `commit` cho 9 entry thiếu (8 skill `emilkowalski/skills`, `hallmark` từ `nutlope/hallmark`). `computedHash` không đổi, không entry nào còn thiếu `commit`.
- Diff nguồn chỉ có `skills-lock.json` (+9 dòng).

## Phát hiện chính

Hash thô của nguồn tại mọi commit KHÔNG khớp `computedHash`. Lý do: nội dung trong `.agents/skills/` đã bị Prettier định dạng lại sau khi cài (bảng Markdown căn cột, `transition:` nhiều dòng...); PR #109 điền lại `computedHash` từ nội dung đã định dạng đó. Ví dụ `emil-design-eng`: SKILL.md cục bộ khác nguồn ở bảng, `transition` và vài dòng chữ.

Cách tìm commit đã dùng: xuất thư mục skill tại từng commit đã đụng nó, chạy Prettier của repo (Prettier 3.10.1, `.prettierrc.mjs`, `--ignore-path /dev/null`), rồi hash. Khớp `computedHash` thì lấy commit đó.

Hệ quả: `commit` ghi trong lock là commit cho ra đúng nội dung nguồn của bản cài, nhưng một lần cài lại bằng CLI từ commit này sẽ cho nội dung chưa định dạng, nên `computedHash` chỉ khớp sau khi Prettier chạy lại (task 30 có thể thêm `.agents/` vào `.prettierignore`). Cần maintainer biết khi chạy `skills experimental_install`/`update`.

## Cách tính hash (lock version 2)

Từ `src/skill-hash.ts` của `vercel-labs/skills` (nhánh main, `package.json` version 1.9.1; không chạy CLI): bỏ `metadata.json` và thư mục `.git`, `__pycache__`, `__pypackages__`; sắp xếp file theo byte UTF-8 của đường dẫn tương đối; với mỗi file cập nhật SHA-256 bằng `path`, NUL, độ dài nội dung, NUL, nội dung (CRLF thành LF với file text, tức không có byte NUL). Script tự viết cài đặt lại đúng thuật toán này; đối chứng: 13/13 hash hiện có khớp `.agents/skills/<name>`, gồm 4 entry đã có `commit`.

## Commit tìm được

| Skill                        | Nguồn               | Commit                                     | Ngày       |
| ---------------------------- | ------------------- | ------------------------------------------ | ---------- |
| animation-vocabulary         | emilkowalski/skills | `107aeda7d9886d25bb812097a30a05bda3e5a92f` | 2026-06-29 |
| apple-design                 | emilkowalski/skills | `56de6f5d6642f761b5e17629fccf53e303b3da9b` | 2026-07-09 |
| emil-design-eng              | emilkowalski/skills | `86cf9f7d91c6de0215cbb2e36fccfe6c8127a841` | 2026-07-21 |
| find-animation-opportunities | emilkowalski/skills | `86cf9f7d91c6de0215cbb2e36fccfe6c8127a841` | 2026-07-21 |
| improve-animations           | emilkowalski/skills | `86cf9f7d91c6de0215cbb2e36fccfe6c8127a841` | 2026-07-21 |
| pick-ui-library              | emilkowalski/skills | `f6f79ca1d8e9e2d82c8b90d7481b70ca66f4adfb` | 2026-07-21 |
| prototype                    | emilkowalski/skills | `70744e3816f1d93eafb697161a8b880a7384c5ff` | 2026-07-27 |
| review-animations            | emilkowalski/skills | `86cf9f7d91c6de0215cbb2e36fccfe6c8127a841` | 2026-07-21 |
| hallmark                     | nutlope/hallmark    | `aeb42fb354ff4efa36ab475773a082315a3af2ce` | 2026-06-04 |

Mỗi commit là commit gần nhất đã đụng thư mục skill; commit sau đó không đổi thư mục vẫn cho cùng nội dung, nên đây là một trong các commit hợp lệ, không chứng minh ngày cài đặt.

## Chưa chạy / lệch spec

- Tiêu chí "tải nguồn tại commit, hash, trùng `computedHash`" thỏa sau bước Prettier (xem trên), không thỏa với hash thô. Không có entry nào phải để unpinned.
- Không chạy skills CLI; phiên bản ghi theo mã nguồn 1.9.1.

## Kiểm tra

| Lệnh                                                                                      | Kết quả                    |
| ----------------------------------------------------------------------------------------- | -------------------------- |
| `jq -r '.skills\|to_entries[] \| select(.value.commit == null) \| .key' skills-lock.json` | rỗng                       |
| `git diff --stat -- . ':!docs'`                                                           | chỉ `skills-lock.json`, +9 |
| `git diff` trên dòng `computedHash`                                                       | 0 dòng đổi                 |
