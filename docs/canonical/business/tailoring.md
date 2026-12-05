# May đo

> **Tài liệu chính thống**: phải tuân theo khi viết code và xây tính năng.

Quyết định nghiệp vụ May đo, chốt với người dùng ngày 2026-12-04. Nguồn, thực hành ngành và lý do ở [nghiên cứu nghiệp vụ may](../../supporting/research/atelier/tailoring-domain.md). Cách thể hiện trên Trình thiết kế 3D ở [Trình thiết kế 3D](product-3d-viewer.md). Thuật ngữ theo [GLOSSARY](../../../GLOSSARY.md).

## Phạm vi

| Chủ đề      | Quyết định                                                                            |
| ----------- | ------------------------------------------------------------------------------------- |
| Phương thức | Cắt rập riêng cho từng người mua, có các Lần thử (xem **May đo** trong GLOSSARY)      |
| Đối tượng   | Cả nam và nữ. Bộ vest nữ bản đầu là áo vest + quần âu; chân váy để đợt sau            |
| Món may     | Bộ vest hai món là mặc định, gile là món thêm; nhận may lẻ áo vest, quần âu hoặc gile |
| Hàng có sẵn | Sửa cơ bản (gấu quần, dài tay) miễn phí tại cửa hàng; không tính là May đo            |

## Đo, thử và giao

| Chủ đề          | Quyết định                                                                                                                                                                                   |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Đo              | Chỉ thợ của cửa hàng đo; không dùng số đo người mua tự đo. Ghi bằng cm, làm tròn 0,5 cm                                                                                                      |
| Danh sách số đo | Theo cách thợ của cửa hàng, tên tiếng Việt; ISO 8559-1 chỉ tham khảo. [Phiếu đo nháp](../../supporting/research/atelier/tailoring-domain.md#phiếu-đo-nháp-chờ-thợ-xác-nhận) chờ thợ xác nhận |
| Dáng người      | Thợ chọn nhãn có sẵn, kèm một ô ghi chú tự do                                                                                                                                                |
| Phom            | Ba kiểu Ôm, Vừa, Rộng. Người mua chỉ chọn kiểu; thợ cắt quyết định độ cử động, web không hiện                                                                                                |
| Lần thử         | Cố định hai lần: thử nháp (áo khâu lược) và thử hoàn thiện; thợ được thêm lần thử khi cần                                                                                                    |
| Sau giao        | Chỉnh miễn phí trong 30 ngày sau giao. Thời gian may do cửa hàng báo khi tư vấn; web không hứa số ngày                                                                                       |
| Tiến độ         | Bản demo không hiện Lần thử; khi có database, trang đơn hiện các bước đo, thử, hoàn thiện                                                                                                    |

## Tuỳ chọn, giá và thanh toán

| Chủ đề              | Quyết định                                                                                                                                                                                                                               |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Tuỳ chọn trên web   | Bốn nhóm: Vải & màu, Kiểu vest, Phom, Kiểu ve (Kiểu ve không áp dụng cho Kiểu vest không có ve, như cổ trụ). Kiểu vest: xem bảng [Kiểu vest](#kiểu-vest) Số nút, hàng khuy, xẻ lưng, túi, lót, canvas, ly quần, gấu quần chốt khi tư vấn |
| Kết hợp tuỳ chọn    | Bản đầu không có luật chặn trên web; thợ loại kết hợp không may được khi tư vấn                                                                                                                                                          |
| Giá                 | Web hiện "Giá từ …" cho mỗi mẫu; không hiện phụ phí từng tuỳ chọn; giá chính xác báo khi tư vấn                                                                                                                                          |
| Đặt cọc, thanh toán | 50% tại cửa hàng sau buổi đo, khi đã chốt vải và kiểu dáng; thanh toán May đo tại cửa hàng, web không nhận tiền trong bản đầu                                                                                                            |

## Kiểu vest

Chốt 2026-12-05 từ [khảo sát kiểu vest](../../supporting/research/atelier/suit-styles.md). Người mua là người Việt Nam, nên danh sách ưu tiên kiểu được may phổ biến ở Việt Nam. Thợ của cửa hàng xác nhận may được từng kiểu trước khi gửi brief dựng model; kiểu chưa xác nhận không hiện trên web.

| Kiểu vest          | Đặc điểm                                               |
| ------------------ | ------------------------------------------------------ |
| Cổ điển (mặc định) | Một hàng 2 khuy, ve chữ K, vai có form vừa, hai xẻ sau |
| Vest Ý             | Vai mềm tự nhiên, eo chiết rõ, ve rộng hơn             |
| Hai hàng khuy      | 6 khuy, ve nhọn                                        |
| Cổ trụ             | Cổ đứng, không ve, một hàng khuy; không chọn Kiểu ve   |
| Vest dài           | Thân dài tới giữa đùi, vẫn có ve, mặc với quần âu      |

- "Hiện đại" hay "vest Hàn Quốc" không phải Kiểu vest: đó là Phom Ôm với ve hẹp.
- Áo dài tới gối (áo dài cách tân, sherwani) là sản phẩm khác, để sau.

## Vải

| Chủ đề          | Quyết định                                                                                                                                                  |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Nguồn vải       | Có vải tại tiệm và vải đặt từ nhà cung cấp; web gắn nhãn "Có tại tiệm" hoặc "Đặt từ nhà cung cấp"; không hiện số mét còn lại; số ngày chờ báo khi tư vấn    |
| Thông tin vải   | Thành phần, cấp Super (len), trọng lượng g/m, hoa văn, mùa, nhãn nguồn vải. Lọc theo mùa, hoa văn, màu                                                      |
| Trọng lượng vải | Ghi theo g/m; đối chiếu với nhà cung cấp vải của cửa hàng                                                                                                   |
| Lượng vải       | Không hiện trên web; thợ cắt định mức, gồm phần thêm cho vải sọc, ô                                                                                         |
| Hết vải         | Cửa hàng gọi đề xuất vải thay thế, người mua quyết định; web không tự đổi                                                                                   |
| Bảo quản        | Hướng dẫn chung theo thành phần vải, hiện trên trang vải                                                                                                    |
| Màu minh họa    | Khi chưa có dữ liệu vải thật, được dùng Màu minh họa theo [Trình thiết kế 3D](product-3d-viewer.md#vải-và-màu-minh-họa); không trình bày như vải có thể đặt |

## Số đo và dữ liệu cá nhân

| Chủ đề        | Quyết định                                                                                                                                                                                                      |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Lưu số đo     | Bản demo: số đo chỉ ở cửa hàng, hệ thống không lưu. Giai đoạn sau lưu trong database: mỗi lần đo là một bản mới, giữ lịch sử; người mua xem được số đo của mình, chỉ thợ được sửa; phải có đồng ý trước khi lưu |
| Trước khi lưu | Chủ cửa hàng là người phụ trách dữ liệu; xin ý kiến luật sư về việc số đo có là dữ liệu nhạy cảm theo Luật 91/2025 không. Không chụp ảnh hay quét 3D cơ thể                                                     |
| Giữ số đo     | Giữ đến khi người mua yêu cầu xóa; tự xóa nếu 3 năm không đặt may. Thời hạn xử lý yêu cầu xóa theo ý kiến luật sư                                                                                               |

## Yêu cầu tư vấn May đo

- CTA "Yêu cầu tư vấn may đo" nhận Tên, Số điện thoại, Ghi chú, kèm mẫu và lựa chọn. Cửa hàng gọi lại thống nhất lịch; web không cho chọn ngày giờ.
- Form có ô đồng ý riêng về việc dùng số điện thoại để liên hệ; thời hạn lưu do Backend quyết định.
- Danh sách tuỳ chọn lấy từ CMS/Backend theo [API Contract flow](../../agents/workspace.md). Gửi Màu minh họa trong form cần chốt riêng luồng và API.
- Triển khai trên trang chủ: [ticket 70](../../supporting/plan/tasks/todo/70-tailoring-consultation-form/spec.md).

## Chờ cửa hàng

1. Thợ xác nhận phiếu đo nháp, gồm số đo bổ sung cho nữ.
2. Thợ chốt danh sách nhãn dáng người.
3. Cửa hàng cho biết nhà cung cấp vải và thông số nhà máy có thể đưa vào dữ liệu.
4. Luật sư cho ý kiến số đo có là dữ liệu nhạy cảm theo Luật 91/2025 không, kèm mẫu thông báo và đồng ý.
