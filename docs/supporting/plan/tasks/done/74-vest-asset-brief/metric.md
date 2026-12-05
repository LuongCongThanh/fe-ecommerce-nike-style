# Metric 74: Dung lượng model trước và sau nén

Đo ngày 2026-12-06 bằng `pnpm measure:3d --out <file>` (script `scripts/measure-3d-assets.ts`, `@gltf-transform/cli` 4.5.1, Node 24.22.2, Linux x86_64, AMD Ryzen 7 5700G). Script chạy từng bước của CLI, không dùng `optimize`, để giữ tên mesh và material.

## Model đo

Hai model CC0 của [Khronos glTF-Sample-Assets](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/e124e8d8d7330a5372bc2b4d00d39a4a9d7997ea/Models) ở commit `e124e8d`. Không model nào là Bộ vest; số đo cho biết mỗi loại dữ liệu (hình học, texture) nén còn bao nhiêu.

| Model      | Vì sao chọn                                            | Hình học                                           | Texture                                            |
| ---------- | ------------------------------------------------------ | -------------------------------------------------- | -------------------------------------------------- |
| SheenChair | Model đã dùng ở ticket 73; nặng texture                | 22 459 đỉnh, 39 936 tam giác, 4 mesh               | 7 ảnh PNG, lớn nhất normal 1024², tổng khoảng 3 MB |
| SheenCloth | Tấm vải phủ, gần quần áo nhất trong kho; nặng hình học | 58 081 đỉnh (có tangent), 115 200 tam giác, 1 mesh | 4 ảnh vải lặp 256² và AO 1024², tổng 0,69 MB       |

## Kết quả

"Gzip" là dung lượng sau gzip mặc định của Node, gần với dung lượng qua mạng khi server nén file.

| Model      | Bước           | File (MB) | Gzip (MB) | So với gốc | Tên mesh/material | Extension cần decoder                         |
| ---------- | -------------- | --------- | --------- | ---------- | ----------------- | --------------------------------------------- |
| SheenChair | Gốc            | 4,13      | 3,88      | 100 %      | giữ nguyên        | —                                             |
| SheenChair | Meshopt        | 3,34      | 3,24      | 81 %       | giữ nguyên        | `EXT_meshopt_compression`                     |
| SheenChair | Meshopt + WebP | 0,78      | 0,68      | 19 %       | giữ nguyên        | `EXT_meshopt_compression`, `EXT_texture_webp` |
| SheenCloth | Gốc            | 4,18      | 3,50      | 100 %      | giữ nguyên        | —                                             |
| SheenCloth | Meshopt        | 1,34      | 1,06      | 32 %       | giữ nguyên        | `EXT_meshopt_compression`                     |
| SheenCloth | Meshopt + WebP | 0,78      | 0,51      | 19 %       | giữ nguyên        | `EXT_meshopt_compression`, `EXT_texture_webp` |

**KTX2 chưa đo.** Bước UASTC + ETC1S cần `ktx` của KTX-Software (≥ 4.3) trên PATH; máy đo chưa có. Việc đo KTX2 tách thành [ticket 78](../../todo/78-ktx2-size-budget/spec.md); chạy lại `pnpm measure:3d` khi có `ktx`, bảng sẽ có thêm hàng "Meshopt + KTX2".

## Suy ra cho ngân sách

Ước tính từ hiệu số giữa các hàng, không phải số đo riêng từng phần:

- **Hình học sau Meshopt:** SheenChair giảm 0,79 MB, còn khoảng 0,35 MB cho 22 459 đỉnh (khoảng 16 byte mỗi đỉnh). SheenCloth còn khoảng 0,65 MB cho 58 081 đỉnh (khoảng 11 byte mỗi đỉnh). Sau gzip khoảng 6–12 byte mỗi đỉnh.
- **Texture sau WebP:** 7 ảnh của SheenChair (một ảnh 1024², một ảnh 1024×512, năm ảnh 512²) còn khoảng 0,43 MB; 5 ảnh của SheenCloth còn khoảng 0,13 MB.
- **Texture nặng hơn hình học khi chưa nén:** ở SheenChair, PNG chiếm khoảng 3/4 file và gzip gần như không giảm được. Nén texture đem lại phần giảm lớn nhất.
- Meshopt và WebP không đổi tên mesh hay material ở cả hai model, nên code đổi vải theo tên vẫn dùng được sau nén.
