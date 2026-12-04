# Report 69

- **PR:** #219
- **Ngày merge:** 2026-12-04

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

## Sửa sau review

- **Mất context bị báo nhầm khi tháo scene.** Khi tháo canvas, React Three Fiber gọi `forceContextLoss()`, việc này cũng phát `webglcontextlost`. Vì vậy thu hẹp cửa sổ dưới 1024 px từng khiến scene không bao giờ bật lại. Listener giờ được gỡ trong cleanup của `HomeSceneCanvas`, chạy trước bước teardown của R3F.
- **"Tới hết lượt truy cập" chỉ đúng trong một lần mount.** Mất context thật giờ được ghi vào `sessionStorage` (`home-scene:context-lost`). Chuyển trang phía client rồi quay lại trang chủ, hoặc tải lại trang, vẫn giữ trang DOM.
- **Màu viết cứng (`DESIGN.md`: "Hero/WebGL đọc token thay hardcode màu").** Tông vải theo từng phần, sheen và màu ba đèn thành token `--scene-*` trong `preset.css` (sáng và tối), giá trị giữ nguyên, đổi sang OKLCH. Token vải và token nền nằm trong `SceneKeyframe`, thay cho bốn mảng song song. Không còn bảng màu dự phòng chép lại token, chỉ còn một màu xám trung tính khi thiếu token.
- **Ngưỡng desktop viết hai lần.** `FULL_TIER_QUERY` trong `useCanRender3D.ts` là định nghĩa duy nhất, dùng cho cả tier và cho `HomeScene`.
- **Giá trị `data-home-scene`** gom vào `HOME_SCENE_STATE`; bỏ `useCallback` không cần.
- Gom phép kẹp chỉ số thành `atSection`. `sectionTops` thành tuple 4 phần tử, nên bỏ nhánh "không đo được phần nào". Ref `frame` đổi tên thành `scratchRef`.
- **Test:**
  - Unit test: mất context vẫn giữ trang DOM khi trang chủ mount lại; thu hẹp rồi nới rộng cửa sổ thì scene bật lại.
  - E2E production: thu hẹp và nới rộng cửa sổ; mất context thật qua `WEBGL_lose_context`; không có WebGL2 vẫn mua được.
  - Thêm dòng `SF-3D-01` vào traceability.
- **Kiểm tay trên dev server, Chrome 1440×900:**
  - Thu hẹp cửa sổ xuống 900 px: canvas bị gỡ, `sessionStorage` không có cờ mất context.
  - Nới lại 1440 px: scene trở về trạng thái `on`.
  - Gọi `WEBGL_lose_context.loseContext()`: canvas bị gỡ, cờ được ghi; tải lại trang thì vẫn là trang DOM.
- **E2E production chưa chạy được trên máy này.** Mọi spec production (kể cả `runtime` và `pwa`, không liên quan tới scene) đều timeout ở `page.goto`, nên kết quả chờ CI.

## Test cũ đã chạm

- `useCanRender3D.test.ts`: mock `matchMedia` giờ trả kết quả theo `FULL_TIER_QUERY`. Hai test tier (pointer chạm, viewport hẹp) gộp thành một, vì tier đọc đúng một media query.
- `HomeScene.test.tsx`: mock `useCanRender3D` giữ export thật (`FULL_TIER_QUERY`). Test mất context cũ chỉ `rerender`, nay tách thành hai test (về DOM; giữ DOM khi mount lại).
- `sceneJourney.test.ts`: bỏ test `sectionTops: []`, vì kiểu tuple không còn cho phép trường hợp này.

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
