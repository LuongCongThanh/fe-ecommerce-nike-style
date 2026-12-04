# Kiến trúc hiện tại

> **Tài liệu chính thống**: phải tuân theo khi viết code và xây tính năng.

Đối chiếu checkout ngày 27/11/2026. Migration module và các slice SSR (ticket 34–48) đã hoàn tất; [thiết kế ticket 16](../../supporting/plan/tasks/done/16-storefront-refactor-map/design.md) giữ bối cảnh lịch sử, [ADR 0001](../adr/0001-domain-modules-and-readable-names.md) giữ quyết định.

## Cấu trúc và dependency

| Vị trí                                          | Trách nhiệm                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| ----------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/app`                                       | Entry point Next.js và composition mỏng; screen code riêng route nằm trong `_lib/`                                                                                                                                                                                                                                                                                                                                                              |
| `src/providers`                                 | QueryClient, theme, provider dùng chung; mount session từ `(auth)/_lib/guard`                                                                                                                                                                                                                                                                                                                                                                   |
| `src/shared/api`                                | Client, contract sinh tự động, schema dùng chung ở `schemas/`, danh sách Endpoint `endpoints.ts`, `ApiError` ở `errors/api-error.ts`, và ở `legacy/` transport axios cũ `http.ts` cùng type mock `mock-product.ts` (xoá ở ticket 50–53); schema/hàm gọi API riêng route nằm trong `_lib/` của route sở hữu ([ADR 0004](../adr/0004-backend-code-shared-or-module.md), [ADR 0005](../adr/0005-one-endpoint-list-request-functions-in-routes.md)) |
| `src/shared`                                    | UI primitive và helper dùng xuyên nghiệp vụ                                                                                                                                                                                                                                                                                                                                                                                                     |
| `src/i18n`, `src/lang`, `src/styles`, `src/pwa` | Locale, bản dịch, giao diện và service worker                                                                                                                                                                                                                                                                                                                                                                                                   |
| `src/testing`, `e2e`                            | Helper kiểm thử, MSW (`src/testing/msw`) và browser journeys                                                                                                                                                                                                                                                                                                                                                                                    |

Route/layout phối hợp module; code chỉ dùng cho một route nằm trong `_lib/`; domain nhiều route dùng nằm trong `_lib` của route sở hữu (catalog ở `products/_lib/`, cart ở `cart/_lib/`, session ở `(auth)/_lib/guard/`); order keys/service cũng ở `products/_lib/`, wishlist ở `wishlist/_lib/`; không còn `src/modules`. Thư mục feature trong `_lib/<category>/` chỉ có khi category có từ 2 feature; route cần đăng nhập nằm trong `(shop)/(protected)/` với một layout `AuthGuard`; các trang `(auth)` dùng chung một `(auth)/_lib/` ([ADR 0003](../adr/0003-route-local-screen-code.md)). Module dùng shared và integration; shared/integration không import ngược module hoặc app. `src/features` đã được gỡ; module chỉ dùng public entry được cho phép, không deep import hay tạo barrel.

`pnpm lint` chạy ESLint boundary và `scripts/check-module-boundaries.ts`: kiểm entry theo consumer/file/symbol, dependency cycle, coverage manifest và ngoại lệ hết hạn. Ma trận chi tiết ở [ticket 18](../../supporting/plan/tasks/done/18-storefront-module-boundaries/boundaries.md), convention tại [rule map](../conventions/code-conventions.md).

Header và navigation của layout shop nằm ở `src/shared/components` (`Header`, `MobileNav`, `DesktopMegaMenu`) và `src/shared/hooks` (`useHeaderSearch`, `useMergeGuestDataOnLogin`). Đây là ngoại lệ của ADR 0003: chỉ năm file này (`SHOP_CHROME_FILES` trong `eslint.boundaries.mjs`) được import route `(shop)` và session `(auth)/_lib/guard`; footer và các trang lỗi, not-found, offline không phụ thuộc `src/app` nên nằm trong `src/shared/components`. Test dùng private source cùng owner; test khác module phải theo public/test entry cho phép.

## State và provider

| Dữ liệu                  | Owner                                     |
| ------------------------ | ----------------------------------------- |
| Server data/cache        | TanStack Query, query key theo module     |
| Shared client state      | Zustand cho session, cart, wishlist và UI |
| Form                     | React Hook Form và schema của chức năng   |
| Filter, sort, pagination | URL                                       |
| Tương tác cục bộ         | State của component                       |

Root mount `Providers` một lần; QueryClient browser được tạo bằng lazy state. Locale layout cấp messages, không mount lại session/query/theme. AuthRuntimeProvider đăng ký adapter với HTTP runtime rồi unregister khi cleanup; HTTP không import module auth.

Token hiện nằm trong memory; mock session không tự khôi phục sau F5. Không lưu token vào localStorage để che giới hạn. Session, Guest cart và merge thật thuộc [plan](../../supporting/plan/README.md#thứ-tự-thực-hiện).

## SSR public catalog

| Route dưới `/[locale]` | Phạm vi prefetch                                 |
| ---------------------- | ------------------------------------------------ |
| `/products`            | Danh sách và bộ lọc catalog                      |
| `/categories/[slug]`   | Cây danh mục và sản phẩm theo slug               |
| `/search`              | Kết quả theo query và page                       |
| `/products/[slug]`     | Sản phẩm và related products                     |
| `/home`                | Danh mục và sản phẩm mới nhất (phần Hàng có sẵn) |

Page dùng prefetch trong `(shop)/products/_lib/server/prefetchCatalog.ts`, QueryClient riêng từng request và `HydrationBoundary`; query key/shape dùng chung với hook browser. Chỉ dehydrate query thành công; query lỗi để client thử lại. Không ISR hoặc persistent cache.

Category ưu tiên slug từ path; slug lạ giữ UI không tìm thấy. Search rỗng không gọi Backend. PDP 404 giữ `null`; lỗi related không làm mất product, lựa chọn variant vẫn ở client. Transport chi tiết ở [client `/api/v1`](api-integration.md#client-apiv1).

## Locale, PWA và kiểm chứng

`next-intl` hỗ trợ `vi`/`en`; route động lấy locale từ proxy/request config. Root layout nằm trên `[locale]`, nên chưa chuyển sang `next/root-params`; không dùng setter static-render đã deprecated. `~offline` nằm ngoài locale, còn tiếng Việt và link `/vi`; metadata từng route cần kiểm riêng. Serwist chạy production (`src/pwa/sw.ts` → `public/sw.js`), tắt ở development; không hứa offline checkout.

MSW hỗ trợ flow chuyển tiếp khi bật mock. Playwright có HTTP catalog harness và cấu hình production Chromium; các slice SSR hiện có bằng chứng unit/HTTP-level, chưa có assertion production browser riêng cho SSR theo quyết định 26/11/2026. Không suy ra toàn bộ SSR/PWA đã được E2E xác minh.

## 3D trong storefront

- Trang chủ hiện không tải 3D: từ ticket 67 trang là DOM và ảnh tĩnh, mỗi section có một vùng ảnh `data-home-visual` để scene của ticket 69 thay vào. `hero3d/` (shader carousel cũ) chưa có consumer, giữ tới ticket 69; `useCanRender3D` (dynamic import `ssr: false`, idle/timer, fallback 2D) là gate cho scene sau này. PDP: chỉ dynamic import khi mount; chưa dùng `useCanRender3D`.
- Không import `three`/React Three từ route/layout chung. `drei` hiện chỉ ở PDP; không thêm HDR CDN dependency cho surface mới.
- DOM giữ link, focus, ARIA và autoplay; WebGL chỉ vẽ pixel. Reduced motion, poster và CTA phải hoạt động khi WebGL lỗi.
- Khi sửa scene, kiểm pause rAF ngoài viewport/tab ẩn, dispose texture/material và fallback 2D khi context lost. Ảnh DOM và canvas phải đồng bộ khi handover để không mất focus/feedback.
- Shader uniforms phải có khi ShaderMaterial khởi tạo; gán muộn có thể gây canvas đen. Không dùng backtick trong comment GLSL của TypeScript template literal; `active` là từ khóa GLSL dành riêng.
- Baseline lịch sử 30/08/2026: Chromium 390×844, CPU 4×, 1.6 Mbps/150 ms, trung vị 3 lần; LCP WebGL 1524 ms, tắt gate/reduced motion 1516 ms. Chưa đo lại; không coi là hiệu năng hiện tại. Rà animation cũ tại commit `30961c2`.

Các surface mới cần quyết định về gate/fallback; không tự mở rộng 3D sang grid, filter, cart, auth hoặc checkout. [ADR 0006](../adr/0006-home-scroll-driven-3d-page.md) (đề xuất, chờ spike ticket 68) mô tả scene toàn trang của trang chủ; chưa áp dụng cho code trước khi được chấp nhận. Visual contract ở [design](../../../DESIGN.md).
