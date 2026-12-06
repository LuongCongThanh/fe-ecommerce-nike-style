---
status: todo
blocked-by: [69-home-scroll-fabric-scene, 73-pdp-3d-viewer-prototype, 74-vest-asset-brief]
pr:
kind: ui
approved:
  files: []
  commands: []
retro-turns:
allow-test-changes: false
---

# Spec 71: Người mẫu 3D mặc Bộ vest ở phần mở màn trang chủ

Branch: `feature/71-home-3d-model-figure`

Part of: [Kế hoạch trang chủ 3D atelier](../../../initiatives/atelier-home-3d/map.md), giai đoạn 2.

Chờ ngoài ticket: (1) có model Người mẫu 3D nam mặc Bộ vest đúng mẫu, có quyền sử dụng (chốt 2026-12-05 ưu tiên thuê người dựng theo mẫu thật, người dùng tập trung phát triển web; người dựng và ngân sách chưa chốt); (2) prototype Trình xem 3D trang chi tiết đã đạt ([ticket 73](../../done/73-pdp-3d-viewer-prototype/spec.md)). Prototype bằng model mẫu chỉ kiểm chứng kỹ thuật; cần kiểm chứng lại với model Bộ vest đúng sản phẩm. Ticket này còn là chỗ giữ chỗ: viết lại Solution và Acceptance criteria trước khi chuyển `ready-for-agent`.

## Problem Statement

Giai đoạn 1 chỉ có vải trừu tượng. Trải nghiệm 3D chính của brief là Bộ vest mặc trên Người mẫu 3D đứng yên.

## Solution

Hướng đã chốt, chi tiết lập sau: Người mẫu 3D thay tấm vải ở phần 1; dùng chung asset và code Trình thiết kế 3D với trang chi tiết ([ticket 75](../75-pdp-3d-designer-fabric/spec.md)); vẫn theo ADR 0006 (scroll, không kéo xoay trên trang chủ, fallback ảnh chụp cùng góc). Khi vải trên model là vải thật của cửa hàng, áp yêu cầu so màu với ảnh tham chiếu ("sai màu vải là lỗi sản phẩm").

## Acceptance criteria

- [ ] Viết lại đầy đủ khi điều kiện chờ ở trên đã đúng.
