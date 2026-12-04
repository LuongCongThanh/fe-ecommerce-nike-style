# Metric 68: Scene 3D theo scroll trên trang chủ

Đo ngày 2026-12-04 trên code spike, branch `chore/68-home-scroll-scene-spike-code` (không merge). Script và số liệu thô nằm trong `spike68/` của branch đó (`measure.mjs`, `results.json`).

## Điều kiện đo

| Mục         | Giá trị                                                                                                                                           |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Máy         | Intel Core i7-12700KF, 32 GB RAM, NVIDIA GeForce RTX 3050 (ANGLE D3D11), Windows 11 Pro                                                           |
| Màn hình    | 75 Hz (mọi khung hình bị khóa vsync ở 13,3 ms)                                                                                                    |
| Trình duyệt | Google Chrome 158.0.8127.91, có giao diện, Playwright 1.65.1, viewport 1440×900, DPR 1                                                            |
| Build       | `pnpm build` (production, webpack) + `next start`, Backend `be-demo` thật ở localhost                                                             |
| Mạng        | Hai cấu hình: không giới hạn (localhost) và preset desktop của Lighthouse (RTT 40 ms, 10 Mbps, CPU 1×)                                            |
| Số lần đo   | LCP: 5 lần mỗi cấu hình, context mới mỗi lần, lấy trung vị. Frame và bộ nhớ: 1 phiên mỗi chế độ (5 vòng cuộn hết trang, 3 vòng cuộn qua phần 1–3) |
| Tắt scene   | Cùng build, thêm `?scene=off` (chỉ có ở code spike)                                                                                               |

## LCP

Phần tử LCP luôn là ảnh mở màn (`#opening`), cả khi bật lẫn tắt scene.

| Cấu hình mạng      | Tắt scene: trung vị (5 lần, ms) | Bật scene: trung vị (5 lần, ms) | Scene sẵn sàng (ms) | Chunk three.js bắt đầu tải (ms) |
| ------------------ | ------------------------------- | ------------------------------- | ------------------- | ------------------------------- |
| Không giới hạn     | 304 (268–1040)                  | 148 (116–432)                   | 680–1006            | 281–562                         |
| Lighthouse desktop | 292 (288–368)                   | 304 (288–332)                   | 1260–1296           | 831–869                         |

- Không giới hạn mạng thì nhiễu lớn (một lần 1040 ms khi tắt scene); với preset Lighthouse, bật scene chỉ chậm hơn 12 ms ở trung vị. Scene không làm LCP xấu đi.
- Chunk three.js luôn tải **sau** LCP, từ idle callback của `useCanRender3D`. Với preset Lighthouse nó tải trước sự kiện `load` và đẩy `load` từ 898 ms lên 1177 ms (trung vị).
- Baseline cũ 1524 ms (30/08/2026, carousel) không còn so sánh được: trang 67 không có carousel, LCP giờ khoảng 300 ms trên máy này.

## Thời gian frame khi cuộn

Cuộn bằng `window.scrollTo` theo từng frame; đo khoảng cách giữa các `requestAnimationFrame`.

| Lượt                                 | Chế độ    | Frame | Trung bình (ms) | FPS  | p95 (ms) | p99 (ms) | > 25 ms | > 50 ms |
| ------------------------------------ | --------- | ----- | --------------- | ---- | -------- | -------- | ------- | ------- |
| 5 vòng hết trang (6 s mỗi chiều)     | Tắt scene | 4492  | 13,36           | 74,8 | 13,5     | 13,6     | 4       | 2       |
| 5 vòng hết trang (6 s mỗi chiều)     | Bật scene | 4485  | 13,39           | 74,7 | 13,5     | 13,6     | 15      | 0       |
| 3 vòng phần 1–3, scene đang vẽ (4 s) | Tắt scene | 1795  | 13,38           | 74,7 | 13,5     | 13,6     | 5       | 0       |
| 3 vòng phần 1–3, scene đang vẽ (4 s) | Bật scene | 1800  | 13,34           | 75,0 | 13,4     | 13,5     | 0       | 0       |

Trên máy này scene không làm rớt frame: mọi lượt đều chạm trần vsync 75 Hz. Đây là GPU rời; chưa đo trên GPU tích hợp hay laptop.

## Dừng vẽ

| Kiểm tra                                           | Kết quả |
| -------------------------------------------------- | ------- |
| Frame renderer khi đứng 2 s ở phần 5 (lưới hàng)   | 0       |
| Frame renderer trong 1 s sau khi cuộn về đầu trang | 75      |

Spike dừng vẽ (`frameloop="never"`, layer `visibility: hidden`) ngay khi phần 4 phủ kín viewport, sớm hơn mốc phần 5 trong spec: phần 4 có nền đặc nên scene phía sau không ai thấy.

## Bộ nhớ qua 5 vòng cuộn lên xuống

| Chế độ    | JS heap đầu (sau GC) | Heap sau từng vòng (MB)          | Heap cuối (sau GC) | `renderer.info.memory` mỗi vòng             |
| --------- | -------------------- | -------------------------------- | ------------------ | ------------------------------------------- |
| Tắt scene | 8,2 MB               | 9,4 / 8,9 / 9,3 / 9,8 / 9,7      | 8,9 MB             | không có renderer                           |
| Bật scene | 12,5 MB              | 14,4 / 14,7 / 14,5 / 14,5 / 14,5 | 14,0 MB            | 1 geometry, 1 texture, 1 program, không đổi |

Scene tốn thêm khoảng 5 MB JS heap và không tăng dần qua các vòng: không thấy rò rỉ.

## Kích thước tải thêm

Năm chunk chỉ tải khi bật scene, tổng khoảng 252 KB sau gzip (101,5 + 87,9 + 51,8 + 5,9 + 5,0 KB). Ticket 69 nên đo lại khi đã có model hoặc texture.

## Token (đo thật)

Chưa đo: phiên này không chạy `pnpm tokens`.
