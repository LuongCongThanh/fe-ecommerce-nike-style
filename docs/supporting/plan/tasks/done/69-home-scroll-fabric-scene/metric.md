# Metric 69: Scene vải 3D theo scroll phía sau trang chủ

Đo ngày 2026-12-04 trên build production của branch `feature/69-home-scroll-fabric-scene`. Ngưỡng lấy từ [report 68](../../done/68-home-scroll-scene-spike/report.md#đề-xuất-cho-ticket-69).

## Điều kiện đo

| Mục                | Giá trị                                                                                                                                 |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------- |
| Máy                | Intel Core i7-12700KF, 32 GB RAM, NVIDIA GeForce RTX 3050 (ANGLE D3D11), Windows 11 Pro, màn hình 75 Hz                                 |
| Trình duyệt        | Google Chrome 158.0.8127.91, có giao diện, Playwright 1.65.1, viewport 1440×900, DPR 1                                                  |
| Build              | `pnpm build` + `next start`, Backend `be-demo` thật ở localhost                                                                         |
| Mạng               | Preset desktop của Lighthouse (RTT 40 ms, 10 Mbps)                                                                                      |
| CPU                | 1× (lượt chính) và giới hạn 4× qua CDP (thay cho máy GPU tích hợp mà repo chưa có)                                                      |
| Tắt scene          | Cùng build; script giả lập `navigator.hardwareConcurrency = 2` nên gate `useCanRender3D` tự tắt. Code không có cờ đo riêng              |
| Đếm tài nguyên GPU | Script bọc `WebGL2RenderingContext` để đếm lệnh vẽ (`drawElements`, `drawArrays`) và buffer, texture, program còn sống trên mỗi context |

## LCP (preset desktop Lighthouse)

Phần tử LCP luôn là ảnh mở màn (`#opening`).

| CPU | Số lần | Tắt scene: trung vị (ms) | Bật scene: trung vị (ms) | Chênh | `load` trung vị tắt / bật (ms) | Ngưỡng                         | Đạt |
| --- | ------ | ------------------------ | ------------------------ | ----- | ------------------------------ | ------------------------------ | --- |
| 1×  | 5      | 352 (324–996)            | 344 (336–348)            | −8    | 905 / 897                      | Chênh ≤ +100 ms, LCP ≤ 1200 ms | Có  |
| 4×  | 9      | 400 (336–1180)           | 392 (372–1088)           | −8    | 926 / 934                      | Chênh ≤ +100 ms, LCP ≤ 1200 ms | Có  |

Mỗi nhóm có một hai lần chậm (khoảng 1,1 s) ở cả hai chế độ: đó là lần tải đầu với cache lạnh, không do scene.

## Thời gian frame khi cuộn

| Lượt                                       | CPU | Chế độ    | Frame | FPS  | p95 (ms) | p99 (ms) | > 25 ms | > 50 ms |
| ------------------------------------------ | --- | --------- | ----- | ---- | -------- | -------- | ------- | ------- |
| Phần 1–4, 3 vòng lên xuống (5 s mỗi chiều) | 1×  | Tắt scene | 2222  | 74,0 | 13,5     | 13,6     | 7       | 4       |
| Phần 1–4, 3 vòng lên xuống (5 s mỗi chiều) | 1×  | Bật scene | 2250  | 75,0 | 13,5     | 13,6     | 0       | 0       |
| Cả trang, 2 vòng (6 s mỗi chiều)           | 1×  | Bật scene | 1800  | 75,0 | 13,5     | 13,6     | 0       | 0       |
| Phần 1–4, 3 vòng lên xuống                 | 4×  | Tắt scene | 2225  | 74,1 | 13,4     | 13,5     | 8       | 4       |
| Phần 1–4, 3 vòng lên xuống                 | 4×  | Bật scene | 2252  | 75,0 | 13,4     | 13,5     | 0       | 0       |
| Cả trang, 2 vòng                           | 4×  | Bật scene | 1798  | 74,9 | 13,4     | 13,5     | 2       | 0       |

Ngưỡng: p95 ≤ 1,5 lần chu kỳ vsync (20 ms ở 75 Hz), 0 frame > 50 ms, FPS không thấp hơn tắt scene quá 10 %. **Đạt** ở cả 1× và 4×. Mấy frame > 50 ms khi tắt scene là lúc ảnh section và `Reveal` tải lần đầu.

## Dừng vẽ

Đếm lệnh vẽ WebGL trong một khoảng thời gian (màn hình 75 Hz, mỗi frame một lệnh vẽ).

| Tình huống                                     | Lệnh vẽ | Ghi chú                                  |
| ---------------------------------------------- | ------- | ---------------------------------------- |
| Đứng ở đầu trang 1 s                           | 76      | Đang vẽ                                  |
| Đứng ở mép trên phần Hàng có sẵn 2 s           | 0       | Layer `visibility: hidden`, `opacity: 0` |
| Cách mép đó 1 px, 1 s                          | 75      | Còn vẽ (layer đang mờ dần)               |
| Cuộn về đầu trang, 1 s                         | 75      | Vẽ lại                                   |
| Tab ẩn (`visibilitychange` sang `hidden`), 2 s | 0       | Scene tự chuyển `frameloop="never"`      |
| Tab hiện lại, 1 s                              | 75      | Vẽ lại                                   |

## Mở và rời trang chủ 5 lần

Mỗi vòng: bấm "Tất cả sản phẩm" (chuyển trang phía client), đợi, bấm Back, đợi scene bật lại, gọi GC rồi đọc số.

| Vòng | CPU 1×: context đang dùng / đã tạo | Buffer, texture, program còn sống trong context đang dùng | JS heap sau GC (MB) | CPU 4×: JS heap sau GC (MB) |
| ---- | ---------------------------------- | --------------------------------------------------------- | ------------------- | --------------------------- |
| 1    | 1 / 2                              | 4, 5, 1                                                   | 14,8                | 15,5                        |
| 2    | 1 / 3                              | 4, 5, 1                                                   | 15,4                | 15,9                        |
| 3    | 1 / 4                              | 4, 5, 1                                                   | 15,7                | 16,2                        |
| 4    | 1 / 5                              | 4, 5, 1                                                   | 15,9                | 16,5                        |
| 5    | 1 / 6                              | 4, 5, 1                                                   | 16,1                | 16,7                        |

- Ở trang sản phẩm không còn context WebGL nào hoạt động: context cũ bị bỏ khi scene unmount.
- Tài nguyên GPU trong context đang dùng không tăng giữa các vòng. Mỗi lần quay lại là một renderer mới, nên `renderer.info.memory` của renderer cũ không còn để so; số đếm trên WebGL thay cho nó.
- JS heap tăng 1,3 MB (1×) và 1,2 MB (4×) qua 5 vòng, trong ngưỡng ≤ 2 MB. Phần tăng chậm dần nhưng chưa bằng phẳng hẳn; ghi lại để theo dõi.

## Kích thước tải thêm

Năm chunk chỉ tải khi bật scene, tổng 254 KB sau gzip (101,5 + 87,9 + 51,8 + 7,0 + 5,9 KB), trong ngưỡng ≤ 300 KB. Chunk chỉ tải từ idle callback, sau LCP.

## Token (đo thật)

Chưa đo: phiên này không chạy `pnpm tokens`.
