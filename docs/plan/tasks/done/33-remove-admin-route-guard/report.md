# Report 33: Gỡ nhánh chặn `/admin` khỏi proxy

## Kiểm tra trước khi sửa (2026-12-02)

```text
$ find src/app -path "*admin*"
(rỗng)
$ grep -rn "is_admin\|USER_ROLE_COOKIE\|auth-cookies" src e2e scripts
src/proxy.ts:6:import { USER_ROLE_COOKIE } from '@/shared/routing/auth-cookies';
src/proxy.ts:39:      const isAdmin = request.cookies.get(USER_ROLE_COOKIE)?.value === 'true';
src/proxy.test.ts:40:    const res = proxy(makeRequest('/vi/admin/dashboard', { access_token: 'tok', is_admin: 'false' }));
src/proxy.test.ts:46:    const res = proxy(makeRequest('/vi/admin/dashboard', { access_token: 'tok', is_admin: 'true' }));
src/shared/routing/auth-cookies.ts:1:export const USER_ROLE_COOKIE = 'is_admin';
$ grep -rn "is_admin" ../be-demo/src
(rỗng)
```

Không có route admin, không code nào đặt cookie `is_admin`: tiếp tục.

## Đã làm

- `src/proxy.ts`: bỏ `/(vi|en)/admin` khỏi `PROTECTED_PATTERNS`, xoá `ADMIN_PATTERN` và khối kiểm `USER_ROLE_COOKIE`; giữ ý "cookie chỉ là gợi ý cho UX, Backend enforce authorization" ở chỗ kiểm `access_token`.
- Xoá `src/shared/routing/auth-cookies.ts` (inventory của task 17 không còn trỏ tới file này).
- `src/proxy.test.ts`: xoá ba test `/admin`; đổi tên `does not touch the admin role check for non-admin protected paths` thành `lets a logged-in user through to a protected path`, assertion giữ nguyên. Còn 3 test.
- Không tài liệu hiện hành nào nhắc `is_admin` hay chặn `/admin`.

## Kiểm tra

- `pnpm lint`, `typecheck`, `format:check`, `docs:check`, `test` (1329 pass), `build` đạt.
- Bản build production: `/vi/admin/dashboard` trả 404 cả khi không có và khi có cookie `access_token`; `/vi/checkout` không token trả 307 về `/vi/login?returnUrl=%2Fvi%2Fcheckout`, có token trả 200.
- Playwright `e2e/checkout.spec.ts`, `e2e/auth.spec.ts` trên chromium: 2 pass.
