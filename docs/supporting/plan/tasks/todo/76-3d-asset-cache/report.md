# Report 76

- **PR:**
- **Ngày merge:**

## Đã làm

- `src/pwa/runtime-caching.ts`: rule cho file `.glb`/`.ktx2` cùng domain (so đuôi trên `pathname`, không phân biệt hoa thường, bỏ qua query) vào cache `3d-assets`: `CacheFirst`, `CacheableResponsePlugin` chỉ lưu 200, `ExpirationPlugin` 10 mục và 30 ngày. Rule đứng trước `defaultCache`; `src/pwa/sw.ts` dùng danh sách này.
- Architecture "3D trong storefront": quy ước tên `<tên>-<hash>.<đuôi>` (8 ký tự hex đầu SHA-256 nội dung), cache và lưu ý Playwright; bỏ dòng "Hiện chưa làm".

## Lệch so với spec và rủi ro còn lại

- Thời hạn chọn 30 ngày (spec chỉ nói "giới hạn thời hạn"). Tên file có hash nên thời hạn chỉ để dọn model không còn dùng.
- Không bật `purgeOnQuotaError`: option này đăng ký callback cần `self` của service worker ngay lúc tạo, làm module không import được trong test. 10 mục × 2–4 MB vẫn xa hạn mức lưu trữ của trình duyệt.
- File 3D ở domain khác (CDN, image storage) vẫn theo `defaultCache`, đúng spec. Nếu sau này model nằm ở domain khác thì cần rule riêng.
- Repo chưa có file 3D nào; quy ước tên file chưa có công cụ kiểm tự động.
- Không precache file 3D vì `next.config.ts` đặt `additionalPrecacheEntries`, nên `@serwist/next` bỏ qua quét `public/`. Bỏ option đó sẽ làm mọi file trong `public/` (kể cả model) bị precache.

## Test cũ đã chạm

Không.

## Kiểm tra

- `pnpm exec vitest run src/pwa/runtime-caching.test.ts`: đỏ trước khi có module, xanh sau (6 test).
- `pnpm typecheck`, `pnpm exec eslint src/pwa`, `pnpm lint:boundaries`: xanh.
- `pnpm test`: 99 file, 682 test xanh.

## Acceptance criteria: chạy tay

1. Thêm tạm `public/models/probe-a1b2c3d4.glb` (200 000 byte ngẫu nhiên) và `probe-a1b2c3d4.ktx2`.
2. `NEXT_PUBLIC_SITE_URL=http://127.0.0.1:3000 API_ORIGIN=http://localhost:8080 NEXT_PUBLIC_API_MOCKING=false pnpm build`: xanh. `grep -c probe-a1b2c3d4 public/sw.js` ra `0`; manifest chỉ có `/~offline` ngoài `/_next/`.
3. `next start -p 3105`, script Playwright (Chromium): mở `/vi`, chờ service worker điều khiển trang, `fetch` model (200 000 byte), ghi đè file trên server thành 5 byte (`curl` xác nhận server trả 5 byte), `fetch` lần hai.
4. Kết quả: lần hai vẫn 200 000 byte (lấy từ cache, không qua mạng); cache `3d-assets` có `/models/probe-a1b2c3d4.glb`; cache `others` không có file 3D nào.
5. Xóa file thử.

## Đề xuất cho môi trường
