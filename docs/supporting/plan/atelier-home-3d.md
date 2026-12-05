# Kế hoạch trang chủ 3D atelier

> **Tài liệu bổ trợ**: chỉ tham khảo, không phải luật. Luật ở [tài liệu chính thống](../../README.md).

Lập ngày 2026-12-04 từ phiên phỏng vấn với người dùng. Quyết định sản phẩm ở [Trang chủ atelier](../../canonical/business/atelier-home.md); quyết định kiến trúc ở [ADR 0006](../../canonical/adr/0006-home-scroll-driven-3d-page.md) (chấp nhận ngày 2026-12-04). Nghiên cứu nền: [Brief Trình xem 3D](../research/3d/viewer-brief.md), [Tham chiếu mã nguồn](../research/3d/references.md), [Khảo sát skill](../research/3d/agent-skills.md), [Nghiệp vụ may bộ vest](../research/atelier/tailoring-domain.md).

## Đánh giá trang chủ lúc lập kế hoạch

- Bố cục bán lẻ chung (Hero carousel áo/giày/túi, Danh mục, Editorial, Hàng mới về, Vì sao chọn chúng tôi, Newsletter); chưa có hai lối vào May đo/Hàng có sẵn và khu Phong cách mà brief đã chốt.
- WebGL hiện chỉ là shader chuyển ảnh trong carousel (`HeroSlides3D`), có gate `useCanRender3D` và handover tốt; không có model 3D.
- Claim chưa có nguồn: "Đổi trả 30 ngày" (GLOSSARY: 7 ngày), "Hỗ trợ 24/7", "Chính hãng 100%".
- Chưa có model Bộ vest; prototype Trình xem 3D trang chi tiết chưa chạy; Storefront chưa có trang hay endpoint nào cho may đo.

## Quyết định đã chốt (2026-12-04)

| #   | Chủ đề                 | Quyết định                                                                                                          |
| --- | ---------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Q1  | Phạm vi 3D             | Cả trang là scene 3D chạy theo scroll (cần ADR 0006)                                                                |
| Q2  | Nội dung scene         | Giai đoạn 1 vải trừu tượng; giai đoạn 2 Người mẫu 3D mặc Bộ vest khi có model                                       |
| Q3  | Nội dung trang         | Làm lại theo brief atelier trước, bằng HTML và ảnh                                                                  |
| Q4  | Trust claim            | Gỡ claim chưa có nguồn ngay giai đoạn 0                                                                             |
| Q5  | Đầu ra                 | Ticket `todo`, quyết định sang `canonical/business`, file tổng quan này                                             |
| Q6  | Hai lớp                | Scene chỉ vẽ nền phía sau; chữ, nút, link, form là HTML phủ lên                                                     |
| Q7  | Fallback               | Trang giai đoạn 0 chính là fallback                                                                                 |
| Q8  | Thời điểm tải          | Tự tải khi trình duyệt rảnh qua `useCanRender3D`; LCP là DOM                                                        |
| Q9  | Mobile                 | Bản đầu chỉ desktop ≥ 1024 px, pointer chính xác                                                                    |
| Q10 | Scroll                 | Scroll gốc + `useScroll` của Framer Motion; không drei `ScrollControls`, không GSAP                                 |
| Q11 | Tương tác              | Chỉ scroll và parallax nhẹ; không kéo xoay                                                                          |
| Q12 | Vải trong scene        | Vải trừu tượng, không tên, không link; chuyển sang ảnh vải thật khi cửa hàng có ảnh chuẩn                           |
| Q13 | Spike                  | Spike 1 ngày đo LCP, FPS, bộ nhớ, fallback trước khi chấp nhận ADR                                                  |
| Q14 | Storyboard             | 6 phần: Mở màn, Vải & màu, Phong cách, Quy trình may đo, Hàng có sẵn, Liên hệ/newsletter                            |
| Q15 | Đích "Khám phá may đo" | Cuộn tới Quy trình; liên hệ tĩnh tới khi có form (ticket 70, chờ Backend)                                           |
| Q16 | Section cũ             | Danh mục + Hàng mới về → Hàng có sẵn; Editorial → Phong cách; Vì sao chọn → Quy trình; xóa Flash sale, Testimonials |
| Q17 | Carousel cũ            | Bỏ ở giai đoạn 0; xóa shader ở giai đoạn 1; giữ `useCanRender3D` và handover                                        |
| Q18 | Phong cách             | Nội dung biên tập tĩnh vi/en; dữ liệu từ CMS/Backend là đợt sau                                                     |
| Q19 | Giai đoạn 2            | Một ticket giữ chỗ, chặn bởi model và prototype trang chi tiết                                                      |

Tự quyết theo mặc định, sửa khi review: ảnh giai đoạn 0 dùng file có sẵn trong `public/images/` kèm ghi chú chờ ảnh thật; copy vi/en do agent soạn, người dùng duyệt trong PR; ngưỡng LCP/FPS đặt sau spike.

## Thứ tự

```text
67 Trang chủ atelier DOM ──► 68 Spike scene (1 ngày) ──► [ADR 0006 accepted] ──► 69 Scene vải theo scroll ──► 71 Người mẫu 3D
        │                                                                                                  ▲
        └──► 70 Form tư vấn may đo (chờ endpoint be-demo)                     model vest + prototype PDP ──┘
```

| #   | Ticket                                                                            | Chặn bởi                                 |
| --- | --------------------------------------------------------------------------------- | ---------------------------------------- |
| 67  | [Trang chủ atelier bằng HTML và ảnh](tasks/done/67-atelier-home-dom/spec.md)      | —                                        |
| 68  | [Spike scene 3D theo scroll](tasks/done/68-home-scroll-scene-spike/spec.md)       | 67                                       |
| 69  | [Scene vải 3D theo scroll](tasks/done/69-home-scroll-fabric-scene/spec.md)        | 68, ADR 0006 `accepted`                  |
| 70  | [Form "Yêu cầu tư vấn may đo"](tasks/todo/70-tailoring-consultation-form/spec.md) | 67, endpoint be-demo                     |
| 71  | [Người mẫu 3D ở phần mở màn](tasks/todo/71-home-3d-model-figure/spec.md)          | 69, model vest, prototype trang chi tiết |
| 72  | [Scene vải không đè header và nội dung](tasks/done/72-home-scene-overlap/spec.md) | 69                                       |

## Việc ngoài repo hoặc cần người

- Cửa hàng: thông tin liên hệ thật (số điện thoại, địa chỉ, giờ mở cửa), ảnh atelier và ảnh vải chụp chuẩn.
- `be-demo`: endpoint nhận yêu cầu tư vấn may đo theo API Contract flow (cho ticket 70). Quyết định cho endpoint, màn hình Staff ở CMS và thứ tự phát hành nằm ở map Wayfinder [Yêu cầu tư vấn May đo sẵn để làm](https://github.com/LuongCongThanh/fashion-store/blob/main/docs/plan/initiatives/consultation-request/map.md) của workspace.
- Nguồn model Người mẫu 3D mặc Bộ vest: chốt ngày 2026-12-05 ưu tiên thuê người dựng theo mẫu thật; người dùng tập trung phát triển web. Chưa chọn người dựng, ngân sách hoặc giao dịch; asset mẫu có quyền sử dụng chỉ dùng thử kỹ thuật.

## Bổ sung sau phỏng vấn 2026-12-05

Phiên phỏng vấn này chốt vị trí Trình xem 3D trong gallery, Màu minh họa và phạm vi prototype. Các quyết định nằm ở [Trình xem 3D](../../canonical/business/product-3d-viewer.md); phạm vi thiết kế các trang ở [Tổng quan Storefront](../../canonical/business/overview.md#trải-nghiệm-và-phạm-vi).

### Khoảng trống và thứ tự bước tiếp theo (đề xuất, chưa phải ticket được giao)

1. Xong 2026-12-05: [ticket 72](tasks/done/72-home-scene-overlap/spec.md) sửa scene vải đè header và nội dung (PR #227).
2. Viết ticket riêng cho prototype Trình xem 3D theo [phạm vi prototype](../../canonical/business/product-3d-viewer.md#prototype-kỹ-thuật). Hiện kế hoạch này mới nhắc prototype như điều kiện chờ của ticket 71, chưa có ticket riêng mô tả việc đó. Đầu ra cần có: báo cáo tải khi bấm, lỗi/thử lại/quay về ảnh, bàn phím/reduced motion, đổi màu và texture A → B → A, đóng/mở nhiều lần và số đo ban đầu. Chọn texture thứ hai có quyền sử dụng trước khi chạy thử. Giới hạn một ngày; không nối Backend/CMS, không AR, không chi tiền. Khi viết ticket này, chuyển mục Prototype kỹ thuật từ canonical sang spec của ticket; canonical chỉ giữ Tiêu chí kỹ thuật.
3. Dựa trên kết quả thử và mẫu vest thật, chuẩn bị brief asset: hình dáng, các vùng đổi vật liệu, UV/texture, quyền sử dụng và tiêu chí đối chiếu. Hướng ưu tiên đã chốt là thuê người dựng; chọn người dựng và chốt ngân sách trước khi đặt làm.
4. Khi có model đúng sản phẩm, kiểm chứng Trình xem 3D với model đó và viết đủ tiêu chí nghiệm thu ticket 71. Prototype bằng ghế không đủ để xác nhận Trình xem 3D cho Bộ vest đạt; ticket 71 vẫn là chỗ giữ chỗ.

Ticket 70 là nhánh tích hợp riêng, chờ Contract Version của Backend. Prototype đồ họa không cần chờ endpoint này và không chứng minh luồng gửi tư vấn đã hoạt động.

Các mục trên chưa tạo ticket, đổi trạng thái hoặc xác nhận bắt đầu triển khai. Không cần ADR mới cho vị trí gallery hay bảng màu vì đây là lựa chọn dễ thay đổi; ADR 0006 tiếp tục sở hữu kiến trúc trang chủ.
