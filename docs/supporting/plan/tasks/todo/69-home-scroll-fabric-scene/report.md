# Report 69

- **PR:** #219
- **Ngày merge:**

## Đã làm

- ADR 0006 chuyển sang `accepted` theo quyết định của người dùng sau report 68; kế hoạch trang chủ 3D ghi ngày chấp nhận.
- `home/_lib/components/scene/`:
  - `HomeScene.tsx`: gate. Scene chỉ chạy khi `useCanRender3D` báo `ready` trên tier `full` và media query `(min-width: 1024px) and (pointer: fine)` khớp; media query được theo dõi qua `useSyncExternalStore`, nên thu hẹp cửa sổ thì về trang DOM. Chunk three.js nằm sau `next/dynamic({ ssr: false })`. Mất context thì về DOM tới hết lượt truy cập.
  - `HomeSceneCanvas.tsx`: canvas R3F cố định phía sau trang. Scroll gốc qua `useScroll`; mỗi phần 1–4 có camera, hướng vải, cường độ đèn và tông riêng; parallax con trỏ nhẹ đọc từ `window` (canvas không nhận pointer). Màu nền đọc từ token `--color-background` và `--color-surface-inverse`, đọc lại khi đổi theme. Dừng vẽ khi phần Hàng có sẵn chạm đỉnh viewport và khi tab ẩn; layer mờ dần trong viewport cuối trước mốc đó.
  - `sceneJourney.ts`: keyframe và quy tắc dừng, mờ ở dạng hàm thuần, có unit test.
  - `clothMaterial.ts`: vải trừu tượng, `MeshPhysicalMaterial` có sheen, gợn trong vertex shader. Không model, không texture, không HDR, không tên vải, không link.
  - `cssColor.ts`: chuyển từ `hero3d/`.
- `src/styles/globals.css`: khi có `html[data-home-scene]`, `main` có stacking context và layer nằm `z-index: -1` bên trong. Sau frame đầu tiên (`on`), phần 1 trong suốt, phần 2–3 nền trong mờ 60 %, phần 4 nền tối trong mờ 72 %, ảnh mở màn mờ đi.
- Xóa `hero3d/HeroSlides3D.tsx` và `hero3d/dissolveShader.ts` (không còn consumer). Giữ `useCanRender3D`, chỉ sửa chú thích còn nói về carousel.
- `DESIGN.md` và mục 3D của architecture mô tả trang chủ là surface 3D toàn trang theo ADR 0006.
- `vitest.config.ts`: đưa `sceneJourney.ts` và `HomeScene.tsx` vào phạm vi coverage.

## Lệch so với spec và rủi ro còn lại

- **Chưa đo trên máy GPU tích hợp.** Thay bằng lượt đo giới hạn CPU 4× (vẫn GPU rời). Đạt mọi ngưỡng, nhưng chưa chứng minh được cho laptop phổ thông.
- **Chỉ ảnh mở màn được thay bằng scene.** Ảnh phần 2 (cuộn vải) và thẻ Phong cách là nội dung, nên vẫn là ảnh DOM nằm trên scene.
- **Tương phản:** kiểm bằng ảnh chụp ở theme sáng và tối cho phần 1–4. Bản đầu để mép vải lấn vào đoạn chữ phụ của phần mở màn ở theme sáng; đã dời vải sang phải. Chưa đo tỉ lệ tương phản bằng công cụ.
- **JS heap tăng nhẹ qua 5 lần mở và rời trang** (1,2–1,3 MB, dưới ngưỡng 2 MB). Tài nguyên GPU và context không rò.
- **Find-in-page** kiểm bằng `window.find`; hộp Ctrl+F gốc không điều khiển được bằng automation.
- **Trình đọc màn hình:** layer có `aria-hidden="true"` và không có nội dung; chưa chạy thử với NVDA hay VoiceOver thật.
- **e2e production chạy WebGL qua SwiftShader** (`--enable-unsafe-swiftshader`), và giả lập `hardwareConcurrency`, `deviceMemory` = 8 để gate cho scene chạy trên runner CI.

## Test cũ đã chạm

Không sửa test cũ. `useCanRender3D.test.ts` vẫn chạy nguyên trạng.

## Kiểm tra

- `pnpm lint` (gồm `lint:boundaries`: 837 cạnh, 0 ngoại lệ), `pnpm typecheck`, `pnpm test` (96 file, 654 test), `pnpm format:check`, `pnpm docs:check`: kết quả ở mục Verification của PR.
- Coverage của `scene/`: `HomeScene.tsx` 96,6 % dòng, `sceneJourney.ts` 100 % dòng.
- `pnpm build`: chạy tay trên một worktree của branch.
- `pnpm exec playwright test --config=playwright.production.config.ts --project=chromium e2e/production/home-scene.spec.ts`: 2 pass.

## Acceptance criteria: chạy tay

- [x] Desktop ≥ 1024 px, pointer chính xác: scene hiện sau idle, đổi theo phần 1–4 khi cuộn, dừng vẽ ở phần 5–6 (0 lệnh vẽ trong 2 s ở lưới hàng).
- [x] Reduced motion, viewport 1000 px, mobile 390 px, máy yếu (`hardwareConcurrency` 2), mất context: không canvas, không tải chunk three.js; mất context thì ảnh mở màn hiện lại. Gate cho mạng hạn chế và thiếu WebGL2 có unit test sẵn trong `useCanRender3D.test.ts`.
- [x] LCP và FPS đạt ngưỡng report 68; số đo ở [metric.md](metric.md).
- [x] Mở và rời trang chủ 5 lần: tài nguyên GPU không tăng, không còn context hoạt động khi rời trang; 0 lệnh vẽ khi tab ẩn.
- [x] Bàn phím (Tab tới "Khám phá may đo" ở lần thứ 8, Enter tới `#tailoring-process`), anchor, find-in-page; bấm chuột vào CTA trúng link (e2e). Trình đọc màn hình: xem giới hạn ở trên.
- [x] `DESIGN.md` và architecture cập nhật trong PR này.
- [x] Lint, typecheck, test, format, docs xanh; `pnpm build` chạy tay.

## Đề xuất cho môi trường

- Khi có một laptop GPU tích hợp, chạy lại lượt đo frame của `metric.md` trên máy đó trước khi thêm model ở ticket 71.

## Ảnh chụp

Desktop 1440×900, scene đang chạy: [mở màn, sáng](home-scene-light-opening-1440.png), [mở màn, tối](home-scene-dark-opening-1440.png), [quy trình may đo, sáng](home-scene-light-tailoring-process-1440.png), [phong cách, tối](home-scene-dark-styles-1440.png).
