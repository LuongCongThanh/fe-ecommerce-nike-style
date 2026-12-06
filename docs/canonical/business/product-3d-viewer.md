# Trình thiết kế 3D trên trang chi tiết

> **Tài liệu chính thống**: phải tuân theo khi viết code và xây tính năng.

Quyết định sản phẩm cho Trình thiết kế 3D, chốt với người dùng ngày 2026-12-03, 2026-12-04 và 2026-12-05. Từ 2026-12-05, 3D là trải nghiệm chính của Storefront theo [ADR 0008](../adr/0008-3d-is-the-main-storefront-experience.md); Trình thiết kế 3D thay cho Trình xem 3D trước đây. Lý do, ước lượng chi phí và câu hỏi còn mở ở [brief Trình thiết kế 3D](../../supporting/research/3d/viewer-brief.md); bằng chứng source ở [tham chiếu 3D](../../supporting/research/3d/references.md). Scene vải theo scroll của trang chủ và các trang nội dung là surface khác, theo [ADR 0006](../adr/0006-home-scroll-driven-3d-page.md), ADR 0008 và [Trang chủ atelier](atelier-home.md). Thuật ngữ theo [GLOSSARY](../../../GLOSSARY.md).

## Phạm vi

- Chỉ hiện Trình thiết kế 3D khi có model đúng mẫu; sản phẩm khác dùng ảnh.
- Desktop đủ mạnh thấy 3D ngay, không cần bấm. Mobile, máy yếu, mạng hạn chế và reduced motion xem ảnh trước, có nút "Xem 3D" (mục [Thời điểm tải](#thời-điểm-tải)).
- Danh mục, giỏ hàng, checkout, tài khoản và đơn hàng giữ tương tác DOM theo [DESIGN.md](../../../DESIGN.md).
- Code đặt trong `products/_lib/components/detail/`.

## Hiển thị

- Một Người mẫu 3D nam dựng sẵn, giống nhau cho mọi người mua, đứng yên tự nhiên; mặc áo vest + quần âu, gile khi chọn; sơ mi trắng và giày đen cố định. Người mẫu nữ và cà vạt để sau. Không mô phỏng cơ thể, độ vừa, hay tự phối mọi sản phẩm.
- Người mua chọn lựa chọn trong bảng DOM; Người mẫu 3D đổi theo để người mua xem tổng thể bộ vest trước khi yêu cầu tư vấn. Xoay và zoom trên canvas.
- Mặc định Người mẫu 3D mặc vest màu đen, Kiểu vest cổ điển. Chọn màu vải hoặc Kiểu vest thì Người mẫu 3D đổi ngay theo lựa chọn.
- Không tự xoay. Lần đầu 3D hiện, có gợi ý ngắn "Kéo để xoay"; gợi ý tắt sau lần kéo đầu tiên hoặc khi người mua đóng nó.
- Lựa chọn lên 3D theo đợt. Lựa chọn chưa lên 3D hiện bằng ảnh và ghi rõ model chưa đổi theo lựa chọn đó.

  | Đợt | Lựa chọn trên 3D      | Cách đổi                                                                                               |
  | --- | --------------------- | ------------------------------------------------------------------------------------------------------ |
  | 1   | Vải và màu, Kiểu vest | Vải: đổi texture/màu trên model, texture lấy từ dữ liệu vải. Kiểu vest: một model mỗi kiểu, ở phom Vừa |
  | 2   | Kiểu ve               | Đổi riêng mesh phần ve, chỉ ở Kiểu vest có ve                                                          |
  | 3   | Phom                  | Một model cho mỗi Kiểu vest × Phom                                                                     |

- Nếu báo giá dựng đủ các Kiểu vest quá cao, đợt 1 chỉ dựng kiểu cổ điển (mặc định); kiểu khác hiện bằng ảnh rồi lên 3D dần. Danh sách Kiểu vest theo [May đo](tailoring.md#tuỳ-chọn-giá-và-thanh-toán).

- Nhóm tuỳ chọn theo [May đo](tailoring.md#tuỳ-chọn-giá-và-thanh-toán).
- Trình thiết kế 3D nằm ngay trong gallery, không mở modal. Có nút "Quay về ảnh".
- Bảng lựa chọn, size và CTA nằm ngoài canvas, trong DOM, cạnh gallery trên desktop. Trình thiết kế 3D lỗi không chặn việc mua hay yêu cầu tư vấn.

## Thời điểm tải

| Máy                                                                                    | Hành vi                                                                                                     |
| -------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Desktop ≥ 1024 px, pointer chính xác, gate `useCanRender3D` sẵn sàng                   | Ảnh hiện trước và là LCP; model tự tải khi trình duyệt rảnh rồi thay ảnh, không cần bấm                     |
| Có WebGL2 nhưng là mobile/tablet, reduced motion, mạng tiết kiệm/2G hoặc phần cứng yếu | Giữ ảnh; nút "Xem 3D" tải model khi bấm. Tải trước **code** (không tải model) khi rảnh hoặc hover/focus nút |
| Không có WebGL2                                                                        | Chỉ ảnh, không có nút "Xem 3D"                                                                              |

- Tự tải không được làm chậm LCP hay chặn thao tác mua.
- Lần mở đầu có trạng thái chờ; lỗi có thử lại và quay về ảnh.

## Tiêu chí kỹ thuật

Áp dụng cho mọi bản triển khai. Con số cụ thể chốt khi lập plan, sau khi đo trên model thật; tới lúc đó dùng ngưỡng đề xuất trong [report ticket 73](../../supporting/plan/tasks/done/73-pdp-3d-viewer-prototype/report.md#ngưỡng-đề-xuất-cho-bản-thật).

- **Dung lượng:** đặt ngân sách dung lượng cho mỗi model; nén hình học bằng Meshopt (Draco chỉ khi tự host decoder), texture bằng KTX2. Đo trên mạng chậm trước khi chốt ngân sách.
- **Chuyển từ ảnh sang 3D:** ảnh tĩnh render từ khung hình đầu của model, cùng góc và khung, để lúc thay không nhảy hình.
- **Trạng thái:** đang tải (kèm tiến độ nếu đo được), lỗi kèm thử lại, quay về ảnh.
- **Truy cập:** nút "Xem 3D" và "Quay về ảnh" dùng được bằng bàn phím; xoay bằng phím mũi tên; tôn trọng `prefers-reduced-motion` (không tự xoay).
- **Màu vải:** ánh sáng trung tính và tone mapping cố định; mỗi model có ảnh tham chiếu thật để so màu. Sai màu vải là lỗi sản phẩm.
- **Tài nguyên GPU:** giải phóng geometry, texture và renderer khi đóng Trình thiết kế 3D hoặc rời trang.
- **Cache:** file model và texture dùng cache riêng của service worker, ưu tiên bản đã lưu, giới hạn số mục; tên file kèm phiên bản nội dung để model sửa đổi có URL mới. Không để file 3D rơi vào cache chung `others`.

## Vải và Màu minh họa

- Dùng một nhóm nhỏ vải cửa hàng thực sự cung cấp, mỗi mẫu có mã, ảnh và trạng thái nguồn hàng.
- Mỗi vải có texture riêng trong dữ liệu vải, tải khi người mua chọn; không nhúng biến thể vải vào file model (`KHR_materials_variants`), để thêm vải không phải dựng lại model.
- Khi chưa có dữ liệu, dùng Màu minh họa: đen `#1E1E21` (mặc định), navy `#243247`, xám than `#36383C`, xám vừa `#777A80`, be `#C4AF91`, nâu `#665044`, olive `#62684D`. Đây không phải mã vải hay token thiết kế; thay được dễ dàng.
- Ghi rõ "Màu minh họa — chưa đối chiếu mẫu vải thật".

## Prototype kỹ thuật

Prototype Trình xem 3D (tên cũ của Trình thiết kế 3D, [ticket 73](../../supporting/plan/tasks/done/73-pdp-3d-viewer-prototype/spec.md)) đạt mọi tiêu chí cơ chế bằng model mẫu và giữ stack R3F + three, gọi `GLTFLoader` trực tiếp thay cho `useGLTF`. Prototype không chứng minh hình dáng, vải hay hiệu năng của Bộ vest thật.

## Model Người mẫu 3D

Chốt 2026-12-05: ưu tiên thuê người dựng theo mẫu vest thật. Người dựng, ngân sách và giao dịch chưa chốt. Model mẫu có quyền sử dụng chỉ dùng thử kỹ thuật. [Brief asset](../../supporting/research/3d/vest-asset-brief.md) ([ticket 74](../../supporting/plan/tasks/done/74-vest-asset-brief/spec.md)) yêu cầu model sẵn sàng cho cả ba đợt: ve, thân và tay là mesh riêng có tên; ghi rõ mỗi lựa chọn vật liệu đổi những mesh nào.
