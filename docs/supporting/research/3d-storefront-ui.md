# Giao diện web 3D cho Storefront

Ngày ghi nhận: 2026-12-03; cập nhật 2026-12-04. Trạng thái: đã chốt thời điểm tải viewer, brief atelier và mục tiêu prototype kỹ thuật riêng; AR ngoài phạm vi bản thử đầu tiên. Chưa phải kế hoạch triển khai.

Skill hỗ trợ agent khi làm phần này: [Khảo sát skill](3d-storefront-skills.md).

Tham chiếu mã nguồn mở và ví dụ chính thức: [Tham chiếu Storefront 3D](3d-storefront-references.md).

Cập nhật 2026-12-04: quyết định cho trang chủ đã chuyển sang [Trang chủ atelier](../../canonical/business/atelier-home.md), [ADR 0006](../../canonical/adr/0006-home-scroll-driven-3d-page.md) (đề xuất) và [kế hoạch ticket 67–71](../plan/atelier-home-3d.md). Trang chủ là scene 3D toàn trang theo scroll trên desktop, thay cho câu "Không quyết định autoplay cho Hero" bên dưới.

## Phạm vi người dùng đã chốt

- Áp dụng cụ thể tại repository `fe-ecommerce-nike-style/`; bổ sung từng phần vào Storefront hiện có của fashion-store.
- Người mua xoay sản phẩm 3D; danh sách sản phẩm, giỏ hàng và thanh toán giữ thao tác quen thuộc.
- Chỉ hiển thị xem 3D khi có model đúng sản phẩm; sản phẩm khác dùng ảnh. Hiện người dùng chưa có model.
- Ưu tiên trải nghiệm desktop trước. Thời điểm tải viewer xem [mục riêng](#thời-điểm-tải-viewer-trên-desktop); không suy ra lựa chọn này từ ưu tiên desktop.

## Đối chiếu checkout hiện tại

[Package manifest](../../../package.json) đã có Three.js, React Three Fiber, Drei và Framer Motion.
[ProductViewer3D](../../../src/app/%5Blocale%5D/%28shop%29/products/_lib/components/detail/ProductViewer3D.tsx) hiện dùng RoundedBox và OrbitControls, là placeholder đổi màu, chưa tải model sản phẩm.
[DESIGN.md](../../../DESIGN.md) yêu cầu giữ commerce trong DOM, fallback khi 3D lỗi, ưu tiên motion hiện có và giới hạn 3D ở Hero/PDP.
Đây là kiểm tra source, chưa chạy giao diện hay benchmark.

## Viewer trên trang chi tiết sản phẩm

Bước thử nghiệm đề xuất là PDP, giữ viewer trong scope `products/_lib/components/detail/`, dùng stack Three.js/R3F/Drei hiện hữu. Cần chốt nguồn model trước khi có thể hiển thị đúng sản phẩm. Desktop là ưu tiên, nhưng fallback vẫn phải giữ luồng mua hàng dùng được trên mobile.

## Thời điểm tải viewer trên desktop

- Tải khi bấm: ảnh sản phẩm hiện trước; khi người mua chọn “Xem 3D”, ứng dụng mới tải phần viewer và model cần thiết. Đổi lại, lần mở đầu có thời gian chờ. Cần trạng thái đang tải, lỗi/thử lại và chuyển về ảnh.
- Tự tải khi mở trang: ứng dụng tải viewer/model mà không cần người mua bấm. Có thể giúp khám phá 3D dễ hơn, nhưng dùng mạng/GPU ngay cả khi người mua chỉ cần ảnh và có thể cạnh tranh tài nguyên tải trang. Tự tải không đồng nghĩa phải tự xoay.
- **Đã chốt 2026-12-03:** tải khi bấm, kèm tải trước phần code viewer (không tải model) khi trình duyệt rảnh hoặc khi người mua rê chuột/focus vào nút "Xem 3D". Cách này giữ trang nhẹ như tải khi bấm nhưng rút ngắn thời gian chờ lần mở đầu. Model vẫn chỉ tải sau khi bấm.
- Ưu tiên desktop không tự quyết định thời điểm tải và không bỏ fallback mobile.

## Tiêu chí kỹ thuật cho viewer 3D

Áp dụng cho cả prototype và bản triển khai. Con số cụ thể chốt khi lập plan, sau khi đo trên model thật.

- **Dung lượng:** đặt ngân sách dung lượng cho mỗi model; nén hình học bằng Draco hoặc Meshopt, texture bằng KTX2. Đo trên mạng chậm trước khi chốt ngân sách.
- **Chuyển từ ảnh sang 3D:** ảnh tĩnh chụp cùng góc và khung với khung hình đầu của model để không bị nhảy hình khi viewer hiện lên.
- **Trạng thái:** có đang tải (kèm tiến độ nếu đo được), lỗi kèm thử lại, và nút quay về ảnh. Máy không hỗ trợ WebGL thì giữ ảnh, không hiện nút "Xem 3D".
- **Truy cập:** nút "Xem 3D" dùng được bằng bàn phím; xoay được bằng phím mũi tên; tôn trọng `prefers-reduced-motion` (không tự xoay).
- **Màu vải:** ánh sáng trung tính và tone mapping cố định; mỗi model có ảnh tham chiếu thật để so màu. Với suit, sai màu vải là lỗi sản phẩm, không chỉ là lỗi hiển thị.
- **Tài nguyên GPU:** giải phóng geometry, texture và renderer khi đóng viewer hoặc rời trang.
- **Commerce trong DOM:** chọn vải, size và CTA nằm ngoài canvas theo `DESIGN.md`; viewer lỗi không chặn việc mua.

## Tùy chọn may và chi phí dựng mô hình 3D

Mỗi nhóm cá nhân hóa trên bản bố cục có chi phí 3D khác nhau:

| Nhóm       | Cách thể hiện trên 3D                     | Chi phí dựng mô hình                       |
| ---------- | ----------------------------------------- | ------------------------------------------ |
| Vải & màu  | Đổi chất liệu/texture trên cùng một mesh  | Thấp: thêm một bộ texture cho mỗi loại vải |
| Phom       | Mesh riêng hoặc morph target cho mỗi phom | Cao: dựng lại hình dáng cho mỗi phom       |
| Kiểu ve áo | Mesh riêng cho phần ve                    | Trung bình: tăng theo số kiểu ve           |

**Đã chốt 2026-12-04:** bản 3D đầu tiên chỉ đổi vải và màu; phom và kiểu ve minh họa bằng ảnh. Mở rộng sau khi biết chi phí dựng thật. Với người mẫu 3D, mỗi tổ hợp phom × kiểu ve là một bản dựng áo vest riêng (ví dụ 3 phom × 2 kiểu ve = 6 bản), nên chi phí tăng nhanh.

## Brief cho prototype

Prototype là bản thử giới hạn để trả lời một câu hỏi trước khi triển khai đầy đủ. Cần phân biệt hai mục tiêu:

1. Kiểm chứng kỹ thuật: model mẫu có quyền sử dụng, ghi rõ demo và đặt trong bản thử riêng, giúp kiểm tra xoay, tải, lỗi và fallback. Không dùng model mẫu để đại diện sản phẩm thật trên trang bán hàng.
2. Kiểm chứng sản phẩm: một sản phẩm thật có model đúng mẫu, dùng để đánh giá khả năng giúp người mua quan sát sản phẩm. Cần nguồn model và tiêu chí đối chiếu trước.

Brief cần có: sản phẩm thử; nguồn model (nhà cung cấp, asset có sẵn được phép dùng, tự dựng hoặc thuê dựng); độ đúng của hình dáng, tỷ lệ, chi tiết và chất liệu; giới hạn thời gian/chi phí. Ví dụ với giày: silhouette, đế, đường may, logo, màu và độ bóng phải được đối chiếu với ảnh hoặc mẫu thật. Đổi màu một mesh không tự chứng minh model đúng các biến thể.

**Đã chốt với người dùng 2026-12-04:** bắt đầu bằng prototype kỹ thuật riêng, dùng asset có quyền sử dụng để kiểm chứng tải, đổi chất liệu, bàn phím và dọn tài nguyên. Không dùng kết quả này để khẳng định độ trung thực của suit thật. Nguồn asset cụ thể và quyền sử dụng phải được kiểm tra trước khi dùng; chưa chốt mua/thuê dựng.

**Đã chốt với người dùng 2026-12-04:** AR (Quick Look, Scene Viewer, WebXR) ngoài phạm vi bản thử đầu tiên. Việc này không quyết định có hỗ trợ AR trong các bản sau hay không.

### Phạm vi kỹ thuật đã chốt 2026-12-04

- Chỉ đổi màu và texture trên cùng hình dáng; chưa đổi phom hoặc ve áo. Kết quả chỉ chứng minh cơ chế đổi chất liệu, chưa chứng minh vải suit hiển thị đúng thực tế.
- Danh sách chất liệu mẫu có quyền sử dụng nằm trong bản thử riêng, ghi rõ demo; chưa kết nối CMS/Backend. Tính năng thật vẫn phải lấy tùy chọn từ CMS/Backend theo brief atelier.
- Dùng R3F + drei hiện có cho prototype; model-viewer chỉ làm nguồn đối chiếu. Kết quả thử mới quyết định có giữ stack này cho sản phẩm thật.
- Dùng [SheenChair của Khronos](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/e124e8d8d7330a5372bc2b4d00d39a4a9d7997ea/Models/SheenChair) làm model thử. Đây là ghế bọc vải, không đại diện suit. Asset model dùng CC0; license của tài liệu đi kèm cần được giữ riêng theo nguồn.
- Đo trên build production bằng Chrome desktop trước; mobile kiểm tra ảnh dự phòng và thao tác trang vẫn dùng được. Ghi rõ máy, phiên bản trình duyệt và cấu hình mạng; kết quả chưa đại diện cho mọi thiết bị.
- Giới hạn prototype ở một ngày làm việc. Hết thời gian, ghi kết quả và phần chưa đạt để đánh giá tiếp; không tự mở rộng thời gian hoặc mua asset/thuê dựng trong vòng này. Đây là giới hạn khi triển khai được xác nhận, chưa phải lệnh bắt đầu triển khai.
- Phải kiểm chứng cả luồng lỗi và vòng đời tài nguyên, không chỉ xoay và đổi màu thành công:
  - Không tải model trước khi người mua bấm "Xem 3D".
  - Tải lỗi có thử lại và quay về ảnh.
  - Điều khiển bằng bàn phím và reduced motion hoạt động.
  - Chọn chất liệu A → B → A và đóng/mở nhiều lần vẫn đúng.
  - Đo thời gian mở, dung lượng tải và xu hướng bộ nhớ; báo cáo ghi rõ thiết bị và mạng thử. Chưa chốt ngưỡng định lượng hoặc số vòng lặp.
- Trong giới hạn một ngày, thu số đo hiệu năng ban đầu và ghi hạn chế; dùng báo cáo để đặt ngưỡng cho bước tiếp theo. Không kết luận hiệu năng suit thật từ model mẫu. Các yêu cầu chức năng đã chốt vẫn phải kiểm chứng.

## Câu hỏi còn mở

- Chọn bộ texture thứ hai có quyền sử dụng để thử đổi texture thực sự; hai variant có sẵn của SheenChair chưa đủ chứng minh điều này.
- Chốt máy/cấu hình mạng cụ thể và số vòng lặp trong môi trường Chrome desktop đã chọn; ngưỡng hiệu năng đặt sau báo cáo ban đầu.
- Phạm vi chỉ đổi màu/texture đã chốt cho prototype kỹ thuật; phạm vi đổi vải trên sản phẩm suit thật vẫn cần xác nhận khi có model phù hợp.

Chưa thêm dependency, sửa ứng dụng hay tạo ADR.

## Brief giao diện atelier — cập nhật 2026-12-03

Phần này ghi nhận các lựa chọn của người dùng trong phiên thiết kế, chưa mô tả chức năng đã triển khai và chưa thay thế `DESIGN.md`.

### Đã chốt với người dùng

- Trọng tâm là suit/áo vest may đo riêng; cửa hàng cũng bán hàng có sẵn như quần âu và áo sơ mi, cho phép mua trực tiếp.
- Hướng hình ảnh: atelier hiện đại, sang trọng và ấm áp; nền kem, chữ màu mực, ảnh cận vải và chuyển động chậm, theo hệ thống visual hiện có.
- Với may đo, người dùng đồng ý hướng chọn mẫu, cá nhân hóa sơ bộ rồi đặt lịch đo/tư vấn. Chưa chốt quy trình đặt cọc, thanh toán hoặc lấy số đo.
- Cần lựa chọn vải/màu và khám phá các phong cách như vintage, hiện đại, trẻ trung. Chưa chốt danh sách tùy chọn may cụ thể hoặc cách chúng tác động lên model.
- Các ràng buộc đã ghi phía trên về desktop, model đúng sản phẩm và thao tác mua hàng vẫn áp dụng. Chưa có xác nhận triển khai.

### Các quyết định bổ sung đã chốt

- Trang chủ có hai lối vào rõ: khám phá suit may đo và mua hàng có sẵn; có khu vực khám phá theo phong cách.
- Phong cách là bộ sưu tập/gợi ý phối đồ do cửa hàng tuyển chọn; vải, màu, ve áo và nút là các lựa chọn riêng khi sản phẩm hỗ trợ. Không suy ra một phong cách có duy nhất một cấu hình may.
- Hàng có sẵn chỉ cho mua màu/size thực tế cửa hàng bán và còn hàng; yêu cầu vải hoặc kiểu khác chuyển sang yêu cầu may riêng. Chi tiết tiếp nhận yêu cầu này chưa chốt.
- Trải nghiệm 3D đầu tiên là cả bộ vest mặc trên một người mẫu 3D dựng sẵn, có thể xoay khung nhìn (cập nhật 2026-12-04, thay cho ma-nơ-canh). Chi tiết:
  - Người mẫu giống nhau cho mọi người mua, không dựng theo số đo hay cơ thể của khách.
  - Mặc áo vest và quần âu, thêm gile nếu người mua chọn; sơ mi trắng và giày đen cố định; cà vạt để đợt sau.
  - Bản đầu chỉ có người mẫu nam; người mẫu nữ đợt sau.
  - Người mẫu đứng yên ở tư thế tự nhiên, không có chuyển động.
  - Chưa bao gồm thử đồ theo cơ thể khách hoặc tự động phối mọi sản phẩm.
- Bản thử giao diện đầu tiên gồm trang chủ và trang chi tiết suit.
- Duyệt bố cục bằng ảnh minh họa trước; bản bố cục không có chức năng xoay thật. Thử tương tác 3D sau khi có model suit phù hợp.
- Bản bố cục thể hiện ba nhóm cá nhân hóa: Vải & màu, Phom, Kiểu ve áo. Phom gồm Ôm, Vừa, Rộng (chốt 2026-12-04). Các ví dụ phom và ve chữ K/ve nhọn là minh họa giao diện; cần đối chiếu khả năng may trước khi thành tùy chọn bán thật. Nút, túi và lớp lót để đợt sau; chưa thu số đo cơ thể trên web.
- CTA may đo là "Yêu cầu tư vấn may đo", mở form Tên, Số điện thoại, Ghi chú và kèm mẫu suit cùng lựa chọn của người mua. Cửa hàng liên hệ để thống nhất lịch đo; bản đầu không có bước chọn ngày/giờ trực tiếp. Đây là thiết kế mong muốn, chưa phải tính năng đã kết nối Backend. Trước khi triển khai cần:
  - Endpoint nhận yêu cầu tư vấn ở Backend, theo API Contract flow trong [workspace](../../agents/workspace.md); không làm như một slice chỉ có frontend.
  - Danh sách vải, phom, ve áo lấy từ CMS/Backend, không viết cứng ở Storefront.
  - Số điện thoại là dữ liệu cá nhân: form có ô đồng ý, nói rõ cửa hàng dùng số để liên hệ tư vấn; thời hạn lưu do Backend quyết định.

### Điểm xác nhận và phạm vi để sau

- Thời điểm tải viewer ở trang chi tiết: đã chốt tải khi bấm "Xem 3D" ([chi tiết](#thời-điểm-tải-viewer-trên-desktop)). Không quyết định autoplay cho Hero.
- Người dùng đã xác nhận bản tổng hợp brief ngày 2026-12-03. Bước tiếp theo là dựng bản bố cục bằng ảnh minh họa; chưa bắt đầu triển khai ứng dụng.
- Khi brief được dùng để lập ticket, chuyển các quyết định sản phẩm sang `docs/canonical/business/` hoặc spec trong `docs/supporting/plan/`; file này chỉ giữ lý do.
- Nguồn dữ liệu vận hành, tùy chọn may thực tế và nguồn model thật cần được xác định trước khi triển khai chức năng tương ứng. Chưa xác nhận thanh toán/đặt cọc cho may đo.
- Bản bố cục chỉ minh họa giao diện và trạng thái; không được thể hiện gửi yêu cầu, xác nhận lịch hoặc cập nhật cấu hình 3D như đã tích hợp thật.

Chưa tạo ADR: quyết định hiện tại thuộc brief giao diện có thể điều chỉnh; chưa chốt kiến trúc hoặc API cho may đo.
