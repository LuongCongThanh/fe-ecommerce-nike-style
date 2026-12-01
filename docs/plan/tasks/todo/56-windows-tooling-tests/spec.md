---
status: ready-for-agent
blocked-by: []
pr:
kind: refactor
approved:
  files:
    - .github/workflows/ci.yml
  commands:
    - pnpm test
retro-turns:
allow-test-changes: true
---

# Spec 56: Test tooling chạy được trên Windows

Branch: `chore/56-windows-tooling-tests`

Cross-repo blocked by: —

Work Item: `P0-FND-SF-WIN` trong Phase 0 (workspace `docs/business-implementation/phases/phase-0.md`). Nguồn: retro workspace `docs/research/retros/2026-12-01-plan-review-and-phase-0.md` mục 1.

## Problem Statement

Trên Windows, `pnpm test` có 77 test fail trong 8 file tooling: `.claude/hooks/agent-guard.test.ts`, `.claude/hooks/lib/guard.test.ts`, `scripts/agent-run/{checkout,codex,exec,run,state}.test.ts`, `scripts/token-usage.test.ts`. Code ứng dụng đều xanh, CI Linux xanh. Vì hook `pre-push` chạy `pnpm test`, mọi lần push từ máy Windows của người dùng đều phải dùng `--no-verify`.

Lỗi chia 5 nhóm (đo ngày 01/12/2026):

1. **Ghép đường dẫn kiểu POSIX:** `git worktree add … C:\…\Temp\C:\…\Temp\guard-main-…-wt`: một đường dẫn tuyệt đối bị nối vào tmpdir lần nữa.
2. **So khớp theo `/`:** `token-usage` `classify('/work/wt/feat-x/src/a/b.ts')` trả `other` thay vì `code` vì đường dẫn trên Windows dùng `\`.
3. **Xuống dòng:** `checkout.test` so `'base\n'` nhưng Git (`core.autocrlf`) ghi `'base\r\n'`.
4. **Tạo symlink:** `symlinkSync` báo `EPERM` khi Windows không bật Developer Mode (`codex.test`, `guard.test`, test bằng chứng UI có symlink).
5. **Process group và signal POSIX:** `exec.test` kiểm `SIGTERM`/`SIGKILL` theo process group, Windows không có khái niệm này. `run.test` fail dây chuyền theo các nhóm trên.

## Solution

- Nhóm 1–3 là lỗi thật của tooling khi chạy trên Windows: sửa code hoặc test cho đúng trên cả hai nền tảng.
  - Dùng `path.join`/`path.resolve`/`path.sep`; không nối chuỗi đường dẫn.
  - Chuẩn hoá `\` thành `/` ở đúng một chỗ, ngay ranh giới nhận đường dẫn, trước khi so khớp.
  - So nội dung file đã bỏ `\r`, hoặc đặt `core.autocrlf=false` cho repo tạm mà test tự tạo.
- Nhóm 4: test cần symlink kiểm khả năng tạo symlink một lần (helper trong `scripts/testing/` hoặc nơi tương đương) và dùng `it.skipIf(!canSymlink)`, kèm lý do. Không bỏ hẳn case trên Linux.
- Nhóm 5: case chỉ có nghĩa trên POSIX dùng `it.skipIf(process.platform === 'win32')`, kèm comment lý do.
- Sau khi các nhóm trên xong, xem lại `run.test.ts`: các case fail dây chuyền phải tự xanh; case còn fail là lỗi riêng, sửa theo nhóm tương ứng.
- CI: thêm job `tooling-windows` trên `windows-latest` chạy `pnpm exec vitest run .claude/hooks scripts`, để Windows không vỡ lại.

## Acceptance criteria

- [ ] Trên Windows (không Developer Mode), `pnpm test` không còn test fail; số test bị skip trên Windows ghi trong `report.md` kèm lý do từng nhóm.
- [ ] Trên Linux, số test chạy (không skip) không giảm so với trước.
- [ ] Job CI `tooling-windows` xanh.
- [ ] Hook `pre-push` chạy được trên Windows mà không cần `--no-verify`.

## Kiểm tra

- `pnpm exec vitest run .claude/hooks scripts` trên Windows và Linux.
- `pnpm lint`, `pnpm typecheck`, `pnpm test`.
