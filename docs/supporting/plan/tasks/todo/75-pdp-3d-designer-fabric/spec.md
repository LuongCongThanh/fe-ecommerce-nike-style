---
status: todo
blocked-by: [74-vest-asset-brief]
pr:
kind: ui
approved:
  files: []
  commands: []
retro-turns:
allow-test-changes: false
---

# Spec 75: Trình thiết kế 3D đợt 1 (vải, màu và Kiểu vest) trên trang chi tiết

Branch: `feature/75-pdp-3d-designer-fabric`

Part of: [Kế hoạch 3D atelier](../../../atelier-home-3d.md). Chờ ngoài ticket: model Người mẫu 3D mặc Bộ vest đúng mẫu, có quyền sử dụng, dựng theo [brief ticket 74](../74-vest-asset-brief/spec.md). Ticket này còn là chỗ giữ chỗ: viết lại Acceptance criteria khi có model, trước khi chuyển `ready-for-agent`.

## Problem Statement

Trang chi tiết hiện có `ProductViewer3D` là một khối đổi màu. [ADR 0008](../../../../../canonical/adr/0008-3d-is-the-main-storefront-experience.md) và [Trình thiết kế 3D](../../../../../canonical/business/product-3d-viewer.md) chốt Trình thiết kế 3D thay nó: Người mẫu 3D mặc Bộ vest, đổi vải và màu theo bảng lựa chọn DOM, tự hiện trên desktop đủ mạnh.

## Solution

Hướng đã chốt, chi tiết lập khi có model:

- Chuyển `useCanRender3D` ra khỏi `home/_lib` để PDP dùng chung (theo ma trận public entry).
- Tier `full` và gate sẵn sàng: ảnh là LCP, model tự tải khi rảnh rồi thay ảnh không nhảy hình. Còn WebGL2 nhưng không đạt: nút "Xem 3D". Không WebGL2: chỉ ảnh.
- Tải bằng `GLTFLoader` trực tiếp, Meshopt + KTX2 tự host, dispose khi đóng/rời trang (cơ chế đã thử ở [ticket 73](../../done/73-pdp-3d-viewer-prototype/report.md)).
- Mặc định vest đen, Kiểu vest cổ điển. Đổi vải, màu và Kiểu vest trên Người mẫu 3D; Kiểu ve và Phom hiện bằng ảnh, ghi rõ model chưa đổi theo. Không tự xoay; gợi ý "Kéo để xoay" lần đầu.
- Màu minh họa khi chưa có dữ liệu vải thật.

## Acceptance criteria

- [ ] Viết lại đầy đủ khi có model đúng mẫu.
