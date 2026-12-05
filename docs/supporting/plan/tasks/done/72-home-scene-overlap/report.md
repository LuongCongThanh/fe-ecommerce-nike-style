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
- Ảnh chụp dev server, Chromium + SwiftShader, 1440×900, `data-home-scene="on"`, đầu từng phần 1–4 ở theme sáng và tối. Không có mép cứng hay góc vải; header không có vải phía sau; ảnh mở màn hiện rõ. Lưu bốn ảnh tiêu biểu trong folder này.

## Lệch so với spec và rủi ro còn lại

- **Lệch ADR 0006 có chủ ý:** ADR nói canvas thay ảnh mở màn; theo quyết định của người dùng, ảnh luôn hiện và vải nằm sau ảnh.
- `4rem` lặp lại chiều cao header (`h-16`); có chú thích trỏ tới `Header.tsx`. Đã sửa sau review: token `--header-height` dùng chung.
- E2E production không chạy lại trên máy này; CI của PR #227 chạy `Production browser (Chromium)` xanh.

## Sửa sau review

- `--header-height` trong `theme.css`, dùng chung cho `Header.tsx` và layer scene; không còn `4rem` lặp lại.
- Đỉnh layer scene mờ dần trong 3rem (`mask-image`), nên chỗ cắt dưới header trong suốt không thành vệt cứng.
- ADR 0006 ghi lại thay đổi: ảnh mở màn luôn hiện, canvas nằm sau ảnh.
- Test: `clothMaterial.test.ts` lấy toạ độ từ `CLOTH_SIZE`; test `HomeScene` đổi tên cho đúng hành vi.
