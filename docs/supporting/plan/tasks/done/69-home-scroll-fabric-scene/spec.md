---
status: done
blocked-by: [68-home-scroll-scene-spike]
pr: 219
kind: ui
approved:
  files: []
  commands: []
retro-turns:
allow-test-changes: false
---

# Spec 69: Scene vải 3D theo scroll phía sau trang chủ

Branch: `feature/69-home-scroll-fabric-scene`

Part of: [Kế hoạch trang chủ 3D atelier](../../../initiatives/atelier-home-3d/map.md), giai đoạn 1.

Điều kiện bắt đầu: ticket 68 xong **và** [ADR 0006](../../../../../canonical/adr/0006-home-scroll-driven-3d-page.md) đã chuyển sang `accepted` (có thể kèm phạm vi thu hẹp theo report 68). Người dùng chỉ chuyển ticket này sang `ready-for-agent` khi cả hai đúng.

## Problem Statement

Trang chủ atelier (ticket 67) là DOM với ảnh tĩnh. Hướng đã chốt là cả trang có cảm giác một không gian 3D khi cuộn trên desktop, theo ADR 0006.

## Solution

Triển khai scene theo kết quả spike 68:

- Một canvas cố định phía sau trang, chỉ vẽ pixel; mọi nội dung, link, CTA, focus, ARIA ở DOM của ticket 67, không đổi.
- Scroll gốc qua `useScroll`; mỗi phần 1–4 có trạng thái camera, ánh sáng, tông vải; phần 5–6 scene mờ đi và dừng vẽ. Parallax con trỏ nhẹ; không kéo để xoay.
- Vải trừu tượng, không tên vải, không link sản phẩm (Q12 của kế hoạch).
- Gate `useCanRender3D`, chỉ tier `full`; handover từ ảnh phần 1; mất context thì về DOM tới hết lượt truy cập; dọn geometry, material, texture, renderer khi rời trang; dừng vẽ khi tab ẩn.
- Tone mapping `NeutralToneMapping`, ánh sáng hoặc HDR tự host; không CDN.
- Xóa `hero3d/HeroSlides3D.tsx`, `hero3d/dissolveShader.ts`, `hero3d/cssColor.ts` nếu không còn consumer; giữ `useCanRender3D`.
- Khi xong, cập nhật `DESIGN.md` và mục 3D của architecture: trang chủ là surface 3D toàn trang theo ADR 0006; bỏ dòng "đang đề xuất".

## Acceptance criteria

- [ ] Desktop ≥ 1024 px, pointer chính xác: scene hiện sau idle, đổi theo từng phần khi cuộn, dừng vẽ ở phần 5–6.
- [ ] Mobile, reduced motion, mạng hạn chế, máy yếu, không WebGL2, mất context: trang DOM của ticket 67, không tải chunk three.js.
- [ ] LCP và FPS khi cuộn đạt ngưỡng ghi trong report 68; số đo ghi ở `metric.md` cùng điều kiện đo.
- [ ] Mở/rời trang chủ 5 lần: `renderer.info.memory` không tăng dần; không còn rAF chạy khi tab ẩn.
- [ ] Bàn phím, anchor, find-in-page, trình đọc màn hình hoạt động như trang DOM.
- [ ] `DESIGN.md` và architecture cập nhật trong cùng PR.
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm format:check`, `pnpm docs:check` xanh; `pnpm build` chạy tay.

## Comments

- 2026-12-04: người dùng chấp nhận ADR 0006 sau report 68 (PR #218), chuyển ticket sang `ready-for-agent` và giao agent làm ngay; agent đặt `in-progress`.
- 2026-12-04: PR #219 merge vào `dev`; agent đặt `done` và chuyển hồ sơ sang `done/`.
