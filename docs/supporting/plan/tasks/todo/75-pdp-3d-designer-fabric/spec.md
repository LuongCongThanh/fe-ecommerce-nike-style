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

Part of: [Kế hoạch 3D atelier](../../../initiatives/atelier-home-3d/map.md). Chờ ngoài ticket: model Người mẫu 3D mặc Bộ vest đúng mẫu, có quyền sử dụng, dựng theo [brief ticket 74](../../done/74-vest-asset-brief/spec.md). Acceptance criteria dưới đây là bản nháp theo quyết định đã chốt; khi có model, chỉnh ngưỡng dung lượng và hiệu năng theo số đo của ticket 74 trước khi chuyển `ready-for-agent`.

## Problem Statement

Trang chi tiết hiện có `ProductViewer3D` là một khối đổi màu. [ADR 0008](../../../../../canonical/adr/0008-3d-is-the-main-storefront-experience.md) và [Trình thiết kế 3D](../../../../../canonical/business/product-3d-viewer.md) chốt Trình thiết kế 3D thay nó: Người mẫu 3D mặc Bộ vest, đổi vải và màu theo bảng lựa chọn DOM, tự hiện trên desktop đủ mạnh.

## Solution

Hướng đã chốt, chi tiết lập khi có model:

- Chuyển `useCanRender3D` ra khỏi `home/_lib` để PDP dùng chung (theo ma trận public entry).
- Tier `full` và gate sẵn sàng: ảnh là LCP, model tự tải khi rảnh rồi thay ảnh không nhảy hình. Còn WebGL2 nhưng không đạt: nút "Xem 3D". Không WebGL2: chỉ ảnh.
- Tải bằng `GLTFLoader` trực tiếp, Meshopt + KTX2 tự host, dispose khi đóng/rời trang (cơ chế đã thử ở [ticket 73](../../done/73-pdp-3d-viewer-prototype/report.md)).
- Mặc định vest đen, Kiểu vest cổ điển. Đổi vải, màu và Kiểu vest trên Người mẫu 3D; Kiểu ve và Phom hiện bằng ảnh, ghi rõ model chưa đổi theo. Không tự xoay; gợi ý "Kéo để xoay" lần đầu.
- Màu minh họa khi chưa có dữ liệu vải thật.

- Ngoài phạm vi: đợt 2 (kiểu ve trên 3D) và đợt 3 (Phom trên 3D) là ticket riêng, viết sau khi đợt 1 chạy với model thật.

## Acceptance criteria

- [ ] Desktop tier `full`, gate sẵn sàng: ảnh là LCP; model tự tải khi trình duyệt rảnh rồi thay ảnh không nhảy hình, không cần bấm.
- [ ] Có WebGL2 nhưng không đạt tier `full` (mobile/tablet, reduced motion, mạng tiết kiệm/2G, máy yếu): giữ ảnh và nút "Xem 3D"; code được tải trước khi rảnh hoặc hover/focus nút, model chỉ tải khi bấm.
- [ ] Không WebGL2: chỉ ảnh, không có nút "Xem 3D".
- [ ] Mặc định vest đen, Kiểu vest cổ điển. Đổi vải, màu hoặc Kiểu vest trong bảng DOM thì Người mẫu 3D đổi theo; Kiểu ve và Phom hiện bằng ảnh kèm ghi chú model chưa đổi theo.
- [ ] Không tự xoay; gợi ý "Kéo để xoay" chỉ hiện lần đầu; xoay và zoom được bằng bàn phím.
- [ ] Lỗi tải có trạng thái lỗi, thử lại và quay về ảnh; tài nguyên GPU được dispose khi đóng hoặc rời trang.
- [ ] Màu minh họa ghi rõ "Màu minh họa — chưa đối chiếu mẫu vải thật" khi chưa có dữ liệu vải.
- [ ] LCP và luồng mua không chậm hơn trang chỉ có ảnh; dung lượng model trong ngân sách của brief ticket 74.
