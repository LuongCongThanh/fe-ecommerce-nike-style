---
status: done
blocked-by: []
pr: #236
kind: logic
approved:
  files: []
  commands: []
retro-turns:
allow-test-changes: false
---

# Spec 76: Cache riêng cho file 3D trong service worker

Branch: `feature/76-3d-asset-cache`

Part of: [Kế hoạch 3D atelier](../../../initiatives/atelier-home-3d/map.md).

## Problem Statement

[src/pwa/sw.ts](../../../../../../src/pwa/sw.ts) dùng `defaultCache` của Serwist: mọi file cùng domain ngoài `/api/` vào cache `others` (network first, 32 mục, 24 giờ). Với model 3D, có mạng thì vẫn tải lại toàn bộ file (không nhanh hơn), mỗi model 2–4 MB chiếm một trong 32 chỗ chung và đẩy trang khác ra ([report ticket 73](../../done/73-pdp-3d-viewer-prototype/report.md#lệch-so-với-spec-và-rủi-ro-còn-lại)). [ADR 0008](../../../../../canonical/adr/0008-3d-is-the-main-storefront-experience.md) cho Trình thiết kế 3D tự hiện, nên khách quay lại nên được dùng bản đã lưu.

## Solution

- Thêm một rule runtime cache đặt trước `defaultCache` cho `.glb` và `.ktx2` cùng domain: cache riêng, cache first, giới hạn số mục (khởi điểm 10) và thời hạn.
- Quy ước tên file 3D kèm phiên bản nội dung (hash) để model sửa có URL mới; ghi quy ước vào [Architecture](../../../../../canonical/architecture/README.md#3d-trong-storefront).
- Không precache file 3D.

## Acceptance criteria

- [ ] Test unit cho matcher: `.glb`/`.ktx2` cùng domain vào cache riêng; file khác vẫn theo `defaultCache`.
- [ ] Build production: `public/sw.js` không precache file 3D; lần xem thứ hai lấy model từ cache riêng (ghi cách kiểm trong report).
- [ ] Architecture ghi quy ước tên file và cache; bỏ dòng "hiện chưa làm".
