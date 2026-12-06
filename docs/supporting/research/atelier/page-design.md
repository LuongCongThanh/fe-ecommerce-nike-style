# Định hướng thiết kế các trang atelier

> **Tài liệu bổ trợ**: chỉ tham khảo, không phải luật.

- Ngày khảo sát: 2026-12-05
- Trạng thái: Đang mở. Bố cục đề xuất, chưa phải đặc tả triển khai
- Quyết định ở: [Tổng quan Storefront](../../../canonical/business/overview.md#trải-nghiệm-và-phạm-vi), [Trang chủ atelier](../../../canonical/business/atelier-home.md), [Trình thiết kế 3D](../../../canonical/business/product-3d-viewer.md), [May đo](../../../canonical/business/tailoring.md), [ADR 0006](../../../canonical/adr/0006-home-scroll-driven-3d-page.md), [DESIGN.md](../../../../DESIGN.md)

Ba tham chiếu sản phẩm chính người dùng chọn là Hockerty, iTailor và 3D Suit Designer ([khảo sát website](website-survey.md)); demo kỹ thuật chỉ là nguồn phụ.

## Cách duyệt bản thiết kế

Phạm vi thiết kế đã chốt ở [Tổng quan Storefront](../../../canonical/business/overview.md#trải-nghiệm-và-phạm-vi). Duyệt bố cục desktop/mobile bằng ảnh và bảng màu minh họa trước. Bản thiết kế không có chức năng xoay thật, không được thể hiện gửi tư vấn hay xác nhận lịch như đã tích hợp; tách khỏi prototype kỹ thuật.

## Hướng bố cục

Sản phẩm và tay nghề dẫn dắt giao diện: ảnh mặc cả bộ, cận vải và chi tiết may; dùng thông tin cửa hàng xác nhận. Màu/font/token theo DESIGN.md, không định nghĩa lại ở đây. Gợi ý theo hoàn cảnh như công sở, cưới, sự kiện chỉ là ứng viên biên tập, không thay ba Phong cách đã chốt hoặc tự tạo bộ lọc thiếu dữ liệu.

## Bố cục đề xuất cho các trang hiện có

| Nhóm trang                                | Bố cục và hành động chính                                                                 | Vai trò 3D                                                                              |
| ----------------------------------------- | ----------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| Trang chủ `/home`                         | Giữ sáu phần đã chốt: mở màn, vải/màu, phong cách, quy trình, hàng có sẵn, liên hệ        | Scene theo cuộn trên desktop đủ điều kiện; ảnh/DOM dự phòng                             |
| Danh sách `/products`, danh mục, tìm kiếm | Ảnh sản phẩm rõ, lọc/sắp xếp, tên và giá; nhãn phân biệt loại sản phẩm khi dữ liệu hỗ trợ | Scene vải sau phần đầu trang (ADR 0008); lưới giữ ảnh tĩnh, không canvas                |
| Chi tiết `/products/[slug]`               | Gallery lớn; cột lựa chọn cạnh bên trên desktop; thông tin và CTA rõ                      | Trình thiết kế 3D tự hiện trên desktop đủ mạnh; mobile ảnh + nút Xem 3D; có quay về ảnh |
| Giỏ hàng, yêu thích                       | Dòng sản phẩm gọn, lựa chọn đã chọn, trạng thái còn hàng, thao tác sửa/xóa rõ             | DOM và ảnh                                                                              |
| Checkout và hoàn tất                      | Biểu mẫu, phương thức được hỗ trợ, tóm tắt đơn; thông báo lỗi/thành công rõ               | DOM và ảnh                                                                              |
| Đăng nhập, đăng ký, khôi phục mật khẩu    | Form tập trung, nhãn và phản hồi rõ, giữ nhận diện atelier                                | DOM                                                                                     |
| Danh sách/chi tiết đơn                    | Tóm tắt đơn, trạng thái và các hành động hệ thống thực sự hỗ trợ                          | DOM và ảnh                                                                              |
| Hồ sơ, địa chỉ                            | Bố cục thông tin và form nhất quán; dễ đọc/sửa trên mobile                                | DOM                                                                                     |

### Hai biến thể trang chi tiết

Dùng chung khung gallery và thông tin sản phẩm. May đo kết thúc bằng yêu cầu tư vấn kèm lựa chọn; Hàng có sẵn cho chọn biến thể thực tế và thêm giỏ. Quy tắc nghiệp vụ do tài liệu May đo và commerce hiện có sở hữu; chưa quyết định biểu diễn loại sản phẩm trong API.

### Sơ đồ desktop của trang chi tiết (đề xuất bố cục)

```text
Tên mẫu Bộ vest                                  Giá từ …
┌─────────────────────────────┬───────────────────────────┐
│ Ảnh / Người mẫu mặc Bộ vest │ Vải & màu                 │
│                             │ [mẫu vải] [mẫu vải]       │
│ [Xem 3D] / [Quay về ảnh]    │ Kiểu vest: Cổ điển / …    │
│                             │ Phom: Ôm / Vừa / Rộng     │
│                             │ Kiểu ve: ảnh minh họa     │
│                             │ Tóm tắt lựa chọn          │
│                             │ [Yêu cầu tư vấn may đo]   │
└─────────────────────────────┴───────────────────────────┘
Thông tin vải · Chi tiết tay nghề · Quy trình đo/thử · Chỉnh sau giao
```

## Trạng thái cần thể hiện trong bản thiết kế

- Desktop/mobile, sáng/tối, tiếng Việt/Anh và nội dung dài.
- Đang tải, không có dữ liệu, lỗi, sản phẩm không khả dụng; không bịa giá, tồn kho, đánh giá hay thông tin cửa hàng.
- Trình thiết kế 3D: ảnh trước, đang tải, lỗi/thử lại, quay về ảnh, không hỗ trợ WebGL; bàn phím và giảm chuyển động.
- Form: chưa điền, lỗi trường, đang gửi, gửi lỗi, thành công sau phản hồi thật. Khi chỉ là bản bố cục, ghi rõ trạng thái minh họa.

Đầu ra tiếp theo: wireframe từng nhóm trang kèm các trạng thái trên. Phần việc còn lại về model và prototype nằm trong brief 3D; không tự đổi trạng thái Ticket hoặc bắt đầu triển khai từ tài liệu này.

## Câu hỏi còn mở và chưa xác minh

UX mobile và nút góc nhìn, đề xuất cửa hàng chưa chốt:

- Gallery ảnh ở trên; bốn nhóm **Vải & màu / Kiểu vest / Phom / Kiểu ve** mở/đóng bên dưới. Header hiện lựa chọn hiện tại, có thể sửa bất kỳ nhóm nào thay vì buộc đi tuần tự.
- Vải dùng thẻ mẫu với ảnh cận, tên/mã khi có dữ liệu thật. Phom và Kiểu ve dùng hình minh họa và nói rõ model chưa đổi hình theo lựa chọn.
- Có tóm tắt lựa chọn trước CTA tư vấn; cân nhắc CTA bám đáy, chừa khoảng cuộn và vùng bàn phím.
- Trình thiết kế 3D desktop có thêm nút **Trước / Cạnh / Sau / Đặt lại** bên cạnh kéo xoay.
