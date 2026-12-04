# Plan 26

## Bước

1. Thêm `.nvmrc` = `24` (cùng dạng `be-demo`).
2. Thêm `engines.node = ">=24 <25"` vào `package.json`, không đụng lockfile.
3. Đổi mọi `node-version: 24` thành `node-version-file: .nvmrc` ở `ci.yml` (tám bước, không chỉ sáu như snapshot) và `contract-bump.yml` (một bước). Chỉ chạm dòng `setup-node`, vì task 22 sửa khối env của job build.
4. Sửa câu về Node trong `README.md`.
5. Chạy các lệnh trong acceptance criteria.

## Seam và rủi ro

- Task thuần cấu hình, không có seam hành vi: lệnh acceptance là test.
- Số dòng `setup-node` đã lệch snapshot (8 trong `ci.yml`); dùng `grep` thay vì số dòng.
- `mise current node` chỉ đọc `.nvmrc` khi có `idiomatic_version_file_enable_tools` của workspace.
