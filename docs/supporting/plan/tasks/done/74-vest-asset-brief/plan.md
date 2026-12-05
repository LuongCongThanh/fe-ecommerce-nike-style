# Plan 74: Brief asset Bộ vest và đo model nén

Người dùng giao trực tiếp ticket này ngày 2026-12-06 (ticket đang `todo`, coi lời giao là bước duyệt của người).

## Các bước

1. Thêm `@gltf-transform/cli` 4.5.1 làm devDependency (phiên bản cố định theo `saveExact`).
2. Script `scripts/measure-3d-assets.ts`, chạy bằng `pnpm measure:3d [file.glb|file.gltf ...] [--out file.md]`:
   - Không có file nào: tải hai model mẫu CC0 của Khronos ở commit cố định (SheenChair, SheenCloth) vào `.cache/3d-samples/` (bỏ qua trong git).
   - Mỗi model chạy các bước riêng của CLI, không dùng `optimize` (nó gộp mesh và material, làm mất tên mà Trình thiết kế 3D cần): `copy` → `meshopt` → hoặc `uastc` (normal, occlusion, metallicRoughness; level 4, RDO, lambda 4 như `optimize`) rồi `etc1s` cho texture còn lại, hoặc `webp`.
   - Ghi bảng Markdown: dung lượng file, dung lượng gzip, extension cần decoder, tên mesh/material có giữ nguyên không.
   - KTX2 cần `ktx` (KTX-Software ≥ 4.3) trên PATH. Không có thì bỏ cột KTX2 và ghi rõ trong output.
3. Test `scripts/measure-3d-assets.test.ts`: đọc args, chọn bước nén, đọc JSON trong GLB, render bảng; một test tích hợp chạy CLI thật trên một GLB nhỏ tự dựng (meshopt + webp).
4. Chạy đo, ghi `metric.md`.
5. Brief `docs/supporting/research/3d/vest-asset-brief.md` theo Solution của spec; ngân sách dung lượng lấy từ số đo.
6. Cập nhật index nghiên cứu, link từ business doc và report ticket 73 nếu cần; `report.md`.

## Seam

- Script là tooling, không đụng `src/`. Hàm thuần (args, bước nén, đọc GLB, render bảng) tách khỏi phần gọi CLI và tải file để test không cần mạng.
- CLI được gọi bằng `process.execPath` + đường dẫn `bin/cli.js` để chạy giống nhau trên Windows (job Tooling tests).

## Rủi ro

- `ktx` không có trên máy hoặc CI: số KTX2 chưa đo được; brief ghi ngân sách theo số đo hiện có và đánh dấu phần chờ đo KTX2.
- Tải model mẫu cần mạng; test không tải gì.
- Model mẫu không phải Bộ vest: số đo chỉ cho tỉ lệ giảm theo loại dữ liệu (hình học, texture), ngân sách cuối đặt lại khi có model thật.
