---
status: todo
blocked-by: [67-atelier-home-dom]
pr:
kind: logic
approved:
  files: []
  commands: []
retro-turns:
allow-test-changes: false
---

# Spec 70: Form "Yêu cầu tư vấn may đo" trên trang chủ

Branch: `feature/70-tailoring-consultation-form`

Part of: [Kế hoạch trang chủ 3D atelier](../../../initiatives/atelier-home-3d/map.md).

Chờ ngoài repo: endpoint nhận yêu cầu tư vấn ở `be-demo`, phát hành theo API Contract flow (`docs/agents/workspace.md`). Người dùng chỉ chuyển ticket sang `ready-for-agent` khi Contract Version có endpoint này đã phát hành. Quyết định cho endpoint đang chốt ở map [Yêu cầu tư vấn May đo sẵn để làm](https://github.com/LuongCongThanh/fashion-store/blob/main/docs/plan/initiatives/consultation-request/map.md) của workspace; ticket cuối của map sửa spec này cho khớp.

## Problem Statement

Ticket 67 để phần 6 của trang chủ là thông tin liên hệ tĩnh. Brief atelier muốn người mua gửi yêu cầu tư vấn kèm mẫu và lựa chọn của mình; cửa hàng gọi lại để hẹn đo. Backend chưa có endpoint.

## Solution

- Form ở phần 6 (và nơi "Khám phá may đo"/thẻ Phong cách dẫn tới): Tên, Số điện thoại, Ghi chú, kèm Phong cách đã chọn nếu người mua đến từ thẻ Phong cách.
- Ô đồng ý riêng, không đánh dấu sẵn, nói rõ cửa hàng dùng số điện thoại để liên hệ tư vấn; không gộp với đồng ý nhận tin.
- React Hook Form + schema route-owned trong `home/_lib/schemas/`; request function trong `home/_lib/api/` qua Endpoint list (ADR 0005); không báo thành công trước khi server trả về.
- Không có bước chọn ngày giờ; không thu Số đo.

## Acceptance criteria

- [ ] Gửi thành công hiện xác nhận sau phản hồi server; lỗi validate và lỗi server hiện đúng chỗ, giữ dữ liệu đã nhập.
- [ ] Không gửi được khi chưa tích ô đồng ý; nội dung đồng ý song ngữ.
- [ ] Test component + MSW cho thành công, lỗi validate, lỗi server.
- [ ] Contract Version pin khớp endpoint; `pnpm gen:api` chạy, không sửa tay `generated/openapi.ts`.
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm format:check` xanh.
