---
status: done
blocked-by: []
pr: 199
kind: refactor
approved:
  files: []
  commands: []
retro-turns:
allow-test-changes: true
---

# Spec 59: Cấu trúc route shop: `_lib` theo route và một layout bảo vệ

Branch: `chore/59-shop-route-structure`

Work Item: `P0-FND-SF-STRUCT` trong Phase 0 (workspace `docs/business-implementation/phases/phase-0.md`).

## Problem Statement

`dev` mới chuyển code màn hình của `account` và `orders` về `_lib` của route (#197). Bảy route shop còn lại (`cart`, `categories`, `checkout`, `home`, `products`, `search`, `wishlist`) vẫn để code chỉ một route dùng trong `src/modules`. Đợt chuyển còn lại đang làm dở, chưa commit, trên branch `chore/59-shop-route-structure` (khoảng 117 file: dời file, ADR route-local, rule `project-structure`, `docs/canonical/architecture/README.md`, `check-module-boundaries.ts`, `eslint.boundaries.mjs`, `vitest.config.ts`).

Bản review kiến trúc ngày 2026-12-02 chỉ ra ba chỗ chưa tối ưu trong cấu trúc của đợt đó:

1. `_lib/<category>/<feature>/` lặp tên route ở 16/33 thư mục, ví dụ `cart/_lib/components/cart/`, `checkout/_lib/queries/checkout/useCreateOrder`. Mỗi đường dẫn còn bị chép vào allowlist của `check-module-boundaries.ts`.
2. `account/layout.tsx`, `checkout/layout.tsx`, `orders/layout.tsx` giống hệt nhau (`'use client'` + `<AuthGuard>`). Danh sách route cần đăng nhập rải ở ba file, cộng thêm `PROTECTED_PATTERNS` trong `src/proxy.ts`.
3. `checkout/page.tsx` là `'use client'` chỉ để `use(params)`, trong khi các page khác là server component.

Ngoài ra `docs/canonical/adr/` trên `dev` đã có `0002-external-skills-byte-identical-to-upstream.md`, nên ADR route-local của đợt này không được dùng số 0002.

## Solution

Hoàn tất đợt chuyển đang dở trong cùng PR, áp ba quy tắc sau trước khi commit để mỗi file chỉ dời một lần:

- **Cấp feature chỉ có khi cần.** Trong `_lib/<category>/`, thư mục feature chỉ xuất hiện khi category đó chứa từ 2 feature trở lên. Tính theo từng category, không theo cả route. Kết quả: `account/_lib/*/{addresses,profile}/`, `checkout/_lib/components/{checkout,success}/`, `orders/_lib/components/{orders,detail,shared}/`, `orders/_lib/queries/{orders,detail}/`, `products/_lib/components/{detail,listing}/` giữ cấp feature; mọi category khác phẳng (ví dụ `cart/_lib/components/CartClient.tsx`, `checkout/_lib/hooks/useCheckoutForm.ts`, `products/_lib/hooks/useVariantSelection.ts`, `orders/_lib/utils/formatOrderDate.ts`, `home/_lib/components/hero3d/`).
- **Một layout bảo vệ.** Route group `src/app/[locale]/(shop)/(protected)/` chứa `account`, `checkout`, `orders` và một `layout.tsx` là server component bọc `<AuthGuard>`. Xoá ba layout cũ. URL không đổi. `PROTECTED_PATTERNS` trong `proxy.ts` giữ nguyên (lớp cookie phía server); một test đối chiếu giữ hai danh sách khớp nhau.
- **Page checkout là server component.** `checkout/page.tsx` dùng `await params` và render `CheckoutScreen`. `CheckoutScreen` giữ nguyên (nó sở hữu form dùng chung cho `CheckoutClient` và sidebar `OrderSummary`).
- **ADR.** Đặt ADR route-local là `docs/canonical/adr/0003-route-local-screen-code.md`, ghi thẳng hai quy tắc trên vào nội dung. `0001` đổi `status` thành `superseded by ADR-0003` (chỉ phần vị trí code màn hình). Sửa mọi link trỏ tới ADR route-local, kể cả trong workspace.

Cấu trúc đích đã duyệt trong phiên review (cây thư mục đầy đủ ở report review kiến trúc 2026-12-02).

## Acceptance criteria

- [ ] Code chỉ một route dùng của 9 route shop nằm trong `_lib` của route đó; `src/modules` chỉ còn code dùng chung. Không route nào import `_lib` của route khác; `src/modules`, `src/layouts`, `src/shared` không import `src/app`.
- [ ] Không còn thư mục feature duy nhất trong một category `_lib` (kiểm bằng script hoặc test, không chỉ bằng mắt).
- [ ] `account`, `checkout`, `orders` nằm dưới `(shop)/(protected)/`; chỉ có một `layout.tsx` gọi `AuthGuard`; URL `/vi|en/account/*`, `/checkout`, `/checkout/success`, `/orders`, `/orders/[id]` vẫn chạy và vẫn đòi đăng nhập.
- [ ] Test đối chiếu: mỗi route trong `(protected)` có pattern trong `PROTECTED_PATTERNS`, và ngược lại.
- [ ] `checkout/page.tsx` không còn `'use client'`.
- [ ] ADR route-local mang số 0003; không còn hai ADR cùng số; link không gãy (`lychee` của workspace xanh).
- [ ] Hành vi không đổi: test hiện có chỉ sửa đường dẫn import.
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm format:check`, boundary check xanh; Playwright dev chạy local (`--workers=1`) xanh.

## Kiểm tra

- `pnpm lint && pnpm typecheck && pnpm test && pnpm format:check`
- Boundary check của repo (`scripts/check-module-boundaries.ts`).
- `pnpm exec playwright test --workers=1` local (spec dev không chạy trên CI).

## Ghi chú/rủi ro

- Merge trước khi bắt đầu 50–53: các ticket đó sửa `account`, `checkout`, `orders` và sẽ conflict nếu thư mục dời giữa chừng.
- Ticket 04 ghi đường dẫn cũ (`src/features/orders/...`); khi làm 04 dùng `(protected)/orders/_lib/components/shared/OrderStatusBadge.tsx`.
- `pnpm dev` chèn một khối Next vào `AGENTS.md`; hoàn tác trước khi commit.
