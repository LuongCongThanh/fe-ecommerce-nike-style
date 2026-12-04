# Plan 69: Scene vải 3D theo scroll phía sau trang chủ

Viết khi bắt đầu, dựa trên code spike của ticket 68 (`chore/68-home-scroll-scene-spike-code`) và report 68.

## Steps

1. Ghi quyết định của người dùng: ADR 0006 `accepted`; ticket `in-progress`.
2. `home/_lib/components/scene/`:
   - `sceneJourney.ts`: keyframe cho phần 1–4, hàm thuần `journeyAt`, `shouldDrawAt`, `layerOpacityAt`; unit test dạng bảng.
   - `clothMaterial.ts`: vải trừu tượng (`MeshPhysicalMaterial` + sheen, gợn trong vertex shader).
   - `HomeSceneCanvas.tsx`: canvas R3F cố định, scroll gốc qua `useScroll`, parallax con trỏ đọc từ `window`, màu nền từ token theo theme, dừng vẽ ở Hàng có sẵn và khi tab ẩn, báo mất context.
   - `HomeScene.tsx`: gate `useCanRender3D` tier `full` + media query desktop theo dõi khi resize, dynamic import `ssr: false`, `data-home-scene` cho handover.
3. CSS lớp và handover trong `src/styles/globals.css`: `main` có stacking context, layer `z-index: -1`, phần 1–4 trong suốt hoặc trong mờ, ảnh mở màn ẩn sau frame đầu tiên.
4. Xóa `hero3d/HeroSlides3D.tsx`, `hero3d/dissolveShader.ts`; chuyển `cssColor.ts` sang `scene/` (còn consumer).
5. Test: unit cho `sceneJourney`, component cho gate `HomeScene`; e2e production bấm chuột vào CTA khi scene đang chạy và kiểm dừng vẽ ở lưới hàng.
6. Đo theo ngưỡng của report 68; ghi `metric.md`.
7. `DESIGN.md`, architecture; `report.md`; PR.

## Seams

- `useCanRender3D` giữ nguyên hành vi; chỉ sửa chú thích còn nói về carousel.
- DOM của ticket 67 không đổi; chỉ CSS theo `html[data-home-scene]`.

## Risks

- WebGL trong headless Chromium của CI cần SwiftShader: e2e dùng `--enable-unsafe-swiftshader` và giả lập thiết bị đủ mạnh.
- Chữ trên nền vải: kiểm bằng ảnh chụp ở theme sáng và tối.
- Chưa có máy GPU tích hợp để đo; thay bằng lượt đo CPU 4×, ghi rõ giới hạn.
