---
status: done
blocked-by: [67-atelier-home-dom]
pr: 218
kind: docs
approved:
  files: []
  commands: []
retro-turns:
allow-test-changes: false
---

# Spec 68: Spike một ngày cho scene 3D theo scroll trên trang chủ

Branch: `docs/68-home-scroll-scene-spike`

Part of: [Kế hoạch trang chủ 3D atelier](../../../initiatives/atelier-home-3d/map.md), trước giai đoạn 1.

## Problem Statement

[ADR 0006](../../../../../canonical/adr/0006-home-scroll-driven-3d-page.md) đang ở trạng thái `proposed`. Chưa ai đo một canvas cố định phía sau cả trang, chạy theo scroll, có làm chậm LCP, giật khi cuộn hoặc tăng bộ nhớ hay không. Baseline LCP cũ (1524 ms, 30/08/2026) chưa đo lại.

## Solution

Bản thử dùng tạm, giới hạn **một ngày làm việc**, trên branch riêng, không merge code thử vào `dev`; chỉ merge `report.md`, `metric.md` và đề xuất sửa ADR.

- Canvas R3F `position: fixed` phía sau trang của ticket 67; scroll gốc đọc bằng `useScroll` của Framer Motion; 3 section đầu điều khiển camera và tông màu.
- Vải trừu tượng: mặt phẳng có shader sheen hoặc model CC0 (ví dụ `SheenCloth` của Khronos, kiểm `LICENSE.md` trước khi dùng). Không tên vải, không link sản phẩm.
- Gate qua `useCanRender3D`, chỉ tier `full`; handover từ ảnh phần 1 sang canvas; `frameloop="demand"` hoặc dừng vẽ khi tới phần 5; tone mapping `NeutralToneMapping`; không HDR từ CDN.
- Không mua asset, không thuê dựng, không thêm GSAP hay drei `ScrollControls`.

## Acceptance criteria

- [ ] `metric.md` ghi LCP (bật scene và tắt scene), FPS hoặc thời gian frame khi cuộn hết trang, xu hướng `renderer.info.memory` và heap qua 5 lần cuộn lên xuống; build production, Chrome desktop; ghi máy, phiên bản trình duyệt, cấu hình mạng, số lần đo.
- [ ] Kiểm và ghi kết quả: reduced motion, ép mất WebGL context, viewport < 1024 px đều về trang DOM; bàn phím, anchor và find-in-page vẫn dùng được khi có scene.
- [ ] Kiểm chunk three.js không tải trước idle và không tải trên mobile.
- [ ] `report.md` đề xuất ngưỡng LCP/FPS cho ticket 69, và kết luận: chấp nhận ADR 0006 như đang viết, chấp nhận có thu hẹp (ghi rõ), hay không.
- [ ] Hết một ngày thì dừng và ghi phần chưa đạt; không tự kéo dài.

## Comments

- 2026-12-04: người dùng chuyển sang `ready-for-agent` sau khi 67 merge (PR #217) và giao agent làm ngay; agent đặt `in-progress`.
