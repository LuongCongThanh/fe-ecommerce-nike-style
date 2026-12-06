---
status: done
blocked-by: []
pr: 230
kind: docs
approved:
  files: []
  commands: []
retro-turns:
allow-test-changes: false
---

# Spec 73: Prototype Trình xem 3D trên trang chi tiết bằng model mẫu

Branch: `docs/73-pdp-3d-viewer-prototype` (report, metric, docs); code thử ở `chore/73-pdp-3d-viewer-prototype-code`, không merge.

Part of: [Kế hoạch trang chủ 3D atelier](../../../initiatives/atelier-home-3d/map.md), bước 2 của mục "Khoảng trống và thứ tự bước tiếp theo". Chặn [ticket 71](../../todo/71-home-3d-model-figure/spec.md).

## Problem Statement

[Trình xem 3D](../../../../../canonical/business/product-3d-viewer.md) đã chốt hành vi (ảnh trước, bấm "Xem 3D" mới tải, thay ảnh trong gallery, lỗi có thử lại và quay về ảnh, đổi vải và màu trên cùng hình dáng) nhưng chưa ai thử cơ chế đó chạy được trong Storefront. Model Bộ vest còn chờ thuê dựng. Ticket 71 chờ prototype này đạt.

Prototype kiểm chứng cơ chế tải, vật liệu và vòng đời tài nguyên; không chứng minh hình dáng, vải hay hiệu năng của Bộ vest thật.

## Solution

Phạm vi chốt 2026-12-04 (chuyển từ canonical sang đây khi ticket được viết):

- Chỉ đổi màu và texture trên cùng hình dáng; chưa đổi Phom hoặc ve áo.
- Danh sách chất liệu mẫu có quyền sử dụng nằm trong bản thử, ghi rõ demo; chưa nối CMS/Backend.
- Dùng R3F + drei hiện có; model-viewer chỉ để đối chiếu. Kết quả thử mới quyết định giữ stack này cho sản phẩm thật.
- Model thử: [SheenChair của Khronos](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/e124e8d8d7330a5372bc2b4d00d39a4a9d7997ea/Models/SheenChair) (asset CC0; license tài liệu đi kèm giữ riêng theo nguồn). Texture thứ hai có quyền sử dụng: hai biến thể vải có sẵn trong model qua `KHR_materials_variants` (Mango Velvet, Peacock Velvet), cùng CC0.
- Đo trên build production bằng Chrome desktop; mobile chỉ kiểm tra ảnh dự phòng và thao tác trang. Ghi rõ máy, phiên bản trình duyệt và cấu hình mạng.
- Giới hạn một ngày làm việc. Hết giờ thì ghi kết quả và phần chưa đạt; không tự kéo dài, không mua asset hay thuê dựng, không AR, không nối Backend/CMS.

Cách làm như spike 68: code thử ở branch riêng, đẩy lên nhưng không merge vào `dev`; PR docs chỉ merge `report.md`, `metric.md` và cập nhật tài liệu.

## Acceptance criteria

- [ ] Không tải model trước khi người mua bấm "Xem 3D" (chỉ tải trước code khi rảnh hoặc hover/focus).
- [ ] Tải lỗi có thử lại và quay về ảnh; máy không có WebGL giữ ảnh, không hiện nút "Xem 3D".
- [ ] Bàn phím (mở, xoay bằng phím mũi tên, quay về ảnh) và reduced motion (không tự xoay) hoạt động.
- [ ] Chọn chất liệu A → B → A và đóng/mở nhiều lần vẫn đúng.
- [ ] `metric.md` ghi thời gian mở, dung lượng tải, xu hướng `renderer.info.memory` và heap qua 5 lần đóng/mở; ghi máy, trình duyệt, mạng.
- [ ] `report.md` đề xuất ngưỡng định lượng cho bản thật, kết luận giữ hay đổi stack, và phần chưa đạt.
- [ ] Hết một ngày thì dừng và ghi phần chưa đạt; không tự kéo dài.

## Comments

- 2026-12-05: người dùng giao viết ticket rồi làm prototype ngay trong phiên (tương đương chuyển `ready-for-agent`); agent đặt `in-progress`.
- 2026-12-05: PR #230 mở vào `dev`; agent đặt `review`. Code thử ở branch `chore/73-pdp-3d-viewer-prototype-code`, không merge.
- 2026-12-05: PR #230 merge vào `dev`; agent đặt `done` và chuyển hồ sơ sang `done/`.
