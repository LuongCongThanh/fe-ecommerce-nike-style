# Tổng quan Storefront

> **Tài liệu chính thống**: phải tuân theo khi viết code và xây tính năng.

Ứng dụng Next.js phục vụ khám phá và mua sắm thời trang, hỗ trợ tiếng Việt và tiếng Anh. Nội dung dưới đây được đối chiếu checkout ngày 27/11/2026; phần trang chủ đối chiếu lại ngày 06/12/2026.

## Tính năng hiện tại

| Phạm vi                            | Hiện trạng                                                                | Giới hạn                                                                             |
| ---------------------------------- | ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| Home, danh mục, sản phẩm, tìm kiếm | Catalog dùng API thật; các route chính và phần catalog của home đã có SSR | Nội dung atelier của trang chủ do frontend quản lý; chỉ phần Hàng có sẵn đọc catalog |
| Chi tiết sản phẩm                  | Đọc sản phẩm theo slug, lựa chọn màu/size và ảnh                          | Nút thêm giỏ còn disabled, hiển thị “Sắp mở bán”                                     |
| Auth, hồ sơ, địa chỉ               | Có UI và luồng chuyển tiếp qua MSW khi bật mock                           | Token trong memory; reload không khôi phục session mock                              |
| Giỏ hàng, wishlist                 | Có client state, persistence và mock handlers                             | Chưa xác nhận cart server/merge thật; wishlist ngoài MVP API                         |
| Checkout, đơn hàng                 | Có UI và fixture/MSW                                                      | Chưa xác nhận đặt đơn hoặc thanh toán thật                                           |
| i18n, PWA, 3D                      | `vi`/`en`, Serwist ở production, scene 3D trang chủ, khung 3D ở PDP       | Offline còn tiếng Việt; WebGL là enhancement, không bảo đảm giao dịch offline        |

Tắt mock không tự chuyển các flow chuyển tiếp sang API thật. Cách nối API nằm tại [API integration](../architecture/api-integration.md).

## Trải nghiệm và phạm vi

- Route nằm trong `src/app/[locale]`; code nghiệp vụ ở `_lib/` của route (ADR 0003). Không suy ra URL từ tên module.
- Trang chủ là trang atelier (ticket 67, 69, 72): mở màn, vải & màu, Phong cách, quy trình may đo, Hàng có sẵn, liên hệ và newsletter, theo [Trang chủ atelier](atelier-home.md#các-phần-của-trang-theo-thứ-tự-cuộn). Trang chủ mới (Kiểu vest, GSAP + Lenis) đã chốt nhưng chưa triển khai. Flash sale, bestseller, review cần dữ liệu thật trước khi bật.
- Thiết kế giao diện atelier (chốt 2026-12-05): thiết kế lại các trang hiện có trước; trang chi tiết có hai biến thể May đo và Hàng có sẵn. Thư viện Vải và trang Phong cách riêng để sau. Bản thiết kế không thêm route hay khả năng API. Bố cục đề xuất ở [định hướng thiết kế](../../supporting/research/atelier/page-design.md).
- 3D là trải nghiệm chính (chốt 2026-12-05, [ADR 0008](../adr/0008-3d-is-the-main-storefront-experience.md)): Trình thiết kế 3D ở trang chi tiết theo [Trình thiết kế 3D](product-3d-viewer.md); scene vải ở trang chủ, các trang nội dung và phần đầu trang danh sách. Giỏ hàng, checkout, auth, tài khoản, đơn hàng giữ DOM.
- Catalog dùng Product → Variant → SKU; size/màu/giá/ảnh theo mapper API. Không suy diễn tồn kho, rating hoặc giảm giá từ fixture.
- Storefront không sở hữu back-office, database hoặc API nghiệp vụ. Backend kiểm authorization, ownership, giá và tồn kho; frontend guard phục vụ UX.
- Mô hình tích hợp hiện tại là một Store/một Warehouse, không dùng `X-Store-Id` và không gọi CMS từ Storefront.

Xem [kiến trúc](../architecture/README.md) để sửa code và [plan](../../supporting/plan/README.md#thứ-tự-thực-hiện) để biết việc tiếp theo. Hiện trạng này không phải chứng nhận sẵn sàng vận hành production.
