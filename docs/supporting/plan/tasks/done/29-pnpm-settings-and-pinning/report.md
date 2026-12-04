# Report 29

- **PR:** #156
- **Ngày merge:** 30/11/2026 (squash, CI xanh)

## Đã làm

- pnpm 11.24.0 chỉ đọc `saveExact` từ `pnpm-workspace.yaml`; `.npmrc` bị bỏ qua. Đã chuyển `saveExact: true` sang `pnpm-workspace.yaml` và xoá `.npmrc` (`auto-install-peers=true`, `strict-peer-dependencies=false` trùng mặc định).
- Ghim 74 dependency (`dependencies` + `devDependencies`) từ range `^` về đúng phiên bản trong lockfile (lấy từ `pnpm list --depth 0 --json`). Task 23 và 27 đã merge vào nhánh tích hợp nên danh sách là phần còn lại sau khi họ gỡ/đổi.
- Sửa comment `pnpm-workspace.yaml` (bỏ "slice 0 ...").
- `pnpm-lock.yaml` chỉ đổi dòng `specifier`.

## Lệch so với spec và rủi ro còn lại

- `engines.node` = `>=24 <25` (task 26): không khớp `grep -cE '": "[\^~]'` nên không cần ngoại lệ.
- `.npmrc` bị xoá hẳn: nếu một công cụ ngoài pnpm đọc `.npmrc` thì mất; đã kiểm không còn setting nào khác.
- Môi trường: `/tmp` hết inode (tmpfs đầy do nhiều worktree song song), nên worktree và store pnpm nằm ở `~/.cache/fs-tasks/` thay vì SCRATCH; thí nghiệm ở `~/.cache/fs-tasks/tmp-29`. Với `CI=true`, `pnpm install` ngầm là frozen nên dùng `--no-frozen-lockfile` khi sinh lại specifier.

## Test cũ đã chạm

Không (`allow-test-changes: false`).

## Kiểm tra

Thí nghiệm (pnpm 11.24.0, thư mục nháp ngoài repo, `pnpm add ms` không chỉ định phiên bản):

| Cấu hình                                   | `pnpm config get save-exact` | `package.json` sau `pnpm add ms` |
| ------------------------------------------ | ---------------------------- | -------------------------------- |
| `.npmrc` có `save-exact=true`              | `undefined`                  | `"ms": "^2.1.3"`                 |
| `pnpm-workspace.yaml` có `saveExact: true` | `true`                       | `"ms": "2.1.3"`                  |
| cả hai                                     | `true`                       | `"ms": "2.1.3"`                  |
| `.npmrc` chỉ `auto-install-peers=true`     | `undefined`                  | `"ms": "^2.1.3"`                 |

Sau thay đổi trong repo:

- `pnpm config get autoInstallPeers` / `strictPeerDependencies`: `undefined` (mặc định, như trước).
- `pnpm install --frozen-lockfile`: "Already up to date".
- `pnpm list --depth 0 --json` trước và sau: `cmp` giống hệt.
- Dòng `+/-` trong `pnpm-lock.yaml` không phải `specifier`: 0.
- `pnpm add -D is-odd` (nháp, đã hoàn tác, không commit): ghi `"is-odd": "3.0.1"`.
- `pnpm lint`: sạch (boundaries 829 cạnh, 0 ngoại lệ). `pnpm typecheck`: sạch. `pnpm test`: 125 file, 1327 test pass. `pnpm build` (NEXT_PUBLIC_SITE_URL, API_ORIGIN đặt): thành công.

## Acceptance criteria: chạy tay

- [x] Bằng chứng nơi pnpm 11 đọc setting: bảng trên.
- [x] `grep -cE '": "[\^~]' package.json` = 0.
- [x] `pnpm install --frozen-lockfile` chạy được; lockfile chỉ đổi `specifier`; `pnpm list` giống nhau.
- [x] `pnpm add -D` nháp ghi phiên bản chính xác.
- [x] lint, typecheck, test, build xanh.

## Đề xuất cho môi trường

- Dọn worktree/`node_modules` trong `/tmp` khi chạy nhiều task song song để không hết inode.
