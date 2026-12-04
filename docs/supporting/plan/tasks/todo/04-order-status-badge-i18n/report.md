# Report 04

- **PR:** #220
- **Ngày merge:**

## Đã làm

- `src/lang/vi/order.json`, `src/lang/en/order.json`: thêm `statusLabels` cho 8 trạng thái. Nhãn `vi` giữ đúng chữ cũ; nhãn `en`: Pending confirmation, Processing, Packed, Shipped, Delivered, Cancelled, Return requested, Returned.
- `OrderStatusBadge.tsx`: `STATUS_MAP` thành `STATUS_VARIANT: Record<StorefrontOrderStatus, …>`, giữ y variant cũ; nhãn lấy bằng `useTranslations('order.statusLabels')`. Không còn chuỗi tiếng Việt trong component.
- `OrderStatusBadge.test.tsx` (mới, cạnh component): 8 trạng thái ở `vi` qua `renderWithProviders`, một ca `en` qua `NextIntlClientProvider` nạp `src/lang/en/order.json`, một test đối chiếu tập khóa `statusLabels` của `vi`, `en` với danh sách trạng thái.

## Lệch so với spec và rủi ro còn lại

- Đường dẫn trong spec đã cũ: component nay ở `src/app/[locale]/(shop)/(protected)/orders/_lib/components/shared/`, helper render ở `src/testing/render.tsx`. Làm trên vị trí hiện tại, phạm vi không đổi.
- Thêm trạng thái vào `StorefrontOrderStatus` mà thiếu nhãn: `STATUS_VARIANT` và bảng nhãn mong đợi trong test (cùng kiểu `Record<StorefrontOrderStatus, …>`) làm `pnpm typecheck` đỏ; test đối chiếu khóa đỏ nếu JSON thiếu nhãn.
- Chỉ vá badge; các chuỗi cứng khác của `OrdersClient`, `OrderDetailClient` vẫn ngoài phạm vi.

## Test cũ đã chạm

Không. `OrdersClient.test.tsx`, `OrderDetailClient.test.tsx` chạy nguyên trạng và xanh.

## Kiểm tra

- `pnpm lint` (boundaries: 829 cạnh, 0 ngoại lệ), `pnpm typecheck`, `pnpm format:check`: xanh.
- `pnpm test`: 95 file, 636 test xanh; riêng `OrderStatusBadge.test.tsx` 10 test.

## Acceptance criteria: chạy tay

- [x] Không còn chuỗi tiếng Việt cứng trong `OrderStatusBadge`.
- [x] 8 trạng thái đúng chữ `vi`; `en` hiển thị nhãn tiếng Anh (test một trạng thái và đối chiếu đủ khóa).
- [x] Variant giữ nguyên; không thêm biến thể, màu hay hex.
- [x] Test đối chiếu khóa xanh; thiếu nhãn khi thêm trạng thái làm typecheck hoặc test đỏ.
- [x] Test `OrdersClient`, `OrderDetailClient` xanh, không sửa.
- [x] Lint, typecheck, test, format xanh.

## Đề xuất cho môi trường
