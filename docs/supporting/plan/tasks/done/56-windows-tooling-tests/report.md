# Report 56: Test tooling chạy được trên Windows

## Đã sửa, theo nhóm

1. **Ghép đường dẫn:** `agent-guard.test.ts` đặt tên worktree bằng `basename(main)` thay cho `main.split('/').pop()` (trên Windows nối cả đường dẫn tuyệt đối vào tmpdir lần nữa).
2. **So khớp theo `/`:**
   - `token-usage.ts` `classify`: đổi `\` của `relative()` thành `/` một lần, trước khi so.
   - `.claude/hooks/lib/guard.ts` `isSafeShellPath`: operand của lệnh shell dùng `/` cả trên Windows, còn `root` dùng `\`. Guard chỉ tách theo `sep`, nên `cat alias/hostname` qua được kiểm tra symlink trên Windows. Đây là lỗi bảo vệ thật; giờ guard so và tách theo cả hai dấu.
   - Fake runner (`world.ts`, `run.test.ts`) so lệnh probe với `node_modules/.bin/tsx` theo `/`, nên trên Windows mọi test `agent-run` dừng ở preflight (66 test `run.test.ts` fail dây chuyền). Chuẩn hoá `\` trước khi so; kỳ vọng đường dẫn `metric.md` dựng bằng `join`.
3. **Xuống dòng:** repo tạm của `checkout.test.ts` đặt `core.autocrlf=false`.
4. **Symlink:** `scripts/testing/can-symlink.ts` thử tạo symlink một lần; `guard.test.ts` ("denies symlinks…") và `codex.test.ts` ("blocks aliases…") dùng `it.skipIf(!canSymlink)`; case `symlink` của bảng UI evidence trong `run.test.ts` chỉ chạy khi `canSymlink`.
5. **Process group, signal, chmod của POSIX:** `exec.test.ts` (test kill process group và cả describe theo dõi group) và `state.test.ts` (chmod 0o500 để gây EACCES) dùng `skipIf(process.platform === 'win32')`.

Ngoài ra: `agent-guard.test.ts` chạy CLI của tsx bằng `node` (`node_modules/.bin/tsx` là shell script, Windows không spawn trực tiếp được).

## Test bị skip trên Windows

| Nhóm | Test                                                                                                    | Khi nào skip                         |
| ---- | ------------------------------------------------------------------------------------------------------- | ------------------------------------ |
| 5    | `exec.test.ts`: kill process group khi timeout; 3 test theo dõi process group                           | Mọi máy Windows (4)                  |
| 5    | `state.test.ts`: rethrow lỗi khác "lock exists" (chmod)                                                 | Mọi máy Windows (1)                  |
| 4    | `guard.test.ts` "denies symlinks…", `codex.test.ts` "blocks aliases…", case `symlink` của `run.test.ts` | Windows không bật Developer Mode (3) |

## Kiểm tra

- Job CI `tooling-windows` (`windows-latest`, `pnpm exec vitest run .claude/hooks scripts`): 680 pass, 5 skip (runner GitHub tạo được symlink nên nhóm 4 chạy). Lần đầu chạy trước khi sửa: 76 fail.
- Linux: `pnpm exec vitest run .claude/hooks scripts` 687 pass, 0 skip (trước: 685 pass, 0 skip; thêm 2 test cho `canSymlink`).
- `pnpm lint`, `typecheck`, `test`, `format:check` đạt.
- Hook `pre-push` chạy `typecheck` và `pnpm test`; cả hai xanh trên Windows theo job trên. Chưa chạy tay trên máy Windows của người dùng.
