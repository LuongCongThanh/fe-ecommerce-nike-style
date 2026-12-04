# Định hướng thiết kế các trang atelier

> **Tài liệu bổ trợ**: chỉ tham khảo, không phải luật.

- Ngày cập nhật: 2026-12-05
- Trạng thái: Đang mở. Bố cục đề xuất, chưa phải đặc tả triển khai
- Quyết định ở: [Trang chủ atelier](../../../canonical/business/atelier-home.md), [Trình xem 3D](../../../canonical/business/product-3d-viewer.md), [May đo](../../../canonical/business/tailoring.md), [ADR 0006](../../../canonical/adr/0006-home-scroll-driven-3d-page.md), [DESIGN.md](../../../../DESIGN.md)

Ba tham chiếu sản phẩm chính người dùng chọn là Hockerty, iTailor và 3D Suit Designer ([khảo sát website](website-survey.md)); demo kỹ thuật chỉ là nguồn phụ.

## Phạm vi thiết kế (người dùng chọn 2026-12-05)

Ngày 2026-12-05, người dùng đồng ý thiết kế các trang hiện có trước, với hai biến thể chi tiết May đo/Hàng có sẵn; thư viện Vải và trang Phong cách riêng để sau (câu trả lời người dùng gọi là Q9). Không thêm route hoặc khả năng API từ sơ đồ này.

Duyệt bố cục desktop/mobile bằng ảnh và bảng màu minh họa trước. Bản thiết kế không có chức năng xoay thật, không được thể hiện gửi tư vấn hay xác nhận lịch như đã tích hợp; tách khỏi prototype kỹ thuật.

## Hướng bố cục

Sản phẩm và tay nghề dẫn dắt giao diện: ảnh mặc cả bộ, cận vải và chi tiết may; dùng thông tin cửa hàng xác nhận. Màu/font/token theo DESIGN.md, không định nghĩa lại ở đây. Gợi ý theo hoàn cảnh như công sở, cưới, sự kiện chỉ là ứng viên biên tập, không thay ba Phong cách đã chốt hoặc tự tạo bộ lọc thiếu dữ liệu.

## Bản đồ thiết kế đề xuất cho các trang hiện có

| Nhóm trang                                | Bố cục và hành động chính                                                                 | Vai trò 3D                                                             |
| ----------------------------------------- | ----------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| Trang chủ `/home`                         | Giữ sáu phần đã chốt: mở màn, vải/màu, phong cách, quy trình, hàng có sẵn, liên hệ        | Scene theo cuộn trên desktop đủ điều kiện; ảnh/DOM dự phòng            |
| Danh sách `/products`, danh mục, tìm kiếm | Ảnh sản phẩm rõ, lọc/sắp xếp, tên và giá; nhãn phân biệt loại sản phẩm khi dữ liệu hỗ trợ | Ảnh tĩnh; không thêm canvas vào lưới                                   |
| Chi tiết `/products/[slug]`               | Gallery lớn; cột lựa chọn cạnh bên trên desktop; thông tin và CTA rõ                      | Trình xem 3D thay ảnh sau khi bấm; có quay về ảnh; mobile mặc định ảnh |
| Giỏ hàng, yêu thích                       | Dòng sản phẩm gọn, lựa chọn đã chọn, trạng thái còn hàng, thao tác sửa/xóa rõ             | DOM và ảnh                                                             |
| Checkout và hoàn tất                      | Biểu mẫu, phương thức được hỗ trợ, tóm tắt đơn; thông báo lỗi/thành công rõ               | DOM và ảnh                                                             |
| Đăng nhập, đăng ký, khôi phục mật khẩu    | Form tập trung, nhãn và phản hồi rõ, giữ nhận diện atelier                                | DOM                                                                    |
| Danh sách/chi tiết đơn                    | Tóm tắt đơn, trạng thái và các hành động hệ thống thực sự hỗ trợ                          | DOM và ảnh                                                             |
| Hồ sơ, địa chỉ                            | Bố cục thông tin và form nhất quán; dễ đọc/sửa trên mobile                                | DOM                                                                    |

### Hai biến thể trang chi tiết

Dùng chung khung gallery và thông tin sản phẩm. May đo kết thúc bằng yêu cầu tư vấn kèm lựa chọn; Hàng có sẵn cho chọn biến thể thực tế và thêm giỏ. Quy tắc nghiệp vụ do tài liệu May đo và commerce hiện có sở hữu; chưa quyết định biểu diễn loại sản phẩm trong API.

### Sơ đồ desktop của trang chi tiết (đề xuất bố cục)

```text
Tên mẫu Bộ vest                                  Giá từ …
┌─────────────────────────────┬───────────────────────────┐
│ Ảnh / Người mẫu mặc Bộ vest  │ Vải & màu                 │
│                             │ [mẫu vải] [mẫu vải]       │
│ [Xem 3D] / [Quay về ảnh]    │ Phom: Ôm / Vừa / Rộng    │
│                             │ Kiểu ve: ảnh minh họa     │
│                             │ Tóm tắt lựa chọn          │
│                             │ [Yêu cầu tư vấn may đo]   │
└─────────────────────────────┴───────────────────────────┘
Thông tin vải · Chi tiết tay nghề · Quy trình đo/thử · Chỉnh sau giao
```

## Trạng thái cần thể hiện trong bản thiết kế

- Desktop/mobile, sáng/tối, tiếng Việt/Anh và nội dung dài.
- Đang tải, không có dữ liệu, lỗi, sản phẩm không khả dụng; không bịa giá, tồn kho, đánh giá hay thông tin cửa hàng.
- Trình xem 3D: ảnh trước, đang tải, lỗi/thử lại, quay về ảnh, không hỗ trợ WebGL; bàn phím và giảm chuyển động.
- Form: chưa điền, lỗi trường, đang gửi, gửi lỗi, thành công sau phản hồi thật. Khi chỉ là bản bố cục, ghi rõ trạng thái minh họa.

## UX mobile và câu hỏi còn mở

Đề xuất, chưa được người dùng chốt (Q10/Q11):

- Gallery ảnh ở trên; ba nhóm **Vải & màu / Phom / Kiểu ve** mở/đóng bên dưới. Header hiện lựa chọn hiện tại, có thể sửa bất kỳ nhóm nào thay vì buộc đi tuần tự.
- Vải dùng thẻ mẫu với ảnh cận, tên/mã khi có dữ liệu thật. Phom/ve dùng hình minh họa và nói rõ model chưa đổi hình theo lựa chọn.
- Có tóm tắt lựa chọn trước CTA tư vấn; cân nhắc CTA bám đáy, chừa khoảng cuộn và vùng bàn phím.
- Trình xem 3D desktop có thêm nút **Trước / Cạnh / Sau / Đặt lại** bên cạnh kéo xoay.

Đầu ra tiếp theo: wireframe từng nhóm trang kèm các trạng thái trên. Phần việc còn lại về model và prototype nằm trong brief 3D; không tự đổi trạng thái Ticket hoặc bắt đầu triển khai từ tài liệu này.
