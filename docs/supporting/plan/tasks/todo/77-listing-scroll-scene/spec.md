---
status: todo
blocked-by: []
pr:
kind: ui
approved:
  files: []
  commands: []
retro-turns:
allow-test-changes: false
---

# Spec 77: Scene vải phía sau phần đầu trang danh sách và trang nội dung

Branch: `feature/77-listing-scroll-scene`

Part of: [Kế hoạch 3D atelier](../../../atelier-home-3d.md).

## Problem Statement

[ADR 0008](../../../../../canonical/adr/0008-3d-is-the-main-storefront-experience.md) mở scene vải của [ADR 0006](../../../../../canonical/adr/0006-home-scroll-driven-3d-page.md) ra ngoài trang chủ: phần đầu trang danh sách (trên lưới sản phẩm) và các trang nội dung Phong cách, Quy trình khi có trang riêng. Scene hiện nằm trong `home/_lib` và chỉ biết các phần của trang chủ.

## Solution

Hướng đã chốt, chi tiết lập khi chuyển `ready-for-agent`:

- Tách scene vải (gate, canvas, vật liệu) thành phần dùng chung theo ADR 0004; mỗi trang tự khai báo keyframe camera và mốc dừng.
- Trang danh sách: scene chỉ sau phần đầu trang, dừng vẽ trước lưới sản phẩm; lưới, bộ lọc và phân trang giữ DOM.
- Trang Phong cách, Quy trình: làm khi các trang đó có ticket riêng; ticket này chỉ cần phần dùng chung sẵn sàng.
- Cùng luật hai lớp, gate và fallback DOM của ADR 0006.

## Acceptance criteria

- [ ] Viết đầy đủ trước khi chuyển `ready-for-agent` (gồm ngưỡng LCP/FPS theo metric ticket 69).
