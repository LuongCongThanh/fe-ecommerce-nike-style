# Report 26

- **PR:** #156
- **Ngày merge:** 30/11/2026 (squash, CI xanh)

## Đã làm

- `.nvmrc` mới, nội dung `24`.
- `package.json`: thêm `"engines": { "node": ">=24 <25" }`.
- `ci.yml` (8 bước `setup-node`) và `contract-bump.yml` (1 bước): `node-version: 24` thành `node-version-file: .nvmrc`.
- `README.md`: câu về phiên bản Node nay nói Node 24 pin ở `.nvmrc`, ràng buộc `engines`, pnpm pin bởi `packageManager`.

## Lệch so với spec và rủi ro còn lại

- Spec/manifest nói sáu bước `setup-node` trong `ci.yml`; hiện có tám (dòng 25, 39, 54, 70, 84, 98, 119, 139). Đã đổi cả tám để `grep` chỉ còn `node-version-file`.
- `engine-strict` không bật (ngoài phạm vi).
- Task 22 sửa khối env của job build trong cùng `ci.yml`; diff của 26 chỉ nằm ở các dòng `node-version`.

## Test cũ đã chạm

Không có.

## Kiểm tra

- `corepack pnpm install --frozen-lockfile`: `Done in 1.5s`, `git status` không có `pnpm-lock.yaml`.
- `corepack pnpm docs:check`: `Documentation checks passed.`
- `corepack pnpm format:check`: `All matched files use Prettier code style!`

## Acceptance criteria: chạy tay

- [x] `cat .nvmrc` in `24`. `mise current node` in `24.22.3` (worktree nằm ngoài workspace nên phải đặt `MISE_IDIOMATIC_VERSION_FILE_ENABLE_TOOLS=node`; trong workspace `mise.toml` đã bật sẵn, cùng cách `be-demo` in `24.22.3`).
- [x] `grep -n "node-version" .github/workflows/*.yml` chỉ còn chín dòng `node-version-file: .nvmrc`.
- [x] `install --frozen-lockfile` chạy, lockfile không đổi.
- [ ] CI của PR xanh ở mọi job: chờ, kiểm trên PR gộp.
- [x] `pnpm docs:check` và `pnpm format:check` xanh.

## Đề xuất cho môi trường

Không có.
