# Kiểu vest phổ biến trên thế giới và ở Việt Nam

> **Tài liệu bổ trợ**: chỉ tham khảo, không phải luật.

- Ngày khảo sát: 2026-12-05
- Trạng thái: Danh sách chốt 2026-12-05 ở [May đo](../../../canonical/business/tailoring.md#kiểu-vest); còn chờ thợ của cửa hàng xác nhận may được và xác nhận mức phổ biến ở khách Việt Nam
- Quyết định ở: [May đo](../../../canonical/business/tailoring.md), [Trình thiết kế 3D](../../../canonical/business/product-3d-viewer.md), [ADR 0008](../../../canonical/adr/0008-3d-is-the-main-storefront-experience.md)

File này giữ nguồn để chọn danh sách **Kiểu vest** cho Trình thiết kế 3D. Chi tiết từng thông số (ve, nút, xẻ, vai, túi) đã có ở [nghiệp vụ may, mục 4](tailoring-domain.md#4-thông-số-kiểu-dáng); file này không lặp lại.

## Phương pháp và giới hạn

Tìm bằng công cụ tìm kiếm web, đọc qua phần tóm tắt kết quả, chưa mở từng trang. Nguồn tiếng Anh là blog may mặc chuyên ngành (Gentleman's Gazette, Permanent Style, Bespoke Unit), không phải giáo trình. Nguồn tiếng Việt chủ yếu là trang của tiệm may và blog bán hàng, mang tính quảng bá. Không có nguồn nào đo mức phổ biến bằng số liệu; "phổ biến" ở đây nghĩa là được nhiều nguồn và nhiều tiệm nhắc tới.

## 1. Ba trường phái cắt may (thế giới)

| Trường phái    | Đặc điểm nguồn nêu                                                                                         | Nhìn thấy trên Người mẫu 3D               |
| -------------- | ---------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| Anh (British)  | Vai có đệm, có form; eo chiết; nách cao; hai xẻ sườn; thường 2 khuy                                        | Vai vuông, eo rõ, hai xẻ sau              |
| Ý (Italian)    | Ôm nhất. Naples: vai mềm, không đệm, nhẹ. Milan: vai rõ, nhiều form, eo chiết. Rome: ở giữa, thường hai xẻ | Vai tròn mềm (Naples) hoặc vai rõ (Milan) |
| Mỹ (sack suit) | Rộng nhất, thân suông, ít hoặc không đệm vai, một xẻ giữa, thường 3 khuy                                   | Thân suông, một xẻ giữa                   |

Các nguồn đều nhắc đây là khái quát: vest hiện đại pha trộn cả ba, và từng thợ quan trọng hơn tên trường phái.

## 2. Kiểu theo hàng khuy, cổ áo và dịp mặc

| Kiểu                         | Đặc điểm nguồn nêu                                                                                  | Ghi chú cho cửa hàng                                         |
| ---------------------------- | --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| Một hàng khuy                | Kiểu thông dụng nhất, 1–3 khuy                                                                      | Nền của các kiểu khác                                        |
| Hai hàng khuy                | Trang trọng hơn một hàng; thường 4, 6 hoặc 8 khuy; gần như luôn đi với ve nhọn; cần vừa người hơn   | Tiệm Việt Nam có dịch vụ riêng cho kiểu này                  |
| Cổ trụ (cổ tàu, mandarin)    | Cổ đứng, không ve; họ hàng Nehru/Bandhgala; có bản một hàng và hai hàng khuy                        | Không áp dụng Kiểu ve. Có tiệm Việt Nam làm bộ sưu tập riêng |
| Tuxedo                       | Ve bọc satin (thường ve nhọn hoặc ve khăn), mặc với nơ                                              | Khác chủ yếu ở vật liệu ve và chi tiết; đi tiệc, cưới        |
| Dáng dài (áo khoác thân dài) | Thân dài hơn vest thường; nguồn gần nhất là Sherwani, Achkan và áo dài nam cách điệu theo phom vest | Chưa có nguồn tả rõ kiểu "vest dài" ở Việt Nam               |

## 3. Cách gọi ở thị trường Việt Nam

- **Vest Hàn Quốc**: form ôm, slim-fit, trẻ trung; hay dùng cho chú rể và người trẻ.
- **Vest Ý**: được nhắc như phong cách thương hiệu, không có nguồn Việt Nam giải thích khác vest Anh.
- **Vest oversize**: xu hướng cho người trẻ thích phong cách retro.
- **Vest cổ trụ, vest hai hàng khuy, tuxedo**: là dịch vụ riêng của tiệm may đo.
- **Áo dài nam cách tân theo phom vest**: có nhà thiết kế và nghiên cứu học thuật, dùng vải gấm, taffta, tuyết mưa.

## Nhận xét cho Trình thiết kế 3D

- Danh sách tên gọi trộn nhiều trục khác nhau: trường phái (Anh, Ý, Mỹ), hàng khuy (một, hai), cổ (ve hay cổ trụ), dịp mặc (tuxedo), độ dài (dáng dài) và độ rộng ("Hàn Quốc" = ôm, "oversize" = rộng). Độ rộng trùng với **Phom**, đã là một nhóm tuỳ chọn riêng.
- Mỗi Kiểu vest đổi hình dáng áo, nên trên 3D là một model riêng ([ADR 0008](../../../canonical/adr/0008-3d-is-the-main-storefront-experience.md)). Hai kiểu chỉ khác nhau ở vai hoặc xẻ sau (Anh và Ý) khó phân biệt khi nhìn từ trước; tuxedo khác chủ yếu ở vật liệu ve, có thể làm bằng đổi vật liệu thay cho model mới.

## Nguồn

- [Gentleman's Gazette: British vs. Italian vs. American](https://www.gentlemansgazette.com/british-italian-american-suits/)
- [Bespoke Unit: khác biệt cắt Mỹ, Anh, Ý](https://bespokeunit.com/difference-american-british-italian-suit-cuts/), [Bespoke Unit: vest Ý](https://bespokeunit.com/suits/styles/italian/)
- [Black Lapel: British vs. American vs. Italian](https://blacklapel.com/thecompass/british-vs-american-vs-italian-suits/)
- [StyleForum: Italian vs British vs American cut](https://www.styleforum.net/threads/italian-vs-british-vs-american-cut.124063/) (ý kiến phản biện)
- [Permanent Style: Suits like cities (2026)](https://www.permanentstyle.com/2026/02/suits-like-cities-one-way-to-understand-italian-tailoring.html)
- [Gentleman's Gazette: Nehru jacket](https://www.gentlemansgazette.com/nehru-jacket-guide/), [Manyavar: Nehru, Modi, Bandhgala](https://www.manyavar.com/en-in/blogs/nehru-jacket-vs-modi-jacket-vs-bandhgala-style-guide-men.html)
- [The Black Tux: double-breasted suit](https://theblacktux.com/blogs/style/double-breasted-suit-modern-style-guide), [Proper Cloth: tuxedo guide](https://propercloth.com/reference/the-ultimate-tuxedo-guide-types-styling-tips-and-black-tie-rules/)
- [Thomas Nguyen Tailor: vest cổ trụ](https://thomasnguyentailor.com/vest-nam-co-tru), [suit hai hàng khuy](https://thomasnguyentailor.com/may-suit-2-hang-khuy) (trang tiệm, quảng bá)
- [Toplist: mẫu veston chú rể](https://toplist.vn/top-list/mau-veston-chu-re-thinh-hanh-nam-2016-5753.htm) (vest Hàn Quốc, bài cũ)
- [Tuổi Trẻ: áo dài nam theo phom vest](https://tuoitre.vn/ao-vest.html), [Tạp chí IUH: thiết kế áo dài nam hiện đại](https://jst.iuh.edu.vn/index.php/jst-iuh/article/download/4831/756/14084)
