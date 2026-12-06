# Brief Trình thiết kế 3D

> **Tài liệu bổ trợ**: chỉ tham khảo, không phải luật.

- Ngày khảo sát: 2026-12-03, cập nhật 2026-12-05
- Trạng thái: Đang mở
- Quyết định ở: [Trình thiết kế 3D](../../../canonical/business/product-3d-viewer.md), [May đo](../../../canonical/business/tailoring.md), [Trang chủ atelier](../../../canonical/business/atelier-home.md)

File này giữ lý do sau các quyết định Trình thiết kế 3D và ước lượng chi phí dựng model. Thứ tự làm ở [kế hoạch atelier](../../plan/initiatives/atelier-home-3d/map.md).

## Bối cảnh

Brief ban đầu (2026-12-03) ưu tiên Bộ vest May đo, đồng thời bán Hàng có sẵn. Hàng có sẵn chỉ bán lựa chọn thực tế; yêu cầu kiểu hoặc vải khác chuyển sang [Yêu cầu tư vấn May đo](../../../canonical/business/tailoring.md#yêu-cầu-tư-vấn-may-đo).

Trình thiết kế 3D là surface riêng của trang chi tiết sản phẩm. Trang chủ có scene vải theo scroll theo ADR 0006; cách tải của Trình thiết kế 3D không áp cho scene đó.

3D là trải nghiệm chính ([ADR 0008](../../../canonical/adr/0008-3d-is-the-main-storefront-experience.md)): người mua xem tổng thể Bộ vest trên Người mẫu 3D theo lựa chọn. Lựa chọn lên 3D theo ba đợt: đợt 1 Vải và màu cùng Kiểu vest, đợt 2 Kiểu ve, đợt 3 Phom ([Hiển thị](../../../canonical/business/product-3d-viewer.md#hiển-thị)). Desktop đủ mạnh tự hiện 3D, mobile giữ nút "Xem 3D"; file 3D có cache riêng trong service worker.

## Hiện trạng source khi khảo sát

Snapshot 2026-12-03/04, chưa chạy hoặc benchmark: [package.json](../../../../package.json) đã có Three.js, R3F, drei, Framer Motion; [ProductViewer3D](../../../../src/app/%5Blocale%5D/%28shop%29/products/_lib/components/detail/ProductViewer3D.tsx) là RoundedBox đổi màu, chưa tải model sản phẩm. Khi triển khai phải kiểm tra lại code.

## Tuỳ chọn may và chi phí dựng model

| Nhóm      | Cách thể hiện trên 3D                                   | Chi phí dựng model                         |
| --------- | ------------------------------------------------------- | ------------------------------------------ |
| Vải & màu | Đổi texture và màu trên material vải                    | Thấp: thêm một bộ texture cho mỗi loại vải |
| Kiểu vest | Một áo vest riêng cho mỗi Kiểu vest                     | Cao: dựng một áo vest cho mỗi kiểu         |
| Kiểu ve   | Mesh riêng cho phần ve                                  | Trung bình: tăng theo số kiểu ve           |
| Phom      | Áo vest, quần âu và gile riêng cho mỗi Kiểu vest × Phom | Cao nhất: nhân số bản dựng với số phom     |

Chi phí tương đối là nhận định khi lập brief, chưa phải báo giá. Mỗi tổ hợp Kiểu vest × Phom là một áo vest riêng: 5 Kiểu vest × 3 Phom là 15 bản. Vì vậy đợt 1 dựng mỗi Kiểu vest ở phom Vừa; Kiểu ve và Phom hiện bằng ảnh tới đợt của chúng. [Brief asset](vest-asset-brief.md) yêu cầu model tách mesh sẵn cho cả ba đợt.

## Vì sao prototype trước

Prototype kỹ thuật riêng (phạm vi ở [ticket 73](../../plan/tasks/done/73-pdp-3d-viewer-prototype/spec.md)) tách rủi ro cơ chế khỏi rủi ro asset: cơ chế tải, đổi vật liệu và dọn GPU kiểm được bằng model mẫu có quyền sử dụng, trong khi model vest thật còn chờ thuê dựng. Kết quả bằng model mẫu không chứng minh hình dáng, vải hoặc hiệu năng của vest thật; kiểm chứng sản phẩm cần model đúng mẫu và đối chiếu với ảnh hoặc mẫu thật trước khi bán.

Màu minh họa phục vụ thiết kế và thử đổi màu; không thay thế việc thử đổi texture.

## Câu hỏi còn mở và chưa xác minh

- Đổi texture thật chưa thử trên model. SheenCloth (CC0) đã đo dung lượng ở [metric ticket 74](../../plan/tasks/done/74-vest-asset-brief/metric.md), chưa áp lên model nào.
- Ngưỡng hiệu năng ở [report ticket 73](../../plan/tasks/done/73-pdp-3d-viewer-prototype/report.md#ngưỡng-đề-xuất-cho-bản-thật) đo trên một máy GPU tích hợp; máy yếu và GPU rời chưa đo.
- Người dựng, ngân sách và dữ liệu vải thực tế: ở [Phần chờ cửa hàng](vest-asset-brief.md#phần-chờ-cửa-hàng) của brief asset. Không chặn bản thiết kế bằng ảnh và Màu minh họa.
- Chi tiết đổi vải trên vest thật cần kiểm khi có model. AR nằm ngoài prototype đầu; nhu cầu các bản sau chưa chốt.
- UX mobile và nút góc nhìn: ở [thiết kế trang](../atelier/page-design.md#câu-hỏi-còn-mở-và-chưa-xác-minh).
