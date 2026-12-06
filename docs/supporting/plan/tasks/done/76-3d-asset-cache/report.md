# Report 76

- **PR:** #236
- **Ngày merge:** 2026-12-05 (PR #236); sửa sau review ở PR tiếp theo

## Đã làm

- `src/pwa/runtime-caching.ts`: rule cho file `.glb`/`.ktx2` cùng domain (so đuôi trên `pathname`, không phân biệt hoa thường, bỏ qua query) vào cache `3d-assets`: `CacheFirst`, `CacheableResponsePlugin` chỉ lưu 200, `ExpirationPlugin` 10 mục và 30 ngày, tính từ lần dùng cuối (`maxAgeFrom: 'last-used'`, như `defaultCache`; mặc định của Serwist là tính từ lúc tải). Rule đứng trước `defaultCache`; `src/pwa/sw.ts` dùng danh sách này.
- `src/pwa/asset-3d.ts`: một nơi giữ mẫu đuôi file 3D và tên cache; rule, `next.config.ts` và hai test cùng import.
- `next.config.ts`: `exclude` của Serwist bỏ `.glb`/`.ktx2` khỏi precache cả khi file được bundle từ `src/` (`/_next/static/media/`); giữ lại hai mục mặc định (`.map`, `manifest*.js`) vì đặt `exclude` sẽ thay mặc định.
- E2E production `e2e/production/pwa.spec.ts`: `context.route` trả model giả, `fetch` lần một, chờ file vào cache (Serwist ghi cache sau khi đã trả response), `fetch` lần hai: chỉ một request ra mạng và cache `3d-assets` có đúng file đó. Traceability thêm `SF-3D-02`.
- Architecture "3D trong storefront": quy ước tên `<tên>-<hash>.<đuôi>` (8 ký tự hex đầu SHA-256 nội dung), cache và lưu ý Playwright; bỏ dòng "Hiện chưa làm".

## Lệch so với spec và rủi ro còn lại

- Thời hạn chọn 30 ngày (spec chỉ nói "giới hạn thời hạn"). Tên file có hash nên thời hạn chỉ để dọn model không còn dùng.
- Không bật `purgeOnQuotaError`: option này đăng ký callback cần `self` của service worker ngay lúc tạo, làm module không import được trong test. 10 mục × 2–4 MB vẫn xa hạn mức lưu trữ của trình duyệt.
- File 3D ở domain khác (CDN, image storage) vẫn theo `defaultCache`, đúng spec. Nếu sau này model nằm ở domain khác thì cần rule riêng.
- Giới hạn 10 mục tính chung model và texture `.ktx2` rời. Model có texture nhúng trong `.glb` chiếm một mục; nếu sau này texture tách file thì xem lại giới hạn.
- Repo chưa có file 3D nào; quy ước tên file chưa có công cụ kiểm tự động.
- File trong `public/` không vào precache vì `next.config.ts` đặt `additionalPrecacheEntries` (`@serwist/next` bỏ qua quét `public/`); file bundle từ `src/` bị chặn bằng `exclude`.

## Test cũ đã chạm

Không.

## Kiểm tra

- `pnpm exec vitest run src/pwa/runtime-caching.test.ts`: đỏ trước khi có module, xanh sau (6 test).
- `pnpm typecheck`, `pnpm exec eslint src/pwa`, `pnpm lint:boundaries`: xanh.
- `pnpm test`: 99 file, 682 test xanh.
- Build production với env của CI (`API_ORIGIN=http://127.0.0.1:4011`, `NEXT_PUBLIC_SITE_URL=http://127.0.0.1:3101`), `pnpm check:no-msw`, `pnpm test:e2e:production`: 12 test xanh, gồm test cache 3D mới.
- Manifest precache trước và sau khi thêm `exclude`: cùng 100 mục, không có `.map`.
- `exclude` với file bundle thật: thêm tạm `new URL('./probe-bundle.glb', import.meta.url)` vào `ProductViewer3D.tsx`, build: file ra `/_next/static/media/probe-bundle.<hash>.glb` và không có trong `public/sw.js`. Đối chứng bỏ `ASSET_3D_FILE_PATTERN` khỏi `exclude`: file vào manifest. Đã hoàn tác.
- Sau review PR: `playwright test e2e/production/pwa.spec.ts --repeat-each=10`: 20/20 xanh; `public/sw.js` có `maxEntries:10,maxAgeSeconds:2592e3,maxAgeFrom:"last-used"` cho `3d-assets`.

## Acceptance criteria: chạy tay

1. Thêm tạm `public/models/probe-a1b2c3d4.glb` (200 000 byte ngẫu nhiên) và `probe-a1b2c3d4.ktx2`.
2. `NEXT_PUBLIC_SITE_URL=http://127.0.0.1:3000 API_ORIGIN=http://localhost:8080 NEXT_PUBLIC_API_MOCKING=false pnpm build`: xanh. `grep -c probe-a1b2c3d4 public/sw.js` ra `0`; manifest chỉ có `/~offline` ngoài `/_next/`.
3. `next start -p 3105`, script Playwright (Chromium): mở `/vi`, chờ service worker điều khiển trang, `fetch` model (200 000 byte), ghi đè file trên server thành 5 byte (`curl` xác nhận server trả 5 byte), `fetch` lần hai.
4. Kết quả: lần hai vẫn 200 000 byte (lấy từ cache, không qua mạng); cache `3d-assets` có `/models/probe-a1b2c3d4.glb`; cache `others` không có file 3D nào.
5. Xóa file thử.
