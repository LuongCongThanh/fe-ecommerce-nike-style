# Report 59: Cấu trúc route shop: `_lib` theo route và một layout bảo vệ

- **PR:** #199
- **Ngày merge:**

## Đã làm

- Hoàn tất đợt chuyển code màn hình của `cart`, `categories`, `checkout`, `home`, `products`, `search`, `wishlist` từ `src/modules` về `_lib` của route (phần làm dở trên branch, chưa commit trước Ticket này).
- Bỏ thư mục feature ở mọi category `_lib` chỉ có một feature (93 file đổi đường dẫn, gồm cả phần vào `(protected)`). Giữ cấp feature ở `account/_lib/*/{addresses,profile}`, `checkout/_lib/components/{checkout,success}`, `orders/_lib/components/{orders,detail,shared}`, `orders/_lib/queries/{orders,detail}`, `products/_lib/components/{detail,listing}`.
- `(shop)/(protected)/layout.tsx` (server component bọc `AuthGuard`) thay ba layout `'use client'` giống nhau; `account`, `checkout`, `orders` nằm trong group này.
- `checkout/page.tsx` thành server component (`await params`).
- ADR route-local thành `0003-route-local-screen-code.md`, ghi quy tắc thư mục feature và `(protected)`; ADR 0001 `superseded by ADR-0003`; cập nhật `AGENTS.md`, rule `project-structure`, `docs/canonical/architecture/README.md`, link trong `docs/supporting/research`.
- Allowlist `scripts/check-module-boundaries.ts` theo đường dẫn mới; một entry `AuthGuard` cho layout mới.

## Lệch so với spec và rủi ro còn lại

- Không lệch phạm vi.
- Bỏ một ký tự `đ` lỡ gõ vào cuối `(auth)/reset-password/[token]/page.tsx` trong phần làm dở (làm hỏng typecheck); file giống `dev`.
- Ticket 04 ghi đường dẫn cũ của `OrderStatusBadge`.

## Test cũ đã chạm

Chỉ đường dẫn import trong các test đã dời; không đổi nội dung kiểm tra.

## Kiểm tra

- `pnpm lint` (gồm boundary: 839 cạnh, 0 ngoại lệ), `pnpm typecheck`, `pnpm format:check`, `pnpm docs:check`, `pnpm check:no-msw`: pass.
- `pnpm test`: 129 file, 1375 test pass. `scripts/route-lib-structure.test.ts` được thử đỏ với một thư mục `cart/_lib/hooks/cart/`.
- `pnpm build` với env CI: pass; danh sách route không đổi.
- `pnpm exec playwright test --project=chromium --workers=1` local: 22/22 pass.

## Acceptance criteria: chạy tay

- Mở `/vi/checkout`, `/vi/orders`, `/vi/account/profile` khi chưa đăng nhập: chuyển tới đăng nhập (proxy và `AuthGuard`).

## Đề xuất cho môi trường

- Push từ một git worktree cần Ticket 63 trước khi bỏ được `--no-verify`.
