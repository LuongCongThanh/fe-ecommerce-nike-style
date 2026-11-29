# Plan 29

## Bước

1. Thí nghiệm ngoài repo (`tmp-29`): `pnpm add` với `saveExact` ở `.npmrc`, ở `pnpm-workspace.yaml`, và cả hai.
2. Chuyển `saveExact: true` sang `pnpm-workspace.yaml`, xoá `.npmrc`, sửa comment đầu file.
3. Ghim mọi range trong `dependencies` và `devDependencies` về phiên bản `pnpm list --depth 0 --json` đang báo (trùng lockfile), rồi `pnpm install --no-frozen-lockfile` để chỉ dòng `specifier` đổi.
4. Kiểm: grep, diff lockfile, so `pnpm list`, `pnpm add -D` nháp, lint/typecheck/test/build.

## Seam và rủi ro

- Không có seam hành vi; lệnh trong acceptance criteria là test.
- `engines.node` (`>=24 <25`) không khớp grep `": "[\^~]` vì bắt đầu bằng `>`; giữ nguyên (task 26).
- `overrides` và `allowBuilds` không đụng.
