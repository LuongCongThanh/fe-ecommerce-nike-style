---
status: done
blocked-by: []
pr: 217
kind: ui
approved:
  files: []
  commands: []
retro-turns:
allow-test-changes: false
---

# Spec 67: Trang chủ atelier bằng HTML và ảnh

Branch: `feature/67-atelier-home-dom`

Part of: [Kế hoạch trang chủ 3D atelier](../../../initiatives/atelier-home-3d/map.md), giai đoạn 0.

## Problem Statement

Trang chủ hiện là cửa hàng bán lẻ chung: carousel áo, giày, túi tự chuyển; copy "Mua sắm thông minh, tiết kiệm hơn"; section "Vì sao chọn chúng tôi" có claim chưa có nguồn ("Đổi trả 30 ngày" trái với **Thời hạn yêu cầu trả hàng** 7 ngày trong GLOSSARY, "Hỗ trợ 24/7", "Chính hãng 100%"). Trang chưa có hai lối vào May đo và Hàng có sẵn, chưa có khu Phong cách như [Trang chủ atelier](../../../../../canonical/business/atelier-home.md) yêu cầu. Trang DOM này cũng là fallback của scene 3D sau này ([ADR 0006](../../../../../canonical/adr/0006-home-scroll-driven-3d-page.md)).

## Solution

Dựng lại `src/app/[locale]/(shop)/home/` theo 6 phần của [Trang chủ atelier](../../../../../canonical/business/atelier-home.md), toàn bộ bằng DOM, ảnh và motion Framer Motion hiện có:

1. **Mở màn**: một ảnh tĩnh (không carousel, không autoplay), tiêu đề Bộ vest May đo, hai nút "Khám phá may đo" (cuộn tới phần 4) và "Mua hàng có sẵn" (tới phần 5 hoặc `/products`).
2. **Vải & màu**: nội dung giới thiệu, không tên/thông số vải cụ thể.
3. **Phong cách**: ba thẻ Vintage, Hiện đại, Trẻ trung; nội dung biên tập tĩnh trong `src/lang/{vi,en}`; dẫn tới phần 4 hoặc phần 6.
4. **Quy trình may đo**: Tư vấn → Đo → Thử nháp → Thử hoàn thiện → Giao, chỉnh miễn phí 30 ngày sau giao. Không số ngày may, không giá phụ phí.
5. **Hàng có sẵn**: gộp Danh mục nổi bật và Hàng mới về hiện có, giữ dữ liệu catalog thật và SSR prefetch.
6. **Liên hệ và newsletter**: thông tin liên hệ cửa hàng; khi chưa có dữ liệu thật thì là placeholder ghi rõ "chờ cửa hàng cung cấp". Giữ `NewsletterForm`.

Mỗi section có anchor `id` ổn định và một vùng ảnh tĩnh riêng, để ticket 69 thay bằng scene mà không đổi DOM. Xóa `HeroCarousel` khỏi trang (giữ `hero3d/` và `useCanRender3D` cho tới ticket 69), xóa code chết: `FlashSaleBanner`, `CountdownTimer` (+ test), `useHomeFlashSaleCountdown`, `HeroBanner`, `SectionTestimonials`, `TestimonialCard`, `homeTestimonialsData`, `homeBenefitsData`, `homeHeroData` nếu không còn consumer. Ảnh dùng file có sẵn trong `public/images/`, có ghi chú chờ ảnh thật của cửa hàng.

## Acceptance criteria

- [ ] `/vi/home` và `/en/home` hiện đủ 6 phần theo thứ tự, copy song ngữ, dùng đúng thuật ngữ GLOSSARY (Bộ vest, May đo, Hàng có sẵn, Phong cách, Lần thử).
- [ ] Không còn "Đổi trả 30 ngày", "Hỗ trợ 24/7", "Chính hãng 100%" hay claim nào không có nguồn; không còn carousel tự chuyển.
- [ ] "Khám phá may đo" cuộn tới phần 4 bằng anchor, dùng được bằng bàn phím; "Mua hàng có sẵn" tới danh sách sản phẩm.
- [ ] Phần 5 vẫn SSR từ catalog thật; loading/empty/error giữ như hiện tại.
- [ ] Reduced motion: không có chuyển động trang trí; heading theo thứ tự h1 → h2; ảnh có alt.
- [ ] Không import `three`/R3F mới; trang không tải chunk three.js.
- [ ] Code chết liệt kê ở trên đã xóa, `pnpm lint:boundaries` không lỗi.
- [ ] Ảnh chụp desktop 1440 và mobile 390 đính kèm PR.
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm format:check`, `pnpm docs:check` xanh; `pnpm build` chạy tay vì đổi route.
