# Khảo sát website bán vest và configurator

> **Tài liệu bổ trợ**: chỉ tham khảo, không phải luật.

- Ngày khảo sát: 2026-12-05
- Trạng thái: Đang mở
- Quyết định ở: [Trình thiết kế 3D](../../../canonical/business/product-3d-viewer.md), [May đo](../../../canonical/business/tailoring.md)

File này chỉ giữ nguồn, quan sát và giới hạn xác minh của các website và demo tham khảo.

## Phương pháp và giới hạn

Đọc trang chính thức, README và các file source được chỉ rõ bên dưới. Các URL mặc định có thể thay đổi; pin commit cho source VANTA và KicksLab đã đọc. Không chạy source, benchmark hay audit toàn repository. Công cụ trình duyệt không khả dụng trong lượt này; không có bằng chứng thao tác hoặc đánh giá hình ảnh trực tiếp của các live WebGL demo. Nội dung marketing, số sao và chữ "3D" không chứng minh chất lượng, mô phỏng vải hoặc độ vừa.

## 1. VANTA và KicksLab: phần đáng học và giới hạn

### VANTA / E-commerce-New-

Nguồn: [repository](https://github.com/Eslamraafat1/E-commerce-New-), [README đã đọc](https://github.com/Eslamraafat1/E-commerce-New-/blob/4285db423adb9b3a0f31bc5d2021ac33806d62f6/README.md), [Hero scene](https://github.com/Eslamraafat1/E-commerce-New-/blob/4285db423adb9b3a0f31bc5d2021ac33806d62f6/components/home/hero-scene.tsx), [Backend integration](https://github.com/Eslamraafat1/E-commerce-New-/blob/4285db423adb9b3a0f31bc5d2021ac33806d62f6/docs/BACKEND_INTEGRATION.md). [Live](https://e-commerce-new2-delta.vercel.app/en) không truy cập được bằng công cụ web trong lượt này.

- README xác định concept/demo store; auth, đơn hàng, thanh toán không phải hệ thống bán thật. Tài liệu tích hợp nêu các phần phải thay trước production.
- Source Hero dùng khối cầu biến dạng và vòng trang trí, không tải model sản phẩm. Không dùng nó làm bằng chứng Trình thiết kế 3D.
- Đáng học: cách tổ chức trải nghiệm nhiều trang và trạng thái catalog/form trong README; cần kiểm tra từng component khi chuyển sang thiết kế chi tiết.
- Áp dụng có chọn lọc: giữ hệ thống atelier, scroll gốc và stack hiện có; không tự đưa cấu trúc API của demo sang dự án. (Ngày 2026-12-05 cửa hàng chọn GSAP và Lenis cho các trang có scene theo ADR 0009.)

### KicksLab

Nguồn: [live](https://kicks-lab.vercel.app/), [repository](https://github.com/Swebi/KicksLabViewer), [App.jsx đã đọc](https://github.com/Swebi/KicksLabViewer/blob/98f74dd86619a0f81adbb4fb8a19a0f51ae72a0d/src/App.jsx). Live không có nội dung đọc được bằng công cụ web; kết luận dưới đây dựa vào source.

- Source có vùng canvas và panel điều khiển chuyển từ hàng sang cột theo breakpoint; chọn material qua pointer, đổi màu bằng Valtio và HexColorPicker, dùng OrbitControls và tải ảnh canvas.
- Có hoạt ảnh dao động liên tục; camera khởi tạo theo `window.innerWidth`, không tự suy ra hỗ trợ resize hoàn chỉnh. File đọc không chứng minh hỗ trợ bàn phím/reduced motion.
- Đáng học: lựa chọn UI cập nhật trực tiếp vùng vật liệu tương ứng. Với vest bản đầu, giữ chung vải cả bộ theo nghiệp vụ; không tự thêm phối khác màu từng món.
- Không cần thêm Valtio, color picker tự do hoặc xuất ảnh chỉ vì demo có. Cửa hàng thật dùng danh sách vải; bảng màu tự do chỉ phù hợp bản minh họa đã chốt.

## 2. Các nguồn người dùng gửi bổ sung

| Nguồn                                                                                                                                                       | Đọc được gì                                                                                        | Cách dùng và giới hạn                                                                                                                       |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| [JavaScript Mastery iPhone](https://github.com/adrianhajdin/iphone), [Model.jsx](https://github.com/adrianhajdin/iphone/blob/main/src/components/Model.jsx) | Component quản lý màu, hai cỡ model và chuyển cảnh bằng GSAP; canvas dùng View của drei            | Học bố trí mô hình lớn và lựa chọn ngắn gọn; không mang cơ chế đổi cỡ điện thoại thành mô phỏng phom vest. Live không trả nội dung đọc được |
| [iheathers configurator](https://github.com/iheathers/react-configurator-shoe)                                                                              | README mô tả nhiều model và đổi màu theo vùng; texture customization còn trong future enhancements | Nguồn thứ cấp; không dùng làm bằng chứng đã có đổi vải. License asset kiểm tra riêng với license code                                       |
| [Codrops color customizer, 2019](https://tympanus.net/codrops/2019/09/17/how-to-build-a-color-customizer-app-for-a-3d-model-with-three-js/)                 | Bài gốc trình bày đặt tên các phần model, chọn bộ phận, đổi màu/texture và UI quanh canvas         | Hữu ích về cấu trúc bài toán; API/CDN đời cũ cần viết lại theo bản pin. Smart UV không tự bảo đảm hướng sọc và ghép caro đúng nghề may      |
| [TDesigner](https://github.com/AriyanMLZM/threejs-react-TDesigner)                                                                                          | Đã đọc phần giới thiệu ở lượt trước; nguồn configurator áo thun                                    | Không khảo sát thêm implementation decal trong lượt này; upload logo và xuất ảnh vẫn ngoài phạm vi                                          |
| [Codrops Three.js](https://tympanus.net/codrops/tag/three-js/)                                                                                              | Trang tổng hợp có cả tutorial, case study và showcase                                              | Chọn từng bài có mục tiêu; không mặc định mọi bài đều có code/asset được phép tái sử dụng                                                   |

## 3. Website may đo thực tế và nguồn bổ sung

Theo người dùng, **Hockerty, iTailor và 3D Suit Designer** là ba tham chiếu chính cho trải nghiệm bán vest; các website còn lại để đối chiếu. Mô tả công nghệ/marketing không tự trở thành tính năng phải làm.

| Nguồn                                                                                                                                                            | Bằng chứng đọc được                                                                                                                                                                                                             | Áp dụng cho atelier                                                                                                                                         |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [iTailor](https://www.itailor.com/custom-suits/)                                                                                                                 | Nội dung thu thập có Fabric → Style → Color Contrast → Your Size; lựa chọn áo/quần, ve, túi, xẻ, lót, khuy; số đo cơ thể, size chuẩn hoặc cung cấp sau. Lượt bổ sung 2026-12-05 đọc qua search crawl cùng URL, mở trực tiếp lỗi | Học cách gom nhóm và minh họa lựa chọn; chưa thao tác designer. Giữ thợ đo/tư vấn theo nghiệp vụ cửa hàng                                                   |
| [Hockerty](https://www.hockerty.com/en/men/custom-suits/personalize)                                                                                             | Người dùng chọn làm mẫu trải nghiệm; truy cập trực tiếp trả HTTP 403                                                                                                                                                            | Chưa xác minh bố cục, bước chọn hoặc renderer; không coi mô tả người dùng là kết quả quan sát trực tiếp                                                     |
| [3D Suit Designer](https://www.3dsuitdesigner.com/)                                                                                                              | Search crawl cùng domain nêu Design Your Suit → Provide Details → Receive Your Suit, màu/vải/họa tiết và giới thiệu tay nghề; mở trực tiếp không có văn bản                                                                     | Học cách kết hợp xem thiết kế trước đặt may với quy trình thủ công. Chưa xác minh tương tác; các tuyên bố live 3D, hàng triệu tổ hợp và độ vừa là marketing |
| [TailorMaven](https://github.com/al-rafi304/TailorMaven)                                                                                                         | README mô tả MERN, R3F, Stripe và người mua cung cấp số đo                                                                                                                                                                      | Nguồn để nghiên cứu tiếp source vest; chưa chứng minh Blender/texture pipeline hay chất lượng hệ thống từ README                                            |
| [HexaCoder suit](https://hexacoder.com/industries/apparels/suit)                                                                                                 | Trang dịch vụ nêu nhóm lựa chọn và ví dụ tương thích/đồng bộ vải                                                                                                                                                                | Nguồn câu hỏi khi làm brief model; không phải tài liệu kiến trúc công khai, không tự thêm luật chặn ở bản đầu                                               |
| **Bổ sung:** [Lanieri how it works](https://us.lanieri.com/pages/how-it-works), [configurator](https://lanieri.com/en/pages/configurator)                        | Trang chính thức mô tả chọn vải, tùy chỉnh, đo; có tư vấn atelier/video và bộ mẫu vải                                                                                                                                           | Học cách đặt hỗ trợ của người thật bên cạnh lựa chọn. Chỉ hiển thị dịch vụ cửa hàng thực sự cung cấp                                                        |
| [Suitsupply — Custom Made](https://suitsupply.com/en-us/journal/custom-made.html), [configurator](https://custommade.suitsupply.com/configurator)                | Trang giới thiệu chính thức nêu thiết kế online và được đo tại cửa hàng. Configurator: search crawl cho nhóm Fabric/Jacket/Trousers và tổ hợp không khả dụng; mở trực tiếp chỉ có ảnh                                           | Học kết nối online/tại tiệm và phân nhóm theo món; chưa thao tác designer, không khẳng định renderer WebGL hoặc dùng thời gian giao của họ làm cam kết      |
| [Oliver Wicks — Custom Suits](https://www.oliverwicks.com/category/custom-suits), [Craftsmanship](https://www.oliverwicks.com/article/quality-custom-suits/1000) | Trang danh mục có mẫu vest, lọc màu/vải/họa tiết/mùa, xem vải và Customize; nội dung riêng giải thích cấu trúc may                                                                                                              | Học cách bán từ mẫu hoàn chỉnh và bằng chứng tay nghề; không sao chép chính sách hoặc thời gian giao                                                        |
| [Sumissura — vest nữ](https://www.sumissura.com/en-us/women/suits/1114628-off-white-and-black-wool-blend-suit-set)                                               | Search crawl có mô tả thiết kế, thành phần, thông tin vải và Customize; mở trực tiếp lỗi                                                                                                                                        | Tham khảo vest nữ về sau; chưa xác nhận bố cục/renderer và không sao chép các bảo đảm của thương hiệu                                                       |

## Nguồn bổ sung từ lượt khảo sát đầu

| Nguồn                                                                        | Đã xác nhận và hướng tham khảo                                                                                                 |
| ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| [Fizzi](https://github.com/bsilvers64/Fizzi)                                 | Mô tả/README: landing page Next.js 14, GSAP, Three.js, Prismic. Tham khảo nhịp kể chuyện theo cuộn; không tự đổi stack atelier |
| [Madewill configurator](https://github.com/Madewill/3d-product-configurator) | Mô tả dự án thực hành bằng R3F. Tham khảo vùng xem/bảng điều khiển; chưa chạy tương tác                                        |

Ví dụ chính thức pmndrs, Three.js, variants và quyền sử dụng asset được phân tích ở [tham chiếu kỹ thuật](../3d/references.md); không lập bảng đánh giá thứ hai tại đây. Các đề xuất UI rút ra từ khảo sát nằm ở [định hướng thiết kế](page-design.md#câu-hỏi-còn-mở-và-chưa-xác-minh).
