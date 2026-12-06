# Trang chủ atelier

> **Tài liệu chính thống**: phải tuân theo khi viết code và xây tính năng.

Quyết định sản phẩm cho trang chủ, chốt với người dùng ngày 2026-12-04. Lý do và nghiên cứu ở [brief Trình thiết kế 3D](../../supporting/research/3d/viewer-brief.md#bối-cảnh) và [nghiệp vụ may bộ vest](../../supporting/research/atelier/tailoring-domain.md). Cách dựng scene 3D ở [ADR 0006](../adr/0006-home-scroll-driven-3d-page.md). Nghiệp vụ May đo ở [May đo](tailoring.md); Trình thiết kế 3D ở [Trình thiết kế 3D](product-3d-viewer.md). Thuật ngữ theo [GLOSSARY](../../../GLOSSARY.md).

## Định vị

Trọng tâm là Bộ vest **May đo**; cửa hàng cũng bán **Hàng có sẵn** (quần âu, áo sơ mi) để mua trực tiếp. Hình ảnh: atelier hiện đại, sang trọng, ấm; nền kem, chữ màu mực, ảnh cận vải, chuyển động chậm.

## Các phần của trang, theo thứ tự cuộn

Ngày 2026-12-05 cửa hàng chốt phần 3 đổi từ Phong cách sang Kiểu vest (B25–B26); trang mới ship ngày 2026-12-06 (PR #238). Phong cách thành trang nội dung riêng, để sau ([Tổng quan](overview.md#trải-nghiệm-và-phạm-vi)).

| #   | Phần                | Nội dung                                                                                                                                                                                                                                        |
| --- | ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Mở màn              | Tiêu đề về Bộ vest May đo và hai lối vào rõ: "Khám phá may đo" và "Mua hàng có sẵn". Một ảnh mở màn, không carousel, không tự chuyển                                                                                                            |
| 2   | Vải & màu           | Giới thiệu chất liệu và màu vải; không nêu tên hay thông số một vải cụ thể khi chưa có dữ liệu vải thật                                                                                                                                         |
| 3   | Kiểu vest           | Các [Kiểu vest](tailoring.md#kiểu-vest) thợ đã xác nhận, dạng slide do khách điều khiển, không tự chạy. Chưa có kiểu nào được xác nhận thì phần này giữ chỗ bằng một ảnh tĩnh, ghi rõ kiểu vest sẽ hiện sau khi thợ xác nhận, và dẫn tới phần 4 |
| 4   | Quy trình may đo    | Tư vấn → Đo (thợ của cửa hàng đo) → Thử nháp → Thử hoàn thiện → Giao, chỉnh miễn phí trong 30 ngày sau giao                                                                                                                                     |
| 5   | Hàng có sẵn         | Danh mục và sản phẩm thật từ catalog; sản phẩm mới là slide do khách điều khiển                                                                                                                                                                 |
| 6   | Liên hệ, newsletter | Cách liên hệ cửa hàng để được tư vấn may đo; đăng ký nhận tin                                                                                                                                                                                   |

## Quy tắc nội dung

- "Khám phá may đo" dẫn tới phần 4. Khi chưa có form "Yêu cầu tư vấn may đo", phần 6 hiện thông tin liên hệ của cửa hàng; thiếu dữ liệu thật thì ghi rõ là nội dung chờ cửa hàng cung cấp.
- Thẻ Kiểu vest dẫn tới phần 4, không dẫn tới trang lọc sản phẩm chưa tồn tại. Kiểu chưa được thợ xác nhận không hiện ([May đo](tailoring.md#kiểu-vest)).
- Web không hứa số ngày may; thời gian may do cửa hàng báo khi tư vấn. Không hiện giá phụ phí từng tuỳ chọn.
- Chỉnh miễn phí 30 ngày sau giao là của May đo; không viết thành "đổi trả 30 ngày". Đổi trả theo **Thời hạn yêu cầu trả hàng** (7 ngày) trong GLOSSARY.
- Không hiện trust claim, đánh giá, giảm giá hay đếm ngược khi chưa có nguồn xác thực (theo [DESIGN.md](../../../DESIGN.md)).
- Phần 2 và scene 3D không ngụ ý một vải có thể đặt khi đó chỉ là vải minh họa.

## 3D trên trang chủ

- Chỉ desktop đủ mạnh mới thấy scene; mọi máy khác thấy cùng nội dung với ảnh tĩnh. Thiếu 3D không làm mất nội dung hay lối vào nào.
- Giai đoạn đầu scene là vải minh họa trừu tượng. Người mẫu 3D mặc Bộ vest chỉ xuất hiện khi có model đúng mẫu, dùng chung asset và code với Trình thiết kế 3D của trang chi tiết.
- Scene vải cũng chạy ở trang khác theo [ADR 0008](../adr/0008-3d-is-the-main-storefront-experience.md); trang chủ vẫn là nơi duy nhất scene đi suốt trang.

## Chuyển động và 3D của trang mới

Chốt ngày 2026-12-05 trong [kế hoạch 3D](../../supporting/plan/initiatives/atelier-home-3d/map.md#trang-chủ-mới-b25b37) (B25–B37). B31 định thử trên branch riêng, không merge, rồi mới viết ticket; ngày 2026-12-06 người dùng chốt merge bản thử sau review (PR #238).

- Mở màn vẫn một ảnh, không carousel. Từ breakpoint của scene trở lên, ảnh thu nhỏ nhẹ và tiêu đề mờ dần khi cuộn; tắt khi giảm chuyển động.
- Vải & màu: chip Màu minh họa (nút HTML) đổi màu tấm vải 3D khi scene chạy, và phủ màu lên ảnh cận vải trên mọi thiết bị.
- Quy trình may đo: trên desktop có chuột và cho phép chuyển động, section ghim và đi qua 5 bước; bước hiện tại sáng lên và hiện ảnh của bước. Khi scene chạy, ảnh thu thành thẻ nhỏ ở góc và tấm vải 3D diễn bước: đổi Màu minh họa (Tư vấn), thước dây (Đo), chỉ lược (Thử nháp), căng phẳng (Thử hoàn thiện), camera lùi ra (Giao). Nơi khác là danh sách 5 bước, mỗi bước một ảnh.
- Chuyển động theo cuộn dùng GSAP ScrollTrigger + Lenis ([ADR 0009](../adr/0009-scroll-motion-gsap-and-lenis.md)).
- Chưa làm so với B27, B28, B32: vải chưa trải ra ở bước Tư vấn và chưa gấp ở bước Giao; mobile chưa đổi ảnh theo màu vì chưa có ảnh cho từng màu; chưa đo lại LCP và khung hình khi có Lenis và GSAP.
