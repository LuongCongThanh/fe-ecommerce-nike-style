---
status: todo
blocked-by: [51-server-cart]
pr:
kind: logic
approved:
  files: []
  commands: []
retro-turns:
allow-test-changes: false
---

# Spec 52: Tính thử và đặt đơn COD qua API thật

Branch: `feature/52-cod-checkout-real-api`

Cross-repo blocked by: openapi-v0.7.1

Work Item: `P2-CHK-SF` trong Phase 2 (workspace `docs/business-implementation/phases/phase-2.md`). Hành trình: J1, J2, J3 trong critical journeys (workspace `docs/testing/critical-journeys.md`).

## Problem Statement

Checkout đang chạy qua MSW. Backend đã có `checkout/quote` và `checkout/orders/COD` (be-demo task 28): Backend tính lại tổng và chỉ tạo đơn khi khớp Tính thử Người mua đã xác nhận (BR-ORD-07). Storefront chưa gửi idempotency key, chưa xử lý trường hợp giá hoặc tồn kho đổi giữa Tính thử và đặt đơn.

## Solution

Chuyển module `checkout` sang endpoint thật: form địa chỉ 2 cấp, Voucher, đồng ý dữ liệu và thông tin hoá đơn gửi lên quote; nút đặt đơn gửi idempotency key cố định cho một lần đặt. Mọi con số hiển thị lấy từ quote của Backend.

## Acceptance criteria

- [ ] Địa chỉ giao hàng 2 cấp tỉnh/thành và phường/xã kèm địa chỉ chi tiết (BR-ORD-04).
- [ ] Hiển thị Tạm tính, giảm giá Voucher, phí ship và Tổng tiền đơn đúng quote (BR-ORD-01, BR-PRC-07); không tự tính lại ở client.
- [ ] Áp và gỡ Voucher; lỗi Voucher (hết hạn, chưa đủ giá trị tối thiểu, hết lượt) hiện theo lỗi Backend (BR-VCH-01–10, J3).
- [ ] Bấm đặt đơn hai lần hoặc thử lại sau lỗi mạng chỉ tạo đúng một đơn (idempotency key, J1).
- [ ] Giá hoặc tồn kho đổi giữa Tính thử và đặt đơn: không tạo đơn, hiện Tính thử mới hoặc Biến thể thiếu kèm số còn lại; đặt lại thành công (BR-ORD-07, BR-INV-06, J2).
- [ ] Tổng bằng 0 bị từ chối theo lỗi Backend (BR-ORD-09).
- [ ] Đặt đơn thành công hiện Mã đơn; Khách vãng lai xem được đơn vừa đặt trong cửa sổ Backend cho phép.
- [ ] Không còn MSW trong luồng checkout COD khi chạy build production. Thanh toán online vẫn ẩn tới Phase 3.
- [ ] Path của Endpoint mới thêm vào `ENDPOINTS.contract` trong `src/shared/api/endpoints.ts`; hàm gọi API và mapper nằm trong `_lib/api/` của route sở hữu domain; schema response nằm trong `_lib/schemas/` của owner, schema dùng chung ở `src/shared/api/schemas/`; form schema và helper chỉ giao diện dùng nằm trong `_lib` của route hoặc `src/shared` ([ADR 0004](../../../../../canonical/adr/0004-backend-code-shared-or-module.md), [ADR 0005](../../../../../canonical/adr/0005-one-endpoint-list-request-functions-in-routes.md)). Nhóm path cũ của luồng trong `ENDPOINTS` và handler MSW của nó bị xoá khi không còn caller. Xoá endpoint và zod schema cũ của luồng khi không còn caller; luồng cuối cùng bỏ axios xoá luôn `src/shared/api/legacy/http.ts`.

## Kiểm tra

- `pnpm gen:api`, `pnpm typecheck`, `pnpm test`, `pnpm build`.
- Playwright với Backend local: giỏ → quote → Voucher → đặt COD bấm hai lần → một đơn.
