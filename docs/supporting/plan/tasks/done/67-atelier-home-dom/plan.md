# Plan 67: Trang chủ atelier bằng HTML và ảnh

## Steps

1. `page.tsx` render 6 section theo thứ tự của [Trang chủ atelier](../../../../../canonical/business/atelier-home.md), giữ `prefetchHome()` và `HydrationBoundary`.
2. Component mới trong `home/_lib/components/`: `SectionOpening`, `SectionFabrics`, `SectionStyles`, `SectionTailoringProcess`, `SectionReadyToWear`, `SectionContact`, và `HomeVisual` (vùng ảnh tĩnh của từng section).
3. Phần 5 gộp nội dung `SectionFeaturedCategories` + `SectionNewArrivals` thành hai khối `h3` dưới một `h2`; giữ query, `QueryState`, skeleton, empty.
4. Phần 6 gộp liên hệ (placeholder "chờ cửa hàng cung cấp") và `NewsletterForm`.
5. Viết lại `src/lang/{vi,en}/home.json`: chỉ còn key đang dùng, hai ngôn ngữ cùng cấu trúc.
6. Xóa code chết, cập nhật `DESIGN.md` (Composition đang ship), e2e `home.spec.ts`; bỏ `hero-3d.spec.ts` vì carousel không còn.
7. Test component cho trang: thứ tự 6 section, anchor, CTA, không còn claim.

## Seams

- Anchor `id` ổn định: `opening`, `fabrics`, `styles`, `tailoring-process`, `ready-to-wear`, `contact`.
- Mỗi vùng ảnh có `data-home-visual="<id>"`: ticket 69 thay vùng này bằng scene mà không đổi DOM.
- `hero3d/` và `useCanRender3D` giữ nguyên, chưa có consumer tới ticket 69.

## Risks

- Bỏ `hero-3d.spec.ts` làm mất e2e của shader carousel; ticket 69 viết e2e cho scene mới.
- Copy vi/en do agent soạn, người dùng duyệt trong PR.
- Ảnh là ảnh tạm Pexels (`public/images/atelier/CREDITS.md`); không đặt cạnh câu chữ ngụ ý người trong ảnh là khách hàng.
