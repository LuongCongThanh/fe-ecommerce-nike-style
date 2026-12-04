# Report 25

- **PR:** #156
- **Ngày merge:** 30/11/2026 (squash, CI xanh)

## Đã làm

- `.husky/pre-commit`: chỉ còn `pnpm lint-staged`.
- `.husky/pre-push`: `pnpm lint` rồi `pnpm typecheck`.
- `CONTRIBUTING.md` và `.claude/rules/process/git-workflow.md` (mục "Pre-commit checks") mô tả hook mới; nhắc build chỉ chạy ở CI và cần chạy tay khi đổi `next.config.ts`, dependency hoặc route. Câu "fix the underlying lint/type/build error" đổi thành "lint/type".
- `.husky/commit-msg`, `lint-staged.config.mjs`, CI không đổi.

## Lệch so với spec và rủi ro còn lại

- Không lệch. Rủi ro đã chấp nhận: lỗi build chỉ lộ ở CI.
- Mục "Pre-commit checks" mở đầu giờ nói hook không chạy test/build; checklist bước 3 nhắc build chỉ có ở CI.

## Test cũ đã chạm

Không có (`allow-test-changes: false`).

## Kiểm tra

- `pnpm docs:check`: "Documentation checks passed."
- `pnpm format:check`: "All matched files use Prettier code style!"

## Acceptance criteria: chạy tay

1. Commit docs-only không chạy `next build`. Đo trên cùng một thay đổi kiểu docs:
   - Trước (hook cũ, worktree nháp `tmp-25`, thêm một dòng trống vào `docs/supporting/plan/README.md`): `git commit` mất 3:19.73 (295s user), output kết thúc bằng bảng route của `next build`.
   - Sau (hook mới, commit của chính task này, gồm sửa docs): 1.644s total, chỉ in "lint-staged could not find any staged files matching configured tasks", không có `next build`.
2. Push chạy lint và typecheck. Branch nháp `scratch/25-typeerr` (không thuộc task) có `src/zz-type-error.ts` với `export const bad: number = "oops";`; push lên remote bare cục bộ:

   ```
   $ eslint . && pnpm lint:boundaries
   Module boundaries: 827 internal edges checked, 0 known exception(s).
   $ tsc --noEmit && tsc --noEmit -p tsconfig.scripts.json
   src/zz-type-error.ts(1,14): error TS2322: Type 'string' is not assignable to type 'number'.
   husky - pre-push script failed (code 2)
   error: failed to push some refs to '.../tmp-25-remote.git'
   ```

   Push bị chặn. Bỏ commit lỗi rồi push lại thì thành công (`[new branch] HEAD -> scratch/25-ok`, 1:48, không có `next build`).

3. `git grep "pnpm build" CONTRIBUTING.md .claude/rules/process/git-workflow.md`: chỉ còn dòng 49 của CONTRIBUTING (checklist PR, không phải hook) và dòng 87 của git-workflow (nhắc build chỉ ở CI). Không còn mô tả build trong hook.
4. `pnpm docs:check` và `pnpm format:check` xanh (xem trên).

## Đề xuất cho môi trường

Không.
