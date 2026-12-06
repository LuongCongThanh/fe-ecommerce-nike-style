---
status: todo
blocked-by: [74-vest-asset-brief]
pr:
kind: docs
approved:
  files: []
  commands: []
retro-turns:
allow-test-changes: false
---

# Spec 78: Đo dung lượng KTX2 và chốt ngân sách texture

Branch: `docs/78-ktx2-size-budget`

Part of: [Kế hoạch 3D atelier](../../../initiatives/atelier-home-3d/map.md). Tách từ [ticket 74](../../done/74-vest-asset-brief/spec.md) ngày 2026-12-06. Cần người: cài KTX-Software ≥ 4.3 (lệnh `ktx` trên PATH) hoặc cho agent chạy `ktx`.

## Problem Statement

Ticket 74 đo Meshopt và WebP trên hai model mẫu, nhưng chưa đo KTX2 vì máy đo không có `ktx`. Trình thiết kế 3D dùng KTX2 cho texture ([Trình thiết kế 3D](../../../../../canonical/business/product-3d-viewer.md#tiêu-chí-kỹ-thuật)), nên ngân sách texture trong [brief asset](../../../../research/3d/vest-asset-brief.md#ngân-sách-dung-lượng) đang dựa trên số đo WebP.

## Solution

- Chạy `pnpm measure:3d` trên hai model mẫu khi có `ktx`; thêm hàng "Meshopt + KTX2" vào metric của ticket này.
- So KTX2 với WebP: dung lượng qua mạng và tên mesh/material sau nén.
- Sửa mục ngân sách của brief: giữ hoặc đổi ngân sách map riêng của model và bộ texture vải theo số KTX2; bỏ ghi chú "chưa đo KTX2".

## Acceptance criteria

- [ ] `metric.md` có hàng KTX2 cho SheenChair và SheenCloth, ghi phiên bản KTX-Software.
- [ ] Ngân sách texture trong brief lấy từ số KTX2; nếu KTX2 vượt ngân sách hiện tại, ghi rõ hướng xử lý (giảm độ phân giải map hoặc đổi ngân sách).
- [ ] `pnpm docs:check` và `prettier --check docs` xanh.
