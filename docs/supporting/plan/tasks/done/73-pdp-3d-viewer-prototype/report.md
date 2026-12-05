# Report 73

- **PR:** #230
- **Ngày merge:** 2026-12-05

## Đã làm

- Code thử ở branch `chore/73-pdp-3d-viewer-prototype-code` (không merge): trang `/[locale]/products/3d-viewer-prototype` với gallery 4:5, ảnh trước, nút "Xem 3D", "Quay về ảnh", lỗi có "Thử lại", bảng chất liệu demo bằng DOM ngoài canvas.
- Model SheenChair (Khronos, CC0) kèm `LICENSE.md`. Texture thứ hai là biến thể có sẵn trong model qua `KHR_materials_variants` (Mango Velvet, Peacock Velvet). Sáu Màu minh họa thay màu vải, giữ normal map và sheen.
- Tải model bằng `GLTFLoader` của three (không qua `useGLTF` của drei) để có tiến độ theo byte, lỗi thật để thử lại, và tự dispose geometry, mọi material biến thể, texture, environment khi đóng. Ánh sáng `RoomEnvironment` tự sinh và `NeutralToneMapping`, không tải HDR. Không dùng Draco (drei trỏ decoder ra CDN); Meshopt có sẵn trong bundle.
- Code Trình xem 3D tải trước khi rảnh và khi hover/focus nút; model chỉ tải sau khi bấm. Probe WebGL2 thật; không có thì không hiện nút.
- Ảnh poster chụp từ khung hình đầu của model cùng camera, nên lúc chuyển từ ảnh sang canvas không nhảy hình.
- Ẩn mesh `label` của ghế: texture in tên công ty bên thứ ba, license của model loại trừ logo và thương hiệu.
- Test: reducer trạng thái, chọn material theo biến thể, gallery (không mount trước khi bấm, không WebGL2, giao ảnh khi `ready`, lỗi và thử lại, focus, giữ chất liệu khi đóng/mở).
- Số đo ở [metric.md](metric.md).

## Kết luận

- **Đạt** mọi tiêu chí cơ chế của ticket: tải khi bấm, lỗi/thử lại/quay về ảnh, bàn phím và reduced motion, A → B → A và đóng/mở nhiều lần, số đo ban đầu.
- **Giữ stack** R3F + three cho bản thật, với `GLTFLoader` gọi trực tiếp (hoặc một loader riêng) thay cho `useGLTF`: cache của drei giữ model sau khi đóng, và Draco mặc định tải decoder từ CDN. Chưa đối chiếu model-viewer; không thấy lý do phải đổi.
- Prototype không chứng minh gì về hình dáng, vải hay hiệu năng của Bộ vest thật (ticket 71 vẫn chờ model đúng mẫu).

## Ngưỡng đề xuất cho bản thật

Đặt lại khi có model Bộ vest thật; đây là điểm khởi đầu từ một lần đo trên một máy.

- Dung lượng: tối đa 2 MB qua mạng mỗi model, sau Meshopt + KTX2. Model thử 3,8 MB mất 3,5 s ở preset desktop Lighthouse; 2 MB tương ứng khoảng 2 s.
- Mở tới khung hình đầu: dưới 2 s ở preset desktop Lighthouse, dưới 1 s trên localhost.
- Đóng/mở 5 lần: số geometry/texture mỗi lần mở bằng nhau; JS heap sau GC tăng không quá 1 MB từ vòng 1 tới vòng 5.
- Ảnh chuyển: ảnh poster render từ model cùng camera, lệch trung bình dưới 4/255 so với khung hình đầu.

## Lệch so với spec và rủi ro còn lại

- **Service worker giữ model trong cache.** `defaultCache` của Serwist lưu model vào cache `others` ngay lần xem đầu (3,8 MB mỗi model). Bản thật cần quyết định: loại file 3D khỏi runtime cache, hoặc cache riêng có giới hạn số mục và thời hạn. Service worker cũng tự fetch thay trang, nên `page.route` của Playwright không thấy request model; test lỗi phải chặn service worker.
- **Mobile.** Prototype vẫn hiện "Xem 3D" trên viewport 390 px vì chỉ kiểm WebGL2. Canonical nói mobile mặc định xem ảnh và 3D trên mobile chưa xác nhận; bản thật nên ẩn nút ở tier `lite` tới khi người dùng chốt.
- **Biến thể đổi nhiều mesh.** Biến thể Peacock của SheenChair đổi cả vải và gỗ. Brief asset Bộ vest cần ghi rõ mỗi lựa chọn chất liệu đổi những mesh nào.
- **Chưa đo model nén.** Lệnh `npx @gltf-transform/cli` bị hệ thống quyền chặn vì chạy package ngoài dự án. Cần người dùng cho phép, hoặc thêm `@gltf-transform/cli` làm devDependency trong một ticket, để đo Meshopt + KTX2.
- Một máy, GPU tích hợp, Linux; chưa đo máy yếu hay GPU rời. Heap còn tăng nhẹ 0,0–0,3 MB mỗi vòng, chưa rõ có dừng hẳn sau vòng 5 hay không.
- Luật React Compiler của ESLint cấm sửa giá trị lấy từ hook R3F (`scene.environment`, `gl.toneMapping`); prototype đặt chúng trong `onCreated` của `Canvas`.

## Test cũ đã chạm

Không có.

## Kiểm tra

Trên branch code thử:

- `eslint .`: 0 lỗi trong file mới (còn 1 cảnh báo có sẵn ở `commitlint.config.mjs`).
- `check-module-boundaries`: 859 cạnh, 0 ngoại lệ.
- `tsc --noEmit`: xanh.
- `vitest run`: 130 file, 1436 test xanh (gồm 3 file test mới).
- `next build --webpack`: xanh; `public/sw.js` không precache file nào trong `public/prototype/`.

Trên branch docs: `pnpm docs:check` và `prettier --check docs` xanh.

## Acceptance criteria: chạy tay

- [x] Không tải model trước khi bấm "Xem 3D": 0 request tới model sau load và 4 s idle.
- [x] Tải lỗi có thử lại và quay về ảnh; không WebGL2 giữ ảnh, không hiện nút.
- [x] Bàn phím (mở, xoay bằng mũi tên, quay về ảnh) và reduced motion (không tự xoay).
- [x] A → B → A và đóng/mở 5 lần vẫn đúng.
- [x] `metric.md` ghi thời gian mở, dung lượng, GPU và heap qua 5 vòng, máy, trình duyệt, mạng.
- [x] Report đề xuất ngưỡng, kết luận stack và phần chưa đạt.
- [x] Làm trong một phiên; phần chưa làm được ghi ở trên.

## Đề xuất cho môi trường
