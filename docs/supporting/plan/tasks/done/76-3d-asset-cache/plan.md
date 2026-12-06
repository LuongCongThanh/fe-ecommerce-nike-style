# Plan 76: Cache riêng cho file 3D

## Bước

1. Test đỏ ở seam `runtimeCaching` (`src/pwa/runtime-caching.ts`): URL nào chọn rule nào, theo đúng cách router của Serwist chọn rule đầu tiên khớp.
2. Thêm rule `3d-assets` (cache first, 10 mục, 30 ngày tính từ lần dùng cuối, chỉ response 200) đặt trước `defaultCache`; `sw.ts` dùng danh sách này.
3. Build production với file `.glb`/`.ktx2` thử trong `public/models/`: kiểm `public/sw.js` không precache, và lần xem thứ hai lấy từ cache riêng.
4. Architecture: quy ước tên file kèm hash, bỏ dòng "Hiện chưa làm".

## Seam

- `runtimeCaching`: bắt được sai matcher (đuôi, khác domain, query) và sai thứ tự rule. Không bắt được hành vi của strategy trong trình duyệt; phần đó kiểm tay ở bước 3.

## Rủi ro

- `defaultCache` khác nhau giữa production và môi trường khác: test so với chính `defaultCache` thay vì tên cache cứng.
- Cache first giữ bản cũ nếu ghi đè file cùng tên: quy ước tên file kèm hash.
