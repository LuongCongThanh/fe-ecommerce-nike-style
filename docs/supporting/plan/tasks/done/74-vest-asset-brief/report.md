# Report 74

- **PR:** #235
- **Giao việc:** người dùng giao trực tiếp ngày 2026-12-06 khi ticket đang `todo`.

## Đã làm

- `@gltf-transform/cli` 4.5.1 làm devDependency; lệnh `pnpm measure:3d` (`scripts/measure-3d-assets.ts`) đo dung lượng file và gzip ở các bước Gốc, Meshopt, Meshopt + WebP, Meshopt + KTX2 (khi có `ktx`), kèm extension cần decoder và kiểm tên mesh/material.
- Script chạy từng lệnh CLI, không dùng `optimize` (gộp mesh/material, mất tên). Meshopt chạy cuối mỗi nhánh: test tích hợp cho thấy bước WebP chạy sau Meshopt ghi lại file mà mất nén Meshopt.
- Đo SheenChair và SheenCloth (CC0, Khronos, commit `e124e8d`): [metric.md](metric.md).
- [Brief asset Bộ vest](../../../../research/3d/vest-asset-brief.md): phạm vi, tách file và tên mesh, bảng lựa chọn đổi mesh nào, UV, vật liệu, ngân sách dung lượng, định dạng giao, quyền sử dụng, tiêu chí nghiệm thu, phần chờ cửa hàng.

## Lệch so với spec

- **KTX2 chưa đo.** Máy đo không có KTX-Software; bản 4.4.2 tải về `~/.cache/ktx-software` nhưng không được chạy. Người dùng quyết định tách việc đo KTX2 thành [ticket 78](../../todo/78-ktx2-size-budget/spec.md). Ngân sách texture trong brief hiện dựa trên số WebP.
- Tiêu chí "ngân sách lấy từ số đo" đạt cho hình học (Meshopt) và texture WebP; phần KTX2 thuộc ticket 78.

## Test cũ đã chạm

Không có.

## Kiểm tra

- `vitest run scripts`: 25 file, 361 test xanh (24 test mới).
- `pnpm typecheck`, `pnpm docs:check`, `prettier --check` xanh. `scripts/**` nằm trong ignore của ESLint.

## Acceptance criteria

- [x] Brief đủ các mục ở Solution, ghi rõ phần chờ cửa hàng (mẫu vest, danh sách vải, ngân sách tiền).
- [x] Script đo chạy bằng một lệnh `pnpm`, ghi dung lượng trước/sau nén vào `metric.md`.
- [ ] Ngân sách dung lượng mỗi model trong brief lấy từ số đo: đạt cho Meshopt và WebP; KTX2 chuyển sang ticket 78.
- [x] `pnpm docs:check` và `prettier --check docs` xanh.
