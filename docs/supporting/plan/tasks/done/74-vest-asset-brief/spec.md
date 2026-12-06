---
status: done
blocked-by: []
pr: #235
kind: logic
approved:
  files: []
  commands: []
retro-turns:
allow-test-changes: false
---

# Spec 74: Brief asset Bộ vest và đo model nén

Branch: `feature/74-vest-asset-brief`

Part of: [Kế hoạch 3D atelier](../../../atelier-home-3d.md), bước 3 của mục "Khoảng trống và thứ tự bước tiếp theo". Chặn [ticket 75](../../todo/75-pdp-3d-designer-fabric/spec.md) và [ticket 71](../../todo/71-home-3d-model-figure/spec.md).

## Problem Statement

Theo [ADR 0008](../../../../../canonical/adr/0008-3d-is-the-main-storefront-experience.md), 3D là trải nghiệm chính và model Người mẫu 3D mặc Bộ vest nằm trên đường găng. Cửa hàng chốt thuê người dựng theo mẫu thật, nhưng chưa có brief để gửi người dựng, và ngân sách dung lượng mỗi model mới là ước lượng (2 MB, [report ticket 73](../../done/73-pdp-3d-viewer-prototype/report.md#ngưỡng-đề-xuất-cho-bản-thật)) vì chưa đo được model nén: `npx @gltf-transform/cli` bị chặn quyền khi chạy package ngoài dự án.

## Solution

- Viết brief asset trong `docs/supporting/research/3d/` từ [checklist tham chiếu](../../../../research/3d/references.md#checklist-cho-brief-thuê-dựng-model-sau-prototype) và [Trình thiết kế 3D](../../../../../canonical/business/product-3d-viewer.md): hình dáng và mẫu thật đối chiếu; một model cho mỗi Kiểu vest đã chốt ở phom Vừa ([danh sách](../../../../../canonical/business/tailoring.md#kiểu-vest), chỉ kiểu thợ đã xác nhận may được), báo giá tách theo từng kiểu để cửa hàng có thể chỉ đặt kiểu cổ điển trước; ve, thân, tay, quần, gile là mesh riêng có tên, sẵn sàng cho ba đợt (vải và màu, kiểu ve, Phom); mỗi lựa chọn vật liệu đổi những mesh nào; UV, hướng sọc và tỉ lệ họa tiết; ngân sách dung lượng; định dạng giao (glTF/GLB, texture gốc); quyền sử dụng; tiêu chí nghiệm thu so với ảnh hoặc mẫu thật.
- Thêm `@gltf-transform/cli` làm devDependency và một script đo (Meshopt + KTX2) trong repo; đo lại SheenChair và một model mẫu gần dạng quần áo để chốt ngân sách dung lượng ghi trong brief.
- Không chọn người dựng, không chốt giá, không đặt làm; các việc đó của cửa hàng.
- `kind: logic` vì ticket thêm devDependency và script chạy được, không chỉ tài liệu.

## Acceptance criteria

- [ ] Brief đủ các mục ở Solution, ghi rõ phần chờ cửa hàng (mẫu vest, danh sách vải, ngân sách tiền).
- [ ] Script đo chạy bằng một lệnh `pnpm`, ghi dung lượng trước/sau nén vào `metric.md`.
- [ ] Ngân sách dung lượng mỗi model trong brief lấy từ số đo, không phải ước lượng.
- [ ] `pnpm docs:check` và `prettier --check docs` xanh.
