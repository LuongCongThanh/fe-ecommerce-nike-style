---
status: todo
blocked-by: []
pr:
kind: logic
approved:
  files: []
  commands: []
retro-turns:
allow-test-changes: false
---

# Spec 50: Auth và session qua API thật

Branch: `feature/50-auth-session-real-api`

Cross-repo blocked by: openapi-v0.7.1

Work Item: `P2-IDN-SF` trong Phase 2 (workspace `docs/business-implementation/phases/phase-2.md`).

## Problem Statement

Đăng ký, đăng nhập, xác thực email, quên mật khẩu, hồ sơ và đăng xuất trên Storefront đang chạy qua MSW. Backend đã có các endpoint `auth/*` và `me` (be-demo task 37), nhưng contract `openapi-v0.7.0` mà Storefront pin chưa có phần hồ sơ Khách hàng và Google login. Giỏ hàng gộp khi đăng nhập ([51](../51-server-cart/spec.md)) và lịch sử đơn ([53](../53-order-history-guest-lookup/spec.md)) đều cần session thật.

## Solution

Pin Contract Version có hồ sơ Khách hàng, chạy `pnpm gen:api`, chuyển module `auth` và `account` sang endpoint thật qua `integrations/backend`, và gỡ MSW handler tương ứng khỏi luồng chạy thật. Backend là nguồn sự thật cho session và quyền; Storefront không tự suy role.

## Acceptance criteria

- [ ] Đăng ký, xác thực email, đăng nhập, quên/đặt lại mật khẩu, đăng xuất và đăng xuất mọi thiết bị dùng endpoint thật.
- [ ] Refresh token chạy đúng khi access token hết hạn: request lỗi 401 được thử lại một lần sau refresh; refresh thất bại thì về trạng thái Khách vãng lai, không vòng lặp.
- [ ] Token/cookie theo cách Backend quy định; không lưu token trong localStorage.
- [ ] SSR đọc session đúng request, không rò session giữa các request.
- [ ] Trang tài khoản đọc và sửa hồ sơ qua `me`; Tài khoản nội bộ (Staff/Admin) không dùng được Storefront như Khách hàng.
- [ ] Google login chỉ bật nếu contract có; nếu chưa, ẩn nút và ghi trong report.
- [ ] Lỗi từ Backend (sai mật khẩu, email chưa xác thực, bị khoá) hiện thông báo theo locale vi/en.
- [ ] Không còn MSW trong luồng auth khi chạy build production.

## Kiểm tra

- `pnpm gen:api`, `pnpm typecheck`, `pnpm test`, `pnpm build`.
- Playwright với Backend local: đăng ký → xác thực (Mailpit) → đăng nhập → refresh → đăng xuất.
