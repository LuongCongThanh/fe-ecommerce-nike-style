# Kiến trúc hiện tại

> **Tài liệu chính thống**: phải tuân theo khi viết code và xây tính năng.

Đối chiếu checkout ngày 27/11/2026; phần cấu trúc, ranh giới và 3D đối chiếu lại ngày 06/12/2026. Migration và các slice SSR (ticket 34–48) đã hoàn tất. Vị trí code theo [ADR 0003](../adr/0003-route-local-screen-code.md), [ADR 0004](../adr/0004-backend-code-shared-or-module.md) và [ADR 0005](../adr/0005-one-endpoint-list-request-functions-in-routes.md); [ADR 0001](../adr/0001-domain-modules-and-readable-names.md) và [thiết kế ticket 16](../../supporting/plan/tasks/done/16-storefront-refactor-map/design.md) chỉ còn là bối cảnh lịch sử.

## Cấu trúc và dependency

| Vị trí                                          | Trách nhiệm                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| ----------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/app`                                       | Entry point Next.js và composition mỏng; screen code riêng route nằm trong `_lib/`                                                                                                                                                                                                                                                                                                                                                              |
| `src/providers`                                 | QueryClient, theme, provider dùng chung; mount session từ `(auth)/_lib/guard`                                                                                                                                                                                                                                                                                                                                                                   |
| `src/shared/api`                                | Client, contract sinh tự động, schema dùng chung ở `schemas/`, danh sách Endpoint `endpoints.ts`, `ApiError` ở `errors/api-error.ts`, và ở `legacy/` transport axios cũ `http.ts` cùng type mock `mock-product.ts` (xoá ở ticket 50–53); schema/hàm gọi API riêng route nằm trong `_lib/` của route sở hữu ([ADR 0004](../adr/0004-backend-code-shared-or-module.md), [ADR 0005](../adr/0005-one-endpoint-list-request-functions-in-routes.md)) |
| `src/shared`                                    | UI primitive và helper dùng xuyên nghiệp vụ                                                                                                                                                                                                                                                                                                                                                                                                     |
| `src/i18n`, `src/lang`, `src/styles`, `src/pwa` | Locale, bản dịch, giao diện và service worker                                                                                                                                                                                                                                                                                                                                                                                                   |
| `src/testing`, `e2e`                            | Helper kiểm thử, MSW (`src/testing/msw`) và browser journeys                                                                                                                                                                                                                                                                                                                                                                                    |

Code chỉ dùng cho một route nằm trong `_lib/`; domain nhiều route dùng nằm trong `_lib` của route sở hữu (catalog ở `products/_lib/`, cart ở `cart/_lib/`, session ở `(auth)/_lib/guard/`); order keys/service cũng ở `products/_lib/`, wishlist ở `wishlist/_lib/`; không còn `src/modules`. Thư mục feature trong `_lib/<category>/` chỉ có khi category có từ 2 feature; route cần đăng nhập nằm trong `(shop)/(protected)/` với một layout `AuthGuard`; các trang `(auth)` dùng chung một `(auth)/_lib/` ([ADR 0003](../adr/0003-route-local-screen-code.md)). Chiều phụ thuộc là `src/app` và `src/providers` → `src/shared`; `src/shared` không import `src/app` hay `src/providers` (trừ ngoại lệ shop chrome bên dưới). Không còn `src/modules`, `src/features`, `src/integrations` hay `src/layouts`. Route khác import thẳng file trong `_lib` của route sở hữu domain; đó là quy ước, không có danh sách public entry. Không tạo barrel `index.ts`.

`pnpm lint` chạy ESLint boundary (`eslint.boundaries.mjs`: zone giữa các route group, giữa `src/shared` và `src/app`) và `scripts/check-module-boundaries.ts`: chiều phụ thuộc giữa các thư mục gốc của `src/`, import không resolve được, thư mục gốc mới chưa đăng ký và coverage manifest. Cơ chế ma trận public entry (consumer + file + symbol) vẫn còn trong script nhưng danh sách rỗng (`PUBLIC_ENTRIES`, `DOMAIN_MODULES`) vì không còn module nghiệp vụ. Convention tại [rule map](../conventions/code-conventions.md).

Header và navigation của layout shop nằm ở `src/shared/components` (`Header`, `MobileNav`, `DesktopMegaMenu`) và `src/shared/hooks` (`useHeaderSearch`, `useMergeGuestDataOnLogin`). Đây là ngoại lệ của ADR 0003: chỉ năm file này (`SHOP_CHROME_FILES` trong `eslint.boundaries.mjs`) được import route `(shop)` và session `(auth)/_lib/guard`; footer và các trang lỗi, not-found, offline không phụ thuộc `src/app` nên nằm trong `src/shared/components`. Plugin `boundaries` bỏ qua file test (`boundaries/ignore` trong `eslint.config.mjs`); `scripts/check-module-boundaries.ts` vẫn kiểm chiều phụ thuộc của test, trừ ngoại lệ test của shop chrome ở ADR 0003.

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

- Trang chủ là surface 3D toàn trang theo [ADR 0006](../adr/0006-home-scroll-driven-3d-page.md) (ticket 69). `home/_lib/components/scene/`: `HomeScene` là gate (`useCanRender3D` tier `full` + media query `(min-width: 1024px) and (pointer: fine)` theo dõi khi đổi kích thước, dynamic import `ssr: false`); `HomeSceneCanvas` là canvas R3F cố định phía sau trang; `sceneJourney.ts` giữ keyframe của phần 1–4 và quy tắc dừng/mờ dạng hàm thuần; `clothMaterial.ts` là vải trừu tượng (`MeshPhysicalMaterial` có sheen, gợn trong vertex shader). Thiếu bất kỳ điều kiện nào thì trang là DOM và ảnh của ticket 67. PDP (hiện tại): `ProductViewer3D` chỉ dynamic import khi mount, chưa dùng `useCanRender3D`. Trình thiết kế 3D theo [ADR 0008](../adr/0008-3d-is-the-main-storefront-experience.md) sẽ dùng chung gate (chuyển `useCanRender3D` ra khỏi `home/_lib`), tự tải model ở tier `full`, nút "Xem 3D" ở trường hợp còn lại; tải model bằng `GLTFLoader` trực tiếp, không qua `useGLTF` (cache của drei giữ model sau khi đóng, Draco mặc định lấy decoder từ CDN; [report ticket 73](../../supporting/plan/tasks/done/73-pdp-3d-viewer-prototype/report.md)).
- Lớp: khi scene bật, `html[data-home-scene]` cho `main` một stacking context; layer `z-index: -1` nằm trong đó, dưới mọi nội dung, `pointer-events: none` cả ở canvas (wrapper của R3F mặc định nhận pointer), `aria-hidden`. Sau frame đầu tiên (`data-home-scene="on"`) phần 1–4 trong suốt hoặc trong mờ; ảnh mở màn luôn hiện, vải nằm sau ảnh ([ADR 0007](../adr/0007-home-opening-image-stays-in-front.md), ticket 72). Layer bắt đầu dưới header (`--header-height`); mép vải mờ dần vào nền, và vải hiện dần dưới đỉnh layer (`clothTopFade` trong shader). CSS ở `src/styles/globals.css`.
- Scene dừng vẽ (`frameloop="never"`) khi phần Hàng có sẵn chạm đỉnh viewport và khi tab ẩn; layer mờ dần trong viewport cuối trước mốc đó. Mất WebGL context thì gỡ scene, về DOM tới hết lượt truy cập. Màu nền đọc từ token (`--color-background`, `--color-surface-inverse`) mỗi khi đổi theme.
- Chuyển động theo cuộn: hiện `HomeScene` đọc tiến độ cuộn bằng `useScroll` của Framer Motion. [ADR 0009](../adr/0009-scroll-motion-gsap-and-lenis.md) chuyển các trang có scene sang GSAP ScrollTrigger (qua `useGSAP`, `gsap.matchMedia`) và Lenis cuộn cửa sổ, chung nhịp với GSAP ticker; chưa triển khai. Framer Motion giữ chuyển động giao diện (`Reveal`, hover, dialog, toast).
- Không import `three`/React Three từ route/layout chung. `drei` hiện chỉ ở PDP; không thêm HDR CDN dependency cho surface mới.
- DOM giữ link, focus, ARIA và autoplay; WebGL chỉ vẽ pixel. Reduced motion, poster và CTA phải hoạt động khi WebGL lỗi.
- Khi sửa scene, kiểm pause rAF ngoài viewport/tab ẩn, dispose texture/material và fallback 2D khi context lost. Ảnh DOM và canvas phải đồng bộ khi handover để không mất focus/feedback.
- Object three.js của scene do ref sở hữu và được tạo trong layout effect, thay đổi theo frame đi qua `state` của `useFrame`: React Compiler cấm sửa giá trị lấy từ `useMemo`/`useThree`. Không dùng backtick trong comment GLSL của TypeScript template literal; `active` là từ khóa GLSL dành riêng.
- Số đo hiện tại và ngưỡng: [metric ticket 69](../../supporting/plan/tasks/done/69-home-scroll-fabric-scene/metric.md), ngưỡng từ [report ticket 68](../../supporting/plan/tasks/done/68-home-scroll-scene-spike/report.md#đề-xuất-cho-ticket-69). Baseline mobile 30/08/2026 (carousel cũ, LCP 1524 ms) không còn so sánh được.

- Service worker: file `.glb`/`.ktx2` cùng domain vào cache riêng `3d-assets` (cache first, tối đa 10 mục, 30 ngày tính từ lần dùng cuối; khi đầy thì xóa file lâu không dùng nhất trước; chỉ lưu response 200), đặt trước `defaultCache` trong [`src/pwa/runtime-caching.ts`](../../../src/pwa/runtime-caching.ts) theo [ADR 0008](../adr/0008-3d-is-the-main-storefront-experience.md); file khác vẫn theo `defaultCache`. Không precache file 3D. Quy ước tên file: `<tên>-<hash>.<đuôi>`, `hash` là 8 ký tự hex đầu của SHA-256 nội dung file (ví dụ `vest-classic-3f9a1c2e.glb`). Sửa model hoặc texture thì đổi tên theo hash mới và sửa chỗ tham chiếu; không ghi đè file cùng tên, vì khách đã lưu bản cũ sẽ không tải lại. Service worker tự fetch thay trang, nên test lỗi tải model trong Playwright phải chặn service worker.

Phạm vi 3D theo [ADR 0008](../adr/0008-3d-is-the-main-storefront-experience.md): scene toàn trang theo scroll ([ADR 0006](../adr/0006-home-scroll-driven-3d-page.md)) ở trang chủ, các trang nội dung và phần đầu trang danh sách; Trình thiết kế 3D ở PDP. Không tự mở rộng 3D sang grid, filter, cart, wishlist, auth, checkout, tài khoản hoặc đơn hàng; surface khác cần quyết định về gate/fallback. Visual contract ở [design](../../../DESIGN.md).
