# Trình xem 3D trên trang chi tiết

> **Tài liệu chính thống**: phải tuân theo khi viết code và xây tính năng.

Quyết định sản phẩm cho Trình xem 3D, chốt với người dùng ngày 2026-12-03, 2026-12-04 và 2026-12-05. Lý do, ước lượng chi phí và câu hỏi còn mở ở [brief Trình xem 3D](../../supporting/research/3d/viewer-brief.md); bằng chứng source ở [tham chiếu 3D](../../supporting/research/3d/references.md). Scene vải theo scroll của trang chủ là surface khác, theo [ADR 0006](../adr/0006-home-scroll-driven-3d-page.md) và [Trang chủ atelier](atelier-home.md). Thuật ngữ theo [GLOSSARY](../../../GLOSSARY.md).

## Phạm vi

- Chỉ hiện Trình xem 3D khi có model đúng mẫu; sản phẩm khác dùng ảnh.
- Ưu tiên desktop. Mobile mặc định xem ảnh; Trình xem 3D trên mobile chưa xác nhận.
- Danh mục, giỏ hàng, checkout giữ tương tác DOM theo [DESIGN.md](../../../DESIGN.md).
- Code đặt trong `products/_lib/components/detail/`.

## Hiển thị

- Người mẫu 3D nam dựng sẵn, giống nhau cho mọi người mua, đứng yên tự nhiên; mặc áo vest + quần âu, gile khi chọn; sơ mi trắng và giày đen cố định. Người mẫu nữ và cà vạt để sau. Không mô phỏng cơ thể, độ vừa, hay tự phối mọi sản phẩm.
- Bản đầu chỉ đổi vải và màu trên cùng hình dáng. Phom và Kiểu ve hiện bằng ảnh. Nhóm tuỳ chọn theo [May đo](tailoring.md#tuỳ-chọn-giá-và-thanh-toán).
- Trình xem 3D thay ảnh ngay trong gallery, không mở modal. Có nút "Quay về ảnh".
- Bảng lựa chọn, size và CTA nằm ngoài canvas, trong DOM, cạnh gallery trên desktop. Trình xem 3D lỗi không chặn việc mua.

## Thời điểm tải

- Ảnh hiện trước; bấm "Xem 3D" mới tải model và texture.
- Tải trước **code** Trình xem 3D, không tải model, khi trình duyệt rảnh hoặc khi hover/focus vào nút.
- Lần mở đầu có trạng thái chờ; lỗi có thử lại và quay về ảnh.

## Tiêu chí kỹ thuật

Áp dụng cho cả prototype và bản triển khai. Con số cụ thể chốt khi lập plan, sau khi đo trên model thật.

- **Dung lượng:** đặt ngân sách dung lượng cho mỗi model; nén hình học bằng Draco hoặc Meshopt, texture bằng KTX2. Đo trên mạng chậm trước khi chốt ngân sách.
- **Chuyển từ ảnh sang 3D:** ảnh tĩnh chụp cùng góc và khung với khung hình đầu của model.
- **Trạng thái:** đang tải (kèm tiến độ nếu đo được), lỗi kèm thử lại, quay về ảnh. Máy không hỗ trợ WebGL giữ ảnh và không hiện nút "Xem 3D".
- **Truy cập:** nút "Xem 3D" dùng được bằng bàn phím; xoay bằng phím mũi tên; tôn trọng `prefers-reduced-motion` (không tự xoay).
- **Màu vải:** ánh sáng trung tính và tone mapping cố định; mỗi model có ảnh tham chiếu thật để so màu. Sai màu vải là lỗi sản phẩm.
- **Tài nguyên GPU:** giải phóng geometry, texture và renderer khi đóng Trình xem 3D hoặc rời trang.

## Vải và Màu minh họa

- Dùng một nhóm nhỏ vải cửa hàng thực sự cung cấp, mỗi mẫu có mã, ảnh và trạng thái nguồn hàng.
- Khi chưa có dữ liệu, dùng Màu minh họa: navy `#243247`, xám than `#36383C`, xám vừa `#777A80`, be `#C4AF91`, nâu `#665044`, olive `#62684D`. Đây không phải mã vải hay token thiết kế; thay được dễ dàng.
- Ghi rõ "Màu minh họa — chưa đối chiếu mẫu vải thật".

## Prototype kỹ thuật

Phạm vi và tiêu chí nghiệm thu của prototype ở [ticket 73](../../supporting/plan/tasks/done/73-pdp-3d-viewer-prototype/spec.md). Prototype dùng model mẫu, chỉ kiểm chứng cơ chế; không chứng minh hình dáng, vải hay hiệu năng của Bộ vest thật.

## Model Người mẫu 3D

Chốt 2026-12-05: ưu tiên thuê người dựng theo mẫu vest thật. Người dựng, ngân sách và giao dịch chưa chốt. Model mẫu có quyền sử dụng chỉ dùng thử kỹ thuật.
