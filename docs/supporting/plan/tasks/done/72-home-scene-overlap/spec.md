---
status: done
blocked-by: [69-home-scroll-fabric-scene]
pr: 227
kind: ui
approved:
  files: []
  commands: []
retro-turns:
allow-test-changes: false
---

# Spec 72: Scene vải trang chủ không đè lên header và nội dung

Branch: `fix/72-home-scene-overlap`

Part of: [Kế hoạch trang chủ 3D atelier](../../../initiatives/atelier-home-3d/map.md), sửa sau ticket 69.

## Problem Statement

Trên desktop, scene vải của ticket 69 đè lên trang: mép cứng của mặt phẳng vải lộ thành vệt chéo ở phần Phong cách, mép gợn lởm chởm ở phần Quy trình may đo, và ở phần Mở màn tấm vải chạy lên dưới header trong suốt. Người dùng thấy trang chủ 3D "bị đè", chưa tốt.

## Solution

- Mép vải mờ dần vào nền (alpha theo vị trí trên mặt phẳng), không còn mép cứng hay góc nhọn trong khung hình.
- Lớp scene bắt đầu dưới header, không vẽ sau header.
- Ảnh mở màn luôn hiện, không bị canvas thay: vải nằm sau ảnh. Đây là lệch so với câu "canvas takes over from that image" của ADR 0006, theo quyết định của người dùng; [ADR 0007](../../../../../canonical/adr/0007-home-opening-image-stays-in-front.md) ghi lại quyết định này.
- Giữ nguyên cách scene hoạt động theo ADR 0006: gate, handover, dừng vẽ, DOM của ticket 67.
- Không làm lại scene (vải 3D có nếp, ánh sáng mới); việc đó là ticket riêng nếu người dùng cần.

## Acceptance criteria

- [x] Ảnh chụp 1440 px, theme sáng và tối, ở đầu từng phần 1–4: không có mép cứng hay góc vải; tấm vải không nằm sau header.
- [x] Ảnh mở màn vẫn hiện rõ khi scene chạy.
- [x] Gate, handover, dừng vẽ ở Hàng có sẵn và fallback DOM không đổi; test hiện có của scene vẫn xanh.
- [x] `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm format:check`, `pnpm docs:check` xanh; `pnpm build` chạy tay.

## Comments

- 2026-12-05: người dùng báo trang chủ 3D "bị đè", chọn sửa nhỏ (mép vải, header) trước khi làm lại scene, và giao agent viết spec rồi làm ngay; agent đặt `in-progress`.
- 2026-12-05: người dùng xem bản sửa đầu và thấy ảnh ở phần Mở màn bị che mờ; chốt giữ ảnh luôn hiện, vải nằm sau ảnh.
- 2026-12-05: người dùng giao làm xong và tích hợp; agent thêm test, chụp ảnh kiểm tra, đặt `review` và mở PR.
- 2026-12-05: PR #227 merge vào `dev`; agent đặt `done` và chuyển folder sang `done/`.
