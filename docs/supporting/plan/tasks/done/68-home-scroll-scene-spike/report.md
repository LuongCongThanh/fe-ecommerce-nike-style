# Report 68

- **PR:** #218
- **Ngày merge:** 2026-12-04

## Đã làm

- Spike trong giới hạn một ngày, trên branch riêng `chore/68-home-scroll-scene-spike-code` (đã push, không mở PR, không merge). Branch tên `chore/` vì hook pre-push không cho tiền tố `spike/`.
- Code thử: `homeScene/HomeScrollScene.tsx` (gate) và `homeScene/HomeScrollCanvas.tsx` (scene), gắn vào `page.tsx` của ticket 67.
  - Canvas R3F `position: fixed` phía sau trang; scroll gốc đọc bằng `useScroll` của Framer Motion. Từ phần 1 tới hết phần 3, camera đi một đường cố định và tông màu chuyển qua ba bảng màu.
  - Vải trừu tượng: một mặt phẳng `MeshPhysicalMaterial` có `sheen`, gợn sóng bằng displacement trong vertex shader. Không model, không texture, không HDR, không tên vải, không link.
  - Gate qua `useCanRender3D`, chỉ tier `full`, thêm `matchMedia('(min-width: 1024px) and (pointer: fine)')` theo dõi khi đổi kích thước cửa sổ. Handover: sau frame đầu tiên vẽ xong thì ẩn ảnh mở màn và cho nền phần 1–3 trong suốt.
  - `NeutralToneMapping`; dừng vẽ khi phần 4 phủ kín viewport; mất WebGL context thì gỡ scene, ở lại trang DOM tới hết lượt xem.
- Không mua asset, không thêm GSAP hay drei `ScrollControls`, không thêm dependency.
- Đo bằng Playwright điều khiển Chrome có giao diện trên build production. Số liệu ở [metric.md](metric.md).

## Kết quả kiểm tra fallback và truy cập

| Trường hợp                                    | Kết quả                                                                                                 |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `prefers-reduced-motion: reduce`              | Không canvas, không tải chunk three.js, ảnh mở màn hiện                                                 |
| Viewport 1000 px                              | Không canvas, không tải chunk (tier `lite`)                                                             |
| Mobile (iPhone 13) và tablet (iPad landscape) | Không canvas, không tải chunk                                                                           |
| Ép mất context (`WEBGL_lose_context`)         | Canvas bị gỡ, ảnh mở màn hiện lại, nền section trở lại như trang DOM                                    |
| Bàn phím                                      | Tab tới "Khám phá may đo" (lần Tab thứ 8), Enter cuộn tới `#tailoring-process`, heading cách đỉnh 80 px |
| Anchor và PageDown                            | Hash `#tailoring-process` đúng; PageDown cuộn 787 px                                                    |
| Tìm trong trang                               | `window.find('Phong cách')` tìm thấy và chọn chữ trong `#styles`                                        |
| Layer scene                                   | `aria-hidden="true"`, `pointer-events: none`; điểm giữa nút "Khám phá may đo" trúng đúng link           |
| Chunk three.js                                | Chỉ tải từ idle callback, luôn sau LCP; không tải ở mobile, tablet, viewport < 1024 px, reduced motion  |

## Lệch so với spec và rủi ro còn lại

- **Lỗi đã gặp và sửa trong spike:** bản đầu đặt layer `z-index: 0` bên trong `<main>`, và wrapper của R3F tự bật `pointer-events: auto`. Kết quả là canvas nằm đè lên nút: bấm chuột vào "Khám phá may đo" trúng canvas, còn bàn phím vẫn dùng được nên dễ bỏ sót. Đã sửa bằng `z-index: -1` (trong stacking context của `main`) và `style={{ pointerEvents: 'none' }}` trên `<Canvas>`. Ticket 69 cần một test e2e bấm chuột vào CTA khi đã có scene.
- Dừng vẽ ở phần 4 thay vì phần 5: phần 4 có nền đặc nên scene phía sau vô hình. Ticket 69 chọn theo section nền đặc đầu tiên.
- Chỉ đo trên một máy có GPU rời và màn hình 75 Hz. Chưa có số trên GPU tích hợp, màn 60/120 Hz, hay khi giới hạn CPU. Đây là khoảng trống lớn nhất của spike.
- Find-in-page đo bằng `window.find`; hộp tìm kiếm Ctrl+F gốc không điều khiển được bằng automation.
- Tương phản chữ trên nền vải chưa đo. Spike làm nền phần 2–3 trong mờ 55 %; ticket 69 phải kiểm tương phản WCAG cho chữ nằm trên scene.
- Model CC0 `SheenCloth` của Khronos không dùng tới, nên chưa kiểm license.

## Test cũ đã chạm

Không có. Code spike không vào `dev`; PR này chỉ có tài liệu.

## Kiểm tra

- `pnpm build` trên branch spike: chạy được (worktree riêng, `NEXT_PUBLIC_API_MOCKING=false`).
- `tsc --noEmit` trên branch spike: sạch (hook pre-push chạy mỗi lần push).
- `pnpm exec eslint` trên code spike: còn lỗi `react-hooks/set-state-in-effect` trong `HomeScrollScene.tsx`. Không sửa vì code này không merge; ticket 69 viết lại gate.
- PR này: `pnpm docs:check`, `pnpm format:check`.

## Acceptance criteria: chạy tay

- [x] `metric.md` có LCP bật/tắt scene, thời gian frame khi cuộn hết trang, `renderer.info.memory` và heap qua 5 vòng cuộn; ghi máy, trình duyệt, mạng, số lần đo.
- [x] Reduced motion, ép mất context, viewport < 1024 px đều về trang DOM; bàn phím, anchor và find-in-page vẫn dùng được (giới hạn của find-in-page ghi ở trên).
- [x] Chunk three.js không tải trước idle và không tải trên mobile.
- [x] Đề xuất ngưỡng cho ticket 69 và kết luận về ADR 0006 (bên dưới).
- [x] Trong một ngày; phần chưa đạt ghi ở mục rủi ro.

## Đề xuất cho ticket 69

Ngưỡng đo trên build production, Chrome desktop, preset mạng desktop của Lighthouse, trung vị 5 lần:

- **LCP:** bật scene không chậm hơn tắt scene quá 100 ms, và LCP tuyệt đối ≤ 1200 ms. Phần tử LCP vẫn phải là DOM.
- **Frame khi cuộn qua các section có scene:** p95 ≤ 1,5 lần chu kỳ vsync của màn hình (≤ 25 ms ở 60 Hz); 0 frame > 50 ms; FPS trung bình không thấp hơn tắt scene quá 10 %. Đo cả trên **một máy GPU tích hợp**, hoặc Chrome giới hạn CPU 4×; nếu không đạt thì hạ DPR hoặc thu hẹp scene trước khi hạ ngưỡng.
- **Bộ nhớ:** JS heap sau GC tăng ≤ 2 MB qua 5 vòng cuộn; `renderer.info.memory` không tăng giữa các vòng.
- **Dừng vẽ:** 0 frame renderer khi đứng ở lưới hàng.
- **Chunk:** không tải trước LCP; tổng gzip các chunk của scene ≤ 300 KB, trừ asset model hoặc texture được đo riêng.

## Kết luận về ADR 0006

**Chấp nhận như đang viết, kèm ba điều làm rõ.** Không cần thu hẹp phạm vi: số đo không cho thấy LCP, độ mượt hay bộ nhớ xấu đi. Ba điều làm rõ đã ghi vào ADR trong PR này, còn trạng thái vẫn để `proposed`: chỉ người chuyển sang `accepted`.

1. Layer scene phải nằm dưới nội dung DOM theo một stacking context rõ ràng, và canvas tắt `pointer-events`. Wrapper của R3F mặc định nhận pointer.
2. Scene dừng vẽ từ section nền đặc đầu tiên sau các section có scene, không muộn hơn lưới hàng.
3. Gate theo dõi viewport khi đổi kích thước: hẹp dưới 1024 px thì về trang DOM.

Trước khi chuyển `accepted`, nên có một lần đo trên máy GPU tích hợp (xem mục rủi ro). Đó có thể là bước đầu của ticket 69.
