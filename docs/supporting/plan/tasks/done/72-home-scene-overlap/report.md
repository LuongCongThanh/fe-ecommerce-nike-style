# Report 72

- **PR:** #227
- **Ngày merge:** 2026-12-05

## Đã làm

- `clothMaterial.ts`: mép vải mờ dần vào nền. Vertex shader truyền toạ độ trên mặt phẳng (`vClothUv`), fragment shader nhân alpha với `clothEdgeFade` (mờ trong 22 % sát mỗi mép), material `transparent`, `depthWrite: false`. Phần sửa shader tách thành hàm thuần `patchClothShader`, `onBeforeCompile` chỉ gọi hàm này. `CLOTH_SIZE` là kích thước duy nhất của mặt phẳng, `HomeSceneCanvas` dùng lại.
- `src/styles/globals.css`: layer scene bắt đầu dưới header (`inset: 4rem 0 0`), nên vải không vẽ sau header trong suốt. Bỏ luật làm mờ ảnh mở màn: ảnh luôn hiện, vải nằm sau ảnh.
- Chú thích trong `HomeSceneCanvas.tsx`, `sceneJourney.ts` và mục 3D của architecture cập nhật theo hành vi mới.
- Test: `clothMaterial.test.ts` kiểm material trong suốt, shader có hàm mờ mép và nhân alpha, toạ độ mặt phẳng theo `CLOTH_SIZE`, và uniform thời gian dùng chung.

## Kiểm tra

- `pnpm lint`, `pnpm typecheck`, `pnpm test` (98 file, 674 test), `pnpm docs:check` xanh.
- `pnpm format:check` chỉ báo `.claude/settings.local.json`, file cá nhân bị git ignore, không thuộc repo.
- `pnpm build` chạy tay với `NEXT_PUBLIC_API_MOCKING=false` (giá trị `.env.local` bật MSW, build production từ chối): xanh.
- Ảnh chụp dev server, Chromium + SwiftShader, 1440×900, `data-home-scene="on"`, đầu từng phần 1–4 ở theme sáng và tối. Không có mép cứng hay góc vải; header không có vải phía sau; ảnh mở màn hiện rõ. Lưu bốn ảnh tiêu biểu trong folder này; bốn ảnh còn lại thêm sau review (xem dưới).

## Lệch so với spec và rủi ro còn lại

- **Lệch ADR 0006 có chủ ý:** ADR nói canvas thay ảnh mở màn; theo quyết định của người dùng, ảnh luôn hiện và vải nằm sau ảnh. [ADR 0007](../../../../../canonical/adr/0007-home-opening-image-stays-in-front.md) ghi lại quyết định này, ADR 0006 trỏ tới nó.
- `4rem` lặp lại chiều cao header (`h-16`); có chú thích trỏ tới `Header.tsx`. Đã sửa sau review: token `--header-height` dùng chung.
- E2E production không chạy lại trên máy này; CI của PR #227 chạy `Production browser (Chromium)` xanh.

## Sửa sau review

PR #229:

- `--header-height` trong `theme.css`, dùng chung cho `Header.tsx` và layer scene; không còn `4rem` lặp lại.
- Test: `clothMaterial.test.ts` lấy toạ độ từ `CLOTH_SIZE`; test `HomeScene` đổi tên cho đúng hành vi.

PR thứ hai, sau review #229:

- Đỉnh vải mờ dần trong 48 px CSS dưới đỉnh layer ngay trong shader (`clothTopFade`, uniform `uTopFade`), thay cho `mask-image` của #229: không thêm bước ghép lớp cho canvas, không cần tiền tố trình duyệt.
- Mép vải mờ trên cùng một khoảng 1,1 đơn vị scene ở cả bốn mép (trước là 22 % mỗi trục, mép trái phải rộng hơn trên dưới).
- Material ghi depth lại, nên chỗ các nếp gợn chồng nhau thì nếp gần che nếp xa.
- `--header-offset` (header + 1rem) thay `scroll-mt-20`, `top-20` và `5rem` ở các section trang chủ và trang sản phẩm; `SectionOpening` dùng `--header-height` thay `4rem`.
- [ADR 0007](../../../../../canonical/adr/0007-home-opening-image-stays-in-front.md) ghi quyết định ảnh mở màn luôn hiện; ADR 0006 trở về câu gốc và trỏ tới ADR 0007.
- E2E production kiểm ảnh mở màn hiện rõ và layer bắt đầu đúng ở đáy header khi scene chạy.
- Đủ 8 ảnh chụp 1440 px (sáng và tối, phần 1–4), chụp lại sau thay đổi shader; thay 4 ảnh cũ.
