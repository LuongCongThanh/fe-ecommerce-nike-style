# Plan 27

## Các bước

1. Lưu `eslint --print-config` và `TIMING=20 eslint .` trước khi sửa (bốn file mẫu theo path hiện hành: `src/modules/auth/components/PasswordInput.tsx`, `PasswordInput.test.tsx`, `src/integrations/backend/mocks/auth-fixtures.ts`, `next.config.ts`).
2. `pnpm add -D -E @vitest/eslint-plugin`.
3. Nhập nội dung `eslint.base.mjs` vào `eslint.config.mjs` (giữ nguyên thứ tự cấu hình), dùng `tseslint.config`, `projectService: true`; đổi `import/*` sang `import-x/*`; bỏ `import-x/order`; bỏ `globals` tự viết; đổi plugin Vitest.
4. Xoá `eslint.base.mjs`; `pnpm remove` các devDependency không còn import trực tiếp.
5. Chạy lại print-config, timing, thử vòng import cố ý, và các gate.

## Seam / rủi ro

- Không có seam hành vi mới; lệnh trong acceptance criteria là test.
- `import-x` cần resolver TypeScript và `import-x/extensions` có `.ts/.tsx`, nếu không `no-cycle` không bao giờ đi vào file TS.
- `import-x/no-relative-parent-imports` sẽ báo alias `@/` khi có resolver; phải loại alias.
- `@vitest/eslint-plugin` có bộ `recommended` rộng hơn `eslint-plugin-vitest` 0.5.4.
- `scripts/eslint-boundaries.test.ts` import trực tiếp `eslint-plugin-import` (không được sửa test) nên devDependency đó phải giữ.
