# Report 67

- **PR:** #217
- **Ngày merge:** 2026-12-04

## Đã làm

- `/[locale]/home` dựng lại theo 6 phần của [Trang chủ atelier](../../../../../canonical/business/atelier-home.md), toàn bộ DOM và ảnh tĩnh: `SectionOpening`, `SectionFabrics`, `SectionStyles`, `SectionTailoringProcess`, `SectionReadyToWear`, `SectionContact`. Anchor ổn định `opening`, `fabrics`, `styles`, `tailoring-process`, `ready-to-wear`, `contact`; mỗi section có vùng ảnh `data-home-visual="<id>"` (`HomeVisual`) để ticket 69 thay bằng scene.
- Mở màn: một ảnh `priority`, `h1`, "Khám phá may đo" là link anchor `#tailoring-process` (dùng được bằng bàn phím), "Mua hàng có sẵn" tới `/products`. Không carousel, không autoplay.
- Phần 5 gộp Danh mục và Hàng mới về dưới một `h2`, hai khối `h3`; giữ query key của `prefetchHome`, `QueryState`, skeleton, empty.
- Phần 6: liên hệ ghi rõ "Chờ cửa hàng cung cấp", giữ `NewsletterForm`.
- `src/lang/{vi,en}/home.json` viết lại, chỉ còn key đang dùng, cùng cấu trúc hai ngôn ngữ.
- Xóa: `HeroCarousel`, `SectionHero`, `TrustBadgeList`, `SectionEditorialCollection`, `SectionWhyChooseUs`, `SectionFeaturedCategories`, `SectionNewArrivals`, `SectionNewsletter`, `FlashSaleBanner`, `CountdownTimer` (+ test), `useHomeFlashSaleCountdown`, `HeroBanner`, `SectionTestimonials`, `TestimonialCard`, `motion.ts`, `home.types.ts`, `homeTestimonialsData`, `homeBenefitsData`, `homeHeroData`. `home-content.ts` chỉ còn `placeholderImage`.
- Giữ `hero3d/` và `useCanRender3D` như spec (chưa có consumer tới ticket 69).
- `CategoryCard`: ảnh thành trang trí (`alt=""`) vì tên danh mục đã là chữ trong link; trước đó tên link bị đọc hai lần.
- `DESIGN.md` (Composition đang ship) và `docs/canonical/architecture/README.md` (3D trong storefront, bảng prefetch) cập nhật theo trang mới.

## Lệch so với spec và rủi ro còn lại

- `e2e/hero-3d.spec.ts` đã xóa: nó kiểm shader của carousel, carousel không còn. Ticket 69 viết e2e cho scene mới.
- Footer dùng chung (`src/shared/components`) vẫn có câu "Hàng ngàn sản phẩm chính hãng" — claim chưa có nguồn hiện trên mọi trang, kể cả trang chủ. Ngoài phạm vi route `home`; nên mở ticket riêng.
- `Reveal` (dùng chung) gây cảnh báo hydration mismatch khi bật reduced motion: server render `opacity: 0`, client bắt đầu ở `opacity: 1`. Có từ trước ticket này; nội dung vẫn hiện đủ. Sửa cần đổi test hiện có của `Reveal` (`allow-test-changes: false`), nên để ticket riêng.
- Copy vi/en do agent soạn, cần người duyệt trong PR. Ảnh là ảnh tạm Pexels (`public/images/atelier/CREDITS.md`); `fabric-close-up.jpg` chỉ làm nền, không gắn tên vải.
- Danh mục ở phần 5 dùng ảnh placeholder `placehold.co` như trước (API chưa có ảnh danh mục).

## Test cũ đã chạm

- Xóa `CountdownTimer.test.tsx` cùng component (code chết theo spec).
- `e2e/home.spec.ts` viết lại cho CTA mới; `e2e/hero-3d.spec.ts` xóa (xem trên).

## Kiểm tra

- `pnpm lint` (gồm `lint:boundaries`: 824 cạnh, 0 ngoại lệ): xanh.
- `pnpm typecheck`: xanh.
- `pnpm test`: 94 file, 626 test xanh; test mới `atelierHome.test.tsx` (thứ tự section, anchor, heading, CTA, thẻ Phong cách, 5 bước, catalog thật và empty, liên hệ chờ, không claim ở vi/en).
- `pnpm docs:check`: xanh.
- `pnpm format:check`: lỗi ở 16 file skill trong `.agents/skills/` và `.github/skills/`, giống hệt `origin/dev`, không phải file của ticket này. Các file của ticket đã chạy Prettier.
- `pnpm build` (với `NEXT_PUBLIC_API_MOCKING=false`, vì `.env.local` bật mock): xanh.
- `pnpm test:e2e` **chưa chạy**: cổng 3000 đang có dev server khác, Playwright không khởi được server riêng (`reuseExistingServer: false`).

## Acceptance criteria: chạy tay

Trên dev server `http://localhost:3000`, Chromium:

- `/vi/home` và `/en/home`: đủ 6 section đúng thứ tự, 1 `h1`, 5 `h2`, mọi ảnh có `alt`.
- 1440×900 và 390×844: không tràn ngang. Ảnh: [desktop 1440](home-desktop-1440.jpg), [mobile 390](home-mobile-390.jpg).
- Focus "Khám phá may đo" + Enter: URL thành `#tailoring-process`, heading phần 4 nằm trong viewport (top 176 px, không bị header che).
- Không request nào tới chunk three.js / `hero3d` khi tải trang.
- Reduced motion (`/en/home`): mọi section hiện ngay, không chuyển động; có cảnh báo hydration của `Reveal` như ghi ở trên.

## Đề xuất cho môi trường
