# Brief Trình xem 3D

> **Tài liệu bổ trợ**: chỉ tham khảo, không phải luật.

- Ngày khảo sát: 2026-12-03, cập nhật 2026-12-05
- Trạng thái: Đang mở
- Quyết định ở: [Trình xem 3D](../../../canonical/business/product-3d-viewer.md), [May đo](../../../canonical/business/tailoring.md), [Trang chủ atelier](../../../canonical/business/atelier-home.md)

File này giữ lý do sau các quyết định Trình xem 3D, ước lượng chi phí dựng model và câu hỏi còn mở. Thứ tự làm ở [kế hoạch atelier](../../plan/atelier-home-3d.md).

## Bối cảnh

Brief ban đầu (2026-12-03) ưu tiên Bộ vest May đo, đồng thời bán Hàng có sẵn. Hàng có sẵn chỉ bán lựa chọn thực tế; yêu cầu kiểu hoặc vải khác chuyển sang tư vấn May đo, cách tiếp nhận chi tiết còn mở.

Trình xem 3D là surface riêng của trang chi tiết sản phẩm. Trang chủ có scene vải theo scroll theo ADR 0006; cách tải của Trình xem 3D không áp cho scene đó.

## Hiện trạng source khi khảo sát

Snapshot 2026-12-03/04, chưa chạy hoặc benchmark: [package.json](../../../../package.json) đã có Three.js, R3F, drei, Framer Motion; [ProductViewer3D](../../../../src/app/%5Blocale%5D/%28shop%29/products/_lib/components/detail/ProductViewer3D.tsx) là RoundedBox đổi màu, chưa tải model sản phẩm. Khi triển khai phải kiểm tra lại code.

## Tuỳ chọn may và chi phí dựng model

| Nhóm       | Cách thể hiện trên 3D                     | Chi phí dựng model                         |
| ---------- | ----------------------------------------- | ------------------------------------------ |
| Vải & màu  | Đổi chất liệu/texture trên cùng một mesh  | Thấp: thêm một bộ texture cho mỗi loại vải |
| Phom       | Mesh riêng hoặc morph target cho mỗi phom | Cao: dựng lại hình dáng cho mỗi phom       |
| Kiểu ve áo | Mesh riêng cho phần ve                    | Trung bình: tăng theo số kiểu ve           |

Chi phí tương đối là nhận định khi lập brief, chưa phải báo giá. Với Người mẫu 3D, mỗi tổ hợp phom × kiểu ve là một bản dựng áo vest riêng (3 phom × 2 kiểu ve = 6 bản). Đây là lý do bản đầu chỉ đổi vải và màu; Phom và Kiểu ve hiện bằng ảnh. Ve chữ K và ve nhọn chỉ là ví dụ minh họa, cần xác nhận khả năng may.

## Vì sao prototype trước

Prototype kỹ thuật riêng (phạm vi ở [canonical](../../../canonical/business/product-3d-viewer.md#prototype-kỹ-thuật)) tách rủi ro cơ chế khỏi rủi ro asset: cơ chế tải, đổi vật liệu và dọn GPU kiểm được bằng model mẫu có quyền sử dụng, trong khi model vest thật còn chờ thuê dựng. Kết quả bằng model mẫu không chứng minh hình dáng, vải hoặc hiệu năng của vest thật; kiểm chứng sản phẩm cần model đúng mẫu và đối chiếu với ảnh hoặc mẫu thật trước khi bán.

Màu minh họa phục vụ thiết kế và thử đổi màu; không thay thế việc thử đổi texture.

## Câu hỏi còn mở và chưa xác minh

- Texture thứ hai có quyền sử dụng để thử đổi texture thật; hai variant của SheenChair chưa đủ. Ứng viên ở [tham chiếu texture](references.md#8-texture-vải-uv-và-brief-asset).
- Máy, cấu hình mạng và số vòng lặp cho baseline; ngưỡng hiệu năng sau báo cáo đầu tiên.
- Người dựng model, ngân sách và dữ liệu vải thực tế. Không chặn bản thiết kế bằng ảnh và Màu minh họa.
- Chi tiết đổi vải trên vest thật cần kiểm khi có model. AR nằm ngoài prototype đầu; nhu cầu các bản sau chưa chốt.
- UX mobile và nút góc nhìn: ở [thiết kế trang](../atelier/page-design.md#câu-hỏi-còn-mở-và-chưa-xác-minh).
