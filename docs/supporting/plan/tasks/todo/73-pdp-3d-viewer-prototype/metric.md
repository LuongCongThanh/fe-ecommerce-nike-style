# Metric 73: Prototype Trình xem 3D

Đo ngày 2026-12-05 trên code thử, branch `chore/73-pdp-3d-viewer-prototype-code` (commit `4530635`, không merge). Script và số liệu thô nằm trong `prototype73/` của branch đó (`measure.mjs`, `handover.mjs`, `results.json`, ảnh khung hình).

## Điều kiện đo

| Mục         | Giá trị                                                                                                                                     |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Máy         | AMD Ryzen 7 5700G, GPU tích hợp Radeon Vega (Cezanne), 30 GB RAM, Linux                                                                     |
| Trình duyệt | Google Chrome 158.0.8127.107 có giao diện, Playwright 1.65.1 (`channel: 'chrome'`), viewport 1440×1400, DPR 1                               |
| Build       | `next build --webpack` + `next start`; Backend không chạy (header báo 500 khi lấy danh mục, không ảnh hưởng trang thử)                      |
| Trang       | `/vi/products/3d-viewer-prototype` (chỉ có ở code thử)                                                                                      |
| Model       | SheenChair.glb gốc của Khronos, 4 125 648 byte, texture PNG, chưa nén Meshopt/KTX2                                                          |
| Mạng        | Hai cấu hình qua CDP: không giới hạn (localhost) và preset desktop của Lighthouse (RTT 40 ms, 10 Mbps); tắt HTTP cache; chặn service worker |
| Số lần đo   | Thời gian mở: 5 lần mỗi cấu hình, context mới mỗi lần, lấy trung vị. Bộ nhớ: 1 phiên, 5 vòng mở/đóng                                        |
| Thời gian   | `performance.measure` từ lúc bấm "Xem 3D" tới khi khung hình đầu đã vẽ đúng chất liệu (status `ready`)                                      |

## Thời gian mở và dung lượng

| Cấu hình mạng      | Mở tới `ready`: trung vị (5 lần, ms) | Khoảng (ms) | Byte model qua mạng |
| ------------------ | ------------------------------------ | ----------- | ------------------- |
| Không giới hạn     | 621                                  | 617–718     | 3 845 325           |
| Lighthouse desktop | 3502                                 | 3488–3536   | 3 845 294           |

- Mở lại trong cùng trang (model đã ở cache): 235–267 ms.
- Trước khi bấm: không có request nào tới model (5 phiên, cả mobile). Tổng JS chunk sau load và idle là 683 910 byte, gồm chunk Trình xem 3D tải trước khi rảnh.

## Bộ nhớ qua 5 lần mở/đóng

| Vòng        | Mở tới `ready` (ms) | GPU khi mở (geometries / textures) | Draw calls | JS heap sau đóng và GC (MB) |
| ----------- | ------------------- | ---------------------------------- | ---------- | --------------------------- |
| 0 (chưa mở) | —                   | —                                  | —          | 7,9                         |
| 1           | 621                 | 5 / 9                              | 3          | 11,2                        |
| 2           | 267                 | 5 / 9                              | 3          | 11,5                        |
| 3           | 235                 | 5 / 9                              | 3          | 11,8                        |
| 4           | 264                 | 5 / 9                              | 3          | 11,8                        |
| 5           | 244                 | 5 / 9                              | 3          | 11,9                        |

- Mỗi lần mở là renderer mới; số geometry/texture giống nhau mọi vòng, không cộng dồn. Sau khi đóng, hook đo của renderer đã gỡ (`viewer3dPrototype` không còn).
- Heap tăng 3,3 MB ở lần mở đầu (code three.js và R3F), sau đó tăng 0,0–0,3 MB mỗi vòng và gần như đứng ở vòng 4–5.
- Không đọc được `renderer.info` sau khi renderer đã hủy; việc GPU trả bộ nhớ dựa trên dispose trong code và số đếm không tăng ở lần mở sau.

## Kiểm tra hành vi

| Kiểm tra                                                                                 | Kết quả                                 |
| ---------------------------------------------------------------------------------------- | --------------------------------------- |
| Không tải model trước khi bấm "Xem 3D"                                                   | Đạt                                     |
| Model tải lỗi: ảnh vẫn hiện, có "Thử lại"; thử lại tới `ready`                           | Đạt                                     |
| Từ trạng thái lỗi bấm "Quay về ảnh" về ảnh                                               | Đạt                                     |
| Không có WebGL2: giữ ảnh, không hiện "Xem 3D"                                            | Đạt                                     |
| Bàn phím: Enter mở, focus sang "Quay về ảnh"; Enter đóng, focus về nút mở                | Đạt                                     |
| Phím mũi tên xoay model                                                                  | Đạt                                     |
| Reduced motion: không tự xoay (hai khung hình liền nhau trùng từng pixel)                | Đạt                                     |
| Chất liệu A → B → A: khung A lần hai trùng khung A lần đầu (lệch tối đa 1/255 ở 1 pixel) | Đạt                                     |
| Đổi nhanh A → B → A không chờ: kết thúc đúng A                                           | Đạt                                     |
| Màu minh họa (Navy) khác texture A                                                       | Đạt                                     |
| Ảnh poster chụp từ khung hình đầu: lệch trung bình 1,88/255 so với canvas khi chuyển     | Đạt                                     |
| Mobile 390×844: ảnh hiện, không tràn ngang, không tải model                              | Đạt; nút "Xem 3D" vẫn hiện (xem report) |

Ảnh khung hình (poster, chất liệu A, B, Navy, sau khi xoay bằng phím, mobile) nằm trong `prototype73/` của branch code thử.

## Chưa đo

- Model nén Meshopt + WebP/KTX2: lệnh `npx @gltf-transform/cli` bị chặn vì chạy package ngoài dự án; chưa có số so sánh.
- model-viewer để đối chiếu stack.
- Máy GPU rời hoặc máy yếu; mạng mobile.
