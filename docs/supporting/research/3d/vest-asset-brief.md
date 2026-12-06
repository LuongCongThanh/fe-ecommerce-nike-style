# Brief asset Bộ vest cho Trình thiết kế 3D

> **Tài liệu bổ trợ**: chỉ tham khảo, không phải luật.

- Ngày khảo sát: 2026-12-06
- Trạng thái: Đã dùng cho ticket 74; chờ cửa hàng bổ sung các mục ở [Phần chờ cửa hàng](#phần-chờ-cửa-hàng) trước khi gửi người dựng
- Quyết định ở: [Trình thiết kế 3D](../../../canonical/business/product-3d-viewer.md), [May đo](../../../canonical/business/tailoring.md#kiểu-vest), [ADR 0008](../../../canonical/adr/0008-3d-is-the-main-storefront-experience.md)

Brief này gửi người dựng model Người mẫu 3D mặc Bộ vest. Nó gom quyết định đã chốt và yêu cầu kỹ thuật để model dùng được trong Trình thiết kế 3D cho cả ba đợt lựa chọn. Mục nào là đề xuất kỹ thuật (người dựng được góp ý) thì ghi rõ; còn lại là quyết định đã chốt. Số đo dung lượng ở [metric ticket 74](../../plan/tasks/done/74-vest-asset-brief/metric.md); cách đo lại ở [Đo và nghiệm thu dung lượng](#đo-và-nghiệm-thu-dung-lượng).

## Phần chờ cửa hàng

Brief chưa gửi được khi còn thiếu các mục này:

| Mục                    | Cần gì                                                                                                      |
| ---------------------- | ----------------------------------------------------------------------------------------------------------- |
| Mẫu vest thật          | Một Bộ vest cổ điển màu đen của cửa hàng làm mẫu: ảnh trước, cạnh, sau, cận ve, khuy, xẻ sau; số đo của mẫu |
| Kiểu vest thợ may được | Thợ của cửa hàng xác nhận từng Kiểu vest trong danh sách; kiểu chưa xác nhận không đặt dựng                 |
| Danh sách vải          | Vài vải thật cửa hàng bán, mỗi vải có mã, ảnh chụp chuẩn và kích thước một chu kỳ họa tiết (cm)             |
| Ngân sách tiền         | Mức chi cho bản dựng; quyết định đặt đủ các Kiểu vest hay chỉ kiểu cổ điển trước                            |
| Người dựng             | Cửa hàng chọn người dựng và ký thỏa thuận quyền sử dụng (mục [Quyền sử dụng](#quyền-sử-dụng))               |

## Phạm vi bản dựng

- **Người mẫu 3D:** một người mẫu nam dựng sẵn, giống nhau cho mọi người mua, đứng yên tự nhiên. Không cần rig hay animation. Sơ mi trắng và giày đen cố định. Người mẫu nữ và cà vạt để sau.
- **Trang phục:** áo vest, quần âu và gile (gile chỉ hiện khi người mua chọn). Áo vest, quần âu và gile dùng cùng một vải.
- **Kiểu vest:** một áo vest cho mỗi Kiểu vest trong [danh sách](../../../canonical/business/tailoring.md#kiểu-vest) (Cổ điển, Vest Ý, Hai hàng khuy, Cổ trụ, Vest dài), ở phom Vừa, chỉ các kiểu thợ đã xác nhận. Báo giá tách theo từng kiểu để cửa hàng có thể chỉ đặt kiểu cổ điển trước.
- **Mặc định:** vest đen, Kiểu vest cổ điển. Đây là lần xem đầu của Trình thiết kế 3D.
- **Ba đợt lựa chọn:** đợt 1 làm ngay; đợt 2 và 3 đặt sau, nhưng cấu trúc mesh của bản dựng đầu phải sẵn cho cả ba:

  | Đợt | Lựa chọn              | Model cần gì                                                                |
  | --- | --------------------- | --------------------------------------------------------------------------- |
  | 1   | Vải và màu, Kiểu vest | Vải đổi bằng texture trên material vải; mỗi Kiểu vest là một áo vest riêng  |
  | 2   | Kiểu ve               | Ve là mesh riêng, thay được mà không lộ khe với thân áo; Cổ trụ không có ve |
  | 3   | Phom                  | Một áo vest và một quần âu cho mỗi Kiểu vest × Phom (Ôm, Vừa, Rộng)         |

- Không mô phỏng cơ thể, độ vừa hay vải rủ theo vật lý. Model là hình tĩnh.

## Cấu trúc file và mesh

Đề xuất kỹ thuật: tách file để đổi Kiểu vest chỉ tải lại áo vest, không tải lại người mẫu.

| File GLB                     | Gồm                             | Ghi chú                                             |
| ---------------------------- | ------------------------------- | --------------------------------------------------- |
| `mannequin.glb`              | Người mẫu 3D, sơ mi, giày       | Một file dùng chung cho mọi lựa chọn                |
| `trousers-regular.glb`       | Quần âu phom Vừa                | Đợt 3 thêm `trousers-slim.glb`, `trousers-wide.glb` |
| `waistcoat-regular.glb`      | Gile phom Vừa                   |                                                     |
| `jacket-<style>-regular.glb` | Áo vest một Kiểu vest, phom Vừa | Ví dụ `jacket-classic-regular.glb`                  |

Tên file, mesh và material là tiếng Anh, chữ thường, theo [chuẩn ngôn ngữ](../../../agents/docs-structure.md#ngôn-ngữ) (identifier tiếng Anh). Mã dùng trong tên:

| Thuật ngữ (GLOSSARY)   | Mã trong tên                                                                                             |
| ---------------------- | -------------------------------------------------------------------------------------------------------- |
| Phom                   | Ôm `slim`, Vừa `regular`, Rộng `wide`                                                                    |
| Kiểu vest              | Cổ điển `classic`, Vest Ý `italian`, Hai hàng khuy `double-breasted`, Cổ trụ `mandarin`, Vest dài `long` |
| Người mẫu 3D           | `mannequin`                                                                                              |
| Áo vest, Quần âu, Gile | `jacket`, `trousers`, `waistcoat`                                                                        |

Mọi file dùng chung một gốc tọa độ, nên ghép lại là khớp người mẫu. Tên mesh và material ổn định qua mọi bản sửa, vì code đổi vải tìm theo tên:

| Mesh                | Material       | Ghi chú                                 |
| ------------------- | -------------- | --------------------------------------- |
| `jacket_body`       | `suit_fabric`  | Thân áo vest                            |
| `jacket_sleeves`    | `suit_fabric`  | Hai tay áo                              |
| `jacket_lapel`      | `suit_fabric`  | Ve và cổ áo; không có ở Cổ trụ          |
| `jacket_lining`     | `lining`       | Lót, chỉ phần nhìn thấy                 |
| `jacket_buttons`    | `buttons`      | Khuy áo                                 |
| `trousers`          | `suit_fabric`  | Quần âu                                 |
| `waistcoat`         | `suit_fabric`  | Gile                                    |
| `waistcoat_buttons` | `buttons`      |                                         |
| `shirt`             | `shirt`        | Phần sơ mi nhìn thấy (cổ, cổ tay, ngực) |
| `shoes`             | `shoes`        |                                         |
| `mannequin`         | `skin`, `hair` | Đầu, cổ, bàn tay                        |

Mỗi lựa chọn đổi những mesh nào (ticket 73 cho thấy một biến thể đổi cả mesh không mong muốn khi không ghi rõ):

| Lựa chọn        | Đổi gì                                                                                                                                                                     |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Vải và màu      | Texture và màu của material `suit_fabric` (trên `jacket_body`, `jacket_sleeves`, `jacket_lapel`, `trousers`, `waistcoat`). Không đổi `lining`, `buttons`, `shirt`, `shoes` |
| Kiểu vest       | Thay cả file `jacket-<style>-regular.glb`                                                                                                                                  |
| Gile            | Hiện hoặc ẩn file gile                                                                                                                                                     |
| Kiểu ve (đợt 2) | Thay riêng mesh `jacket_lapel`; đường nối ve với thân giữ nguyên giữa các kiểu ve                                                                                          |
| Phom (đợt 3)    | Thay file áo vest, quần âu và gile của phom đó                                                                                                                             |

Không nhúng biến thể vải vào model (`KHR_materials_variants`): mỗi vải là một bộ texture riêng trong dữ liệu vải, tải khi người mua chọn.

## UV, hướng sọc và kích thước họa tiết

- **Hai bộ UV (đề xuất kỹ thuật).** `TEXCOORD_0` cho texture vải lặp lại, theo tỉ lệ thật: cùng một mật độ UV trên `jacket_body`, `jacket_sleeves`, `jacket_lapel`, `trousers`, `waistcoat`, để một ô caro có cùng kích thước ở mọi mảnh. Ghi rõ một đơn vị UV bằng bao nhiêu cm vải. `TEXCOORD_1` không chồng lấn, cho map riêng của model (AO, chi tiết nếp gấp và đường may).
- **Hướng sọc:** canh sợi dọc theo chiều dài thân áo, tay áo và ống quần. Người dựng gửi ảnh chụp model với texture caro kiểm tra ở trước, cạnh và sau để duyệt hướng và độ méo.
- **Khớp sọc qua đường may** không tự có khi tách mesh; nếu cửa hàng cần, ghi riêng trong báo giá.
- Nguồn: [tham chiếu 3D, mục 8](references.md#8-texture-vải-uv-và-brief-asset).

## Vật liệu và map

- Material PBR metal/rough của glTF 2.0; vải phi kim (metalness 0). Có thể dùng `KHR_materials_sheen` cho vải len, nhưng phải so với ảnh mẫu thật.
- Map riêng của model (trên `TEXCOORD_1`): AO và normal cho nếp gấp, đường may. Tối đa 2048², giao ảnh gốc PNG, không tự nén.
- Màu vải không nằm trong map của model: material `suit_fabric` nhận màu và texture vải từ code.

## Ngân sách dung lượng

Từ số đo ở [metric ticket 74](../../plan/tasks/done/74-vest-asset-brief/metric.md): sau Meshopt, hình học còn khoảng 6–12 byte mỗi đỉnh khi qua gzip; texture nén WebP giảm còn khoảng 1/5 so với PNG. Ngưỡng tổng giữ theo [report ticket 73](../../plan/tasks/done/73-pdp-3d-viewer-prototype/report.md#ngưỡng-đề-xuất-cho-bản-thật): tối đa 2 MB qua mạng cho lần xem đầu, tương ứng khoảng 2 s ở preset desktop Lighthouse.

| Phần                                                                    | Ngân sách                               | Lý do                                                 |
| ----------------------------------------------------------------------- | --------------------------------------- | ----------------------------------------------------- |
| Hình học lần xem đầu (người mẫu, sơ mi, giày, quần âu, áo vest cổ điển) | Tối đa 80 000 đỉnh, khoảng 1 MB sau nén | 12 byte mỗi đỉnh (mức cao nhất đo được) × 80 000 đỉnh |
| Trong đó áo vest một Kiểu vest                                          | Tối đa 30 000 đỉnh, khoảng 0,36 MB      | Đổi Kiểu vest chỉ tải phần này                        |
| Map riêng của model                                                     | Tối đa 0,6 MB sau nén                   | 7 map tới 1024² của SheenChair còn khoảng 0,43 MB     |
| Một bộ texture vải lặp                                                  | Tối đa 0,3 MB sau nén                   | 4 map vải 256² của SheenCloth còn khoảng 0,1 MB       |
| Tổng lần xem đầu                                                        | Tối đa 2 MB                             | 1 + 0,6 + 0,3 MB                                      |

Số texture trên đo bằng WebP. Trình thiết kế 3D dùng KTX2 (ít bộ nhớ GPU hơn), nhưng **chưa đo KTX2** vì máy đo chưa có KTX-Software. Đo lại ở [ticket 78](../../plan/tasks/todo/78-ktx2-size-budget/spec.md), trước khi gửi brief; nếu KTX2 lớn hơn WebP thì giảm độ phân giải map hoặc tăng ngân sách bằng một quyết định riêng.

## Định dạng giao

- GLB (glTF 2.0) cho từng file ở bảng trên, đơn vị mét, trục Y hướng lên, người mẫu nhìn về +Z, gốc tọa độ ở sàn giữa hai chân.
- Không nén trước (không Draco, không Meshopt, không KTX2): cửa hàng tự nén bằng `pnpm measure:3d` và pipeline của Storefront.
- Texture gốc PNG (normal 16 bit nếu có), file nguồn của phần mềm dựng (ví dụ `.blend`) và mọi asset bên thứ ba kèm license.
- `gltf-transform validate` không báo lỗi.

## Quyền sử dụng

- Cửa hàng được sửa, nén, ghép và đăng model lên website. File GLB trên web tải về được, nên license phải cho phép phân phối file model qua web; nhiều license của chợ model (body mẫu, tóc, giày) cấm việc này.
- Mọi phần bên thứ ba (body mẫu, texture, HDR) phải ghi nguồn và license. Không có logo hay thương hiệu của bên khác (lỗi đã gặp ở SheenChair, ticket 73).
- Người dựng giao file nguồn để cửa hàng tự sửa hoặc thuê người khác sửa sau.

## Tiêu chí nghiệm thu

- [ ] Ảnh render trước, cạnh, sau và cận (ve, khuy, xẻ sau) khớp ảnh mẫu thật dưới ánh sáng trung tính cố định; dáng áo theo đúng Kiểu vest đã đặt.
- [ ] Texture caro kiểm tra không méo, cùng kích thước ô trên mọi mảnh, hướng sọc theo mục UV.
- [ ] Tên mesh và material đúng bảng; `pnpm measure:3d <file>` báo "giữ nguyên" ở mọi bước nén.
- [ ] Dung lượng sau nén trong ngân sách.
- [ ] Đổi vải A → B → A và đổi Kiểu vest không lộ khe, không đổi mesh ngoài bảng "Đổi gì".
- [ ] `gltf-transform validate` không lỗi; đủ file nguồn và license.

## Đo và nghiệm thu dung lượng

```bash
pnpm measure:3d jacket-classic-regular.glb mannequin.glb --out metric.md
```

Không đưa file thì script đo hai model mẫu của Khronos. Với mỗi file, script ghi dung lượng gốc, sau Meshopt, sau Meshopt + WebP, và sau Meshopt + KTX2 (UASTC cho normal, AO, metallic/roughness; ETC1S cho map màu) khi có `ktx` (KTX-Software ≥ 4.3) trên PATH. Script không dùng lệnh `optimize` của CLI vì nó gộp mesh và material, làm mất tên mà code cần.

## Câu hỏi còn mở và chưa xác minh

- Dung lượng KTX2 chưa đo (mục ngân sách, [ticket 78](../../plan/tasks/todo/78-ktx2-size-budget/spec.md)).
- Mức chân thật của người mẫu (mặt, tóc) chưa chốt; ảnh hưởng giá dựng và số đỉnh của `mannequin`.
- Hai bộ UV và tách file là đề xuất kỹ thuật, chưa thử với model thật; người dựng có thể đề xuất cách khác nếu giữ được bảng "Đổi gì".
- Model mẫu đo là ghế và tấm vải, không phải Bộ vest; ngân sách đặt lại sau khi đo model thật.
