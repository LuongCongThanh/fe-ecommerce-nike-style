# Kế hoạch trang chủ 3D atelier

> **Tài liệu bổ trợ**: chỉ tham khảo, không phải luật. Luật ở [tài liệu chính thống](../../../../README.md).

Lập ngày 2026-12-04 từ phiên phỏng vấn với người dùng. Quyết định sản phẩm ở [Trang chủ atelier](../../../../canonical/business/atelier-home.md); quyết định kiến trúc ở [ADR 0006](../../../../canonical/adr/0006-home-scroll-driven-3d-page.md) (chấp nhận ngày 2026-12-04). Nghiên cứu nền: [Brief Trình thiết kế 3D](../../../research/3d/viewer-brief.md), [Tham chiếu mã nguồn](../../../research/3d/references.md), [Khảo sát skill](../../../research/3d/agent-skills.md), [Nghiệp vụ may bộ vest](../../../research/atelier/tailoring-domain.md).

## Đánh giá trang chủ lúc lập kế hoạch

- Bố cục bán lẻ chung (Hero carousel áo/giày/túi, Danh mục, Editorial, Hàng mới về, Vì sao chọn chúng tôi, Newsletter); chưa có hai lối vào May đo/Hàng có sẵn và khu Phong cách mà brief đã chốt.
- WebGL hiện chỉ là shader chuyển ảnh trong carousel (`HeroSlides3D`), có gate `useCanRender3D` và handover tốt; không có model 3D.
- Claim chưa có nguồn: "Đổi trả 30 ngày" (GLOSSARY: 7 ngày), "Hỗ trợ 24/7", "Chính hãng 100%".
- Chưa có model Bộ vest; prototype Trình xem 3D (tên cũ của Trình thiết kế 3D) trang chi tiết chưa chạy; Storefront chưa có trang hay endpoint nào cho may đo.

## Quyết định đã chốt (2026-12-04)

| #   | Chủ đề                 | Quyết định                                                                                                                                                                                                                                                 |
| --- | ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Q1  | Phạm vi 3D             | Cả trang là scene 3D chạy theo scroll (cần ADR 0006)                                                                                                                                                                                                       |
| Q2  | Nội dung scene         | Giai đoạn 1 vải trừu tượng; giai đoạn 2 Người mẫu 3D mặc Bộ vest khi có model                                                                                                                                                                              |
| Q3  | Nội dung trang         | Làm lại theo brief atelier trước, bằng HTML và ảnh                                                                                                                                                                                                         |
| Q4  | Trust claim            | Gỡ claim chưa có nguồn ngay giai đoạn 0                                                                                                                                                                                                                    |
| Q5  | Đầu ra                 | Ticket `todo`, quyết định sang `canonical/business`, file tổng quan này                                                                                                                                                                                    |
| Q6  | Hai lớp                | Scene chỉ vẽ nền phía sau; chữ, nút, link, form là HTML phủ lên                                                                                                                                                                                            |
| Q7  | Fallback               | Trang giai đoạn 0 chính là fallback                                                                                                                                                                                                                        |
| Q8  | Thời điểm tải          | Tự tải khi trình duyệt rảnh qua `useCanRender3D`; LCP là DOM                                                                                                                                                                                               |
| Q9  | Mobile                 | Bản đầu chỉ desktop ≥ 1024 px, pointer chính xác                                                                                                                                                                                                           |
| Q10 | Scroll                 | **Đã thay** ngày 2026-12-05 (B30): GSAP ScrollTrigger + Lenis theo [ADR 0009](../../../../canonical/adr/0009-scroll-motion-gsap-and-lenis.md). Quyết định cũ: scroll gốc + `useScroll` của Framer Motion, không GSAP. Vẫn giữ: không drei `ScrollControls` |
| Q11 | Tương tác              | Chỉ scroll và parallax nhẹ; không kéo xoay                                                                                                                                                                                                                 |
| Q12 | Vải trong scene        | Vải trừu tượng, không tên, không link; chuyển sang ảnh vải thật khi cửa hàng có ảnh chuẩn                                                                                                                                                                  |
| Q13 | Spike                  | Spike 1 ngày đo LCP, FPS, bộ nhớ, fallback trước khi chấp nhận ADR                                                                                                                                                                                         |
| Q14 | Storyboard             | 6 phần: Mở màn, Vải & màu, Phong cách, Quy trình may đo, Hàng có sẵn, Liên hệ/newsletter. Phần 3 đổi thành Kiểu vest ngày 2026-12-05 (B25–B26)                                                                                                             |
| Q15 | Đích "Khám phá may đo" | Cuộn tới Quy trình; liên hệ tĩnh tới khi có form (ticket 70, chờ Backend)                                                                                                                                                                                  |
| Q16 | Section cũ             | Danh mục + Hàng mới về → Hàng có sẵn; Editorial → Phong cách; Vì sao chọn → Quy trình; xóa Flash sale, Testimonials                                                                                                                                        |
| Q17 | Carousel cũ            | Bỏ ở giai đoạn 0; xóa shader ở giai đoạn 1; giữ `useCanRender3D` và handover                                                                                                                                                                               |
| Q18 | Phong cách             | Nội dung biên tập tĩnh vi/en; dữ liệu từ CMS/Backend là đợt sau                                                                                                                                                                                            |
| Q19 | Giai đoạn 2            | Một ticket giữ chỗ, chặn bởi model và prototype trang chi tiết                                                                                                                                                                                             |

Số Q chỉ dùng cho bảng này; quyết định ngày 2026-12-05 dùng số B ở [mục dưới](#bổ-sung-2026-12-05-3d-là-trải-nghiệm-chính).

Tự quyết theo mặc định, sửa khi review: ảnh giai đoạn 0 dùng file có sẵn trong `public/images/` kèm ghi chú chờ ảnh thật; copy vi/en do agent soạn, người dùng duyệt trong PR; ngưỡng LCP/FPS đặt sau spike.

## Thứ tự

```text
67 Trang chủ atelier DOM ──► 68 Spike scene (1 ngày) ──► [ADR 0006 accepted] ──► 69 Scene vải theo scroll ──► 71 Người mẫu 3D
        │                                                                                                  ▲
        └──► 70 Form tư vấn may đo (chờ endpoint be-demo)                     model vest + prototype PDP ──┘
```

| #   | Ticket                                                                                                | Chặn bởi                |
| --- | ----------------------------------------------------------------------------------------------------- | ----------------------- |
| 67  | [Trang chủ atelier bằng HTML và ảnh](../../tasks/done/67-atelier-home-dom/spec.md)                    | —                       |
| 68  | [Spike scene 3D theo scroll](../../tasks/done/68-home-scroll-scene-spike/spec.md)                     | 67                      |
| 69  | [Scene vải 3D theo scroll](../../tasks/done/69-home-scroll-fabric-scene/spec.md)                      | 68, ADR 0006 `accepted` |
| 70  | [Form "Yêu cầu tư vấn may đo"](../../tasks/todo/70-tailoring-consultation-form/spec.md)               | 67, endpoint be-demo    |
| 71  | [Người mẫu 3D ở phần mở màn](../../tasks/todo/71-home-3d-model-figure/spec.md)                        | 69, 73, 74, model vest  |
| 72  | [Scene vải không đè header và nội dung](../../tasks/done/72-home-scene-overlap/spec.md)               | 69                      |
| 73  | [Prototype Trình xem 3D (tên cũ) trang chi tiết](../../tasks/done/73-pdp-3d-viewer-prototype/spec.md) | —                       |
| 74  | [Brief asset Bộ vest và đo model nén](../../tasks/done/74-vest-asset-brief/spec.md)                   | —                       |
| 75  | [Trình thiết kế 3D đợt 1 trên trang chi tiết](../../tasks/todo/75-pdp-3d-designer-fabric/spec.md)     | 74, model vest          |
| 76  | [Cache riêng cho file 3D](../../tasks/done/76-3d-asset-cache/spec.md)                                 | —                       |
| 77  | [Scene vải ở phần đầu trang danh sách](../../tasks/todo/77-listing-scroll-scene/spec.md)              | —                       |
| 78  | [Đo dung lượng KTX2](../../tasks/todo/78-ktx2-size-budget/spec.md)                                    | 74, KTX-Software        |

## Việc ngoài repo hoặc cần người

- Cửa hàng: thông tin liên hệ thật (số điện thoại, địa chỉ, giờ mở cửa), ảnh atelier và ảnh vải chụp chuẩn.
- `be-demo`: endpoint nhận yêu cầu tư vấn may đo theo API Contract flow (cho ticket 70). Quyết định cho endpoint, màn hình Staff ở CMS và thứ tự phát hành nằm ở map Wayfinder [Yêu cầu tư vấn May đo sẵn để làm](https://github.com/LuongCongThanh/fashion-store/blob/main/docs/plan/initiatives/consultation-request/map.md) của workspace.
- Nguồn model Người mẫu 3D mặc Bộ vest: chốt ngày 2026-12-05 ưu tiên thuê người dựng theo mẫu thật; người dùng tập trung phát triển web. Chưa chọn người dựng, ngân sách hoặc giao dịch; asset mẫu có quyền sử dụng chỉ dùng thử kỹ thuật.

## Bổ sung sau phỏng vấn 2026-12-05

Phiên phỏng vấn này chốt vị trí Trình xem 3D (nay là Trình thiết kế 3D) trong gallery, Màu minh họa và phạm vi prototype. Các quyết định nằm ở [Trình thiết kế 3D](../../../../canonical/business/product-3d-viewer.md); phạm vi thiết kế các trang ở [Tổng quan Storefront](../../../../canonical/business/overview.md#trải-nghiệm-và-phạm-vi).

### Khoảng trống và thứ tự bước tiếp theo (đề xuất, chưa phải ticket được giao)

1. Xong 2026-12-05: [ticket 72](../../tasks/done/72-home-scene-overlap/spec.md) sửa scene vải đè header và nội dung (PR #227).
2. Xong 2026-12-05 (PR #230): [ticket 73](../../tasks/done/73-pdp-3d-viewer-prototype/spec.md) thử Trình xem 3D bằng SheenChair (CC0, texture thứ hai là biến thể vải có sẵn trong model). Đạt mọi tiêu chí cơ chế; giữ stack R3F + three. Hai câu hỏi trong [report](../../tasks/done/73-pdp-3d-viewer-prototype/report.md) (cache model, nút "Xem 3D" trên mobile) đã chốt ở mục dưới.
3. Dựa trên kết quả thử và mẫu vest thật, chuẩn bị brief asset: hình dáng, các vùng đổi vật liệu, UV/texture, quyền sử dụng và tiêu chí đối chiếu. Hướng ưu tiên đã chốt là thuê người dựng; chọn người dựng và chốt ngân sách trước khi đặt làm.
4. Khi có model đúng sản phẩm, kiểm chứng Trình thiết kế 3D với model đó và viết đủ tiêu chí nghiệm thu ticket 71. Prototype bằng ghế không đủ để xác nhận Trình thiết kế 3D cho Bộ vest đạt; ticket 71 vẫn là chỗ giữ chỗ.

Ticket 70 là nhánh tích hợp riêng, chờ Contract Version của Backend. Prototype đồ họa không cần chờ endpoint này và không chứng minh luồng gửi tư vấn đã hoạt động.

Mục 3 thành [ticket 74](../../tasks/done/74-vest-asset-brief/spec.md); mục 4 thành [ticket 75](../../tasks/todo/75-pdp-3d-designer-fabric/spec.md) cho trang chi tiết, ticket 71 cho trang chủ. Không cần ADR mới cho vị trí gallery hay bảng màu vì đây là lựa chọn dễ thay đổi; ADR 0006 tiếp tục sở hữu cách dựng scene.

## Bổ sung 2026-12-05: 3D là trải nghiệm chính

Phiên phỏng vấn sau khi đánh giá hai thư mục nghiên cứu `research/atelier` và `research/3d`. Quyết định kiến trúc ở [ADR 0008](../../../../canonical/adr/0008-3d-is-the-main-storefront-experience.md); quyết định sản phẩm ở [Trình thiết kế 3D](../../../../canonical/business/product-3d-viewer.md).

| #       | Chủ đề                  | Quyết định                                                                                                                                                    |
| ------- | ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| B1      | Phạm vi 3D              | Trang chi tiết: người mua thiết kế bộ vest trên 3D. Trang chủ và các trang nội dung: scene vải theo scroll                                                    |
| B3      | Cache model             | Cache riêng cho file 3D, ưu tiên bản đã lưu, giới hạn số mục, tên file kèm phiên bản                                                                          |
| B4      | Nút "Xem 3D"            | Bỏ nút trên desktop đủ mạnh: 3D tự hiện. Giữ nút ở mobile, máy yếu, mạng hạn chế, reduced motion                                                              |
| B5      | Bước tiếp theo          | Ticket brief asset Bộ vest trước khi tìm người dựng và chốt ngân sách                                                                                         |
| B6      | Đo model nén            | Thêm `@gltf-transform/cli` làm devDependency trong ticket brief asset                                                                                         |
| B7      | Thuật ngữ               | Trình thiết kế 3D thay Trình xem 3D: một Người mẫu 3D mặc Bộ vest, đổi theo lựa chọn để xem tổng thể                                                          |
| B8      | Lựa chọn trên 3D        | Theo đợt: vải và màu → kiểu ve → Phom; model dựng sẵn mesh tách cho cả ba đợt                                                                                 |
| B9      | Trang có scene          | Trang nội dung (Phong cách, Quy trình) và phần đầu trang danh sách; không ở lưới, giỏ hàng, checkout, auth, tài khoản, đơn hàng                               |
| B10     | Tự hiện 3D              | Ảnh là LCP; model tự tải khi rảnh rồi thay ảnh không nhảy hình, chỉ ở tier `full`                                                                             |
| B11     | Ghi lại                 | ADR 0008 và cập nhật toàn bộ tài liệu                                                                                                                         |
| B12     | Phong cách và Kiểu vest | Cổ điển, vest Ý, cổ trụ, vest dài… là **Kiểu vest** (kiểu cắt), khác Phong cách (biên tập); thuật ngữ mới trong GLOSSARY                                      |
| B13     | Người mẫu 3D            | Một Người mẫu 3D cố định cho mọi khách                                                                                                                        |
| B14     | Vải và mặc định         | Texture lấy từ dữ liệu vải, tải khi chọn; mặc định vest đen, Kiểu vest cổ điển                                                                                |
| B15     | Xoay                    | Không tự xoay; gợi ý "Kéo để xoay" lần đầu                                                                                                                    |
| B19     | Đợt 1                   | Vải, màu và Kiểu vest (một model mỗi kiểu, phom Vừa); báo giá cao thì chỉ dựng cổ điển trước                                                                  |
| B20     | May đo                  | Kiểu vest là nhóm tuỳ chọn May đo                                                                                                                             |
| B21–B24 | Danh sách               | Cổ điển, Vest Ý, Hai hàng khuy, Cổ trụ, Vest dài (giữa đùi), ưu tiên kiểu phổ biến ở Việt Nam; "Hiện đại" là Phom Ôm; thợ xác nhận trước brief; tuxedo để sau |

```text
74 Brief asset + đo nén ──► [cửa hàng thuê dựng model vest] ──► 75 Trình thiết kế 3D đợt 1 ──► đợt 2 (ve), đợt 3 (Phom)
                                                          └──► 71 Người mẫu 3D ở trang chủ
76 Cache file 3D (độc lập)        77 Scene vải ở đầu trang danh sách (độc lập)
```

### Trang chủ mới (B25–B37)

Đã ship ngày 2026-12-06 (PR #238). B31 **đã thay** ngày 2026-12-06: sau khi review bản thử, người dùng chốt merge nó thay cho ticket riêng. Phần còn thiếu so với bảng dưới ghi ở [Trang chủ atelier](../../../../canonical/business/atelier-home.md#chuyển-động-và-3d-của-trang-mới).

| #                 | Chủ đề           | Quyết định                                                                                                                                                                                                                                                   |
| ----------------- | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| B25–B26           | Slide            | Slide do khách điều khiển, không tự chạy, ở section 3 (5 Kiểu vest, thay Phong cách) và section 5 (Hàng có sẵn); mở màn vẫn một ảnh                                                                                                                          |
| B27, B32          | Quy trình may đo | Section ghim, 5 bước, mỗi bước có ảnh minh họa và tấm vải 3D đổi trạng thái (trải vải, thước dây, chỉ lược, căng phẳng, gấp); chưa làm trải vải và gấp                                                                                                       |
| B28               | Vải & màu        | Chip Màu minh họa (nút HTML) đổi màu tấm vải 3D; mobile đổi ảnh (chưa làm: hiện phủ màu lên ảnh)                                                                                                                                                             |
| B29               | Mở màn           | Ảnh thu nhỏ nhẹ, tiêu đề mờ dần khi cuộn; tắt khi giảm chuyển động                                                                                                                                                                                           |
| B30, B33, B35–B37 | Thư viện         | drei, Embla (`@react-three/postprocessing` chưa cần, chưa thêm); GSAP ScrollTrigger + Lenis cho chuyển động theo cuộn ở trang có scene ([ADR 0009](../../../../canonical/adr/0009-scroll-motion-gsap-and-lenis.md)); Framer Motion giữ chuyển động giao diện |
| B31, B34          | Cách làm         | Bản thử trên branch riêng, không merge, rồi mới viết ticket (**đã thay** 2026-12-06: merge bản thử, PR #238); ảnh tạm từ Pexels/Unsplash ghi nguồn trong `CREDITS.md`                                                                                        |
