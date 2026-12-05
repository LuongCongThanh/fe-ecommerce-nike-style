# Plan 72: Scene vải trang chủ không đè lên header và nội dung

Viết khi bắt đầu, sau khi người dùng báo trang chủ 3D "bị đè" (2026-12-05).

## Steps

1. `clothMaterial.ts`: tính toạ độ trên mặt phẳng (`vClothUv`) trong vertex shader; alpha của vải mờ dần trong 22 % sát mỗi mép (`clothEdgeFade`); material `transparent`, không ghi depth. Kích thước mặt phẳng là một hằng số `CLOTH_SIZE` dùng chung với `HomeSceneCanvas`.
2. `globals.css`: layer bắt đầu dưới header (`inset: 4rem 0 0`, header là `h-16`). Sau review: token `--header-height` dùng chung (#229).
3. Ảnh mở màn luôn hiện (quyết định của người dùng sau bản sửa đầu): bỏ luật ẩn ảnh; vải nằm sau ảnh.
4. Test: patch shader tách thành hàm thuần `patchClothShader`, có unit test.
5. Ảnh chụp 1440 px theme sáng và tối, phần 1–4; architecture; `report.md`; PR.

## Seams

- Gate, handover (`data-home-scene`), dừng vẽ và fallback DOM không đổi.
- DOM của ticket 67 không đổi.

## Risks

- Vải trong suốt cần thứ tự vẽ đúng: chỉ có một mesh, nên không có xung đột sắp xếp.
- Header đổi chiều cao thì `4rem` lệch: ghi chú trỏ tới `Header.tsx` ngay tại CSS.
