# Plan 04: Nhãn trạng thái đơn hàng theo i18n

## Steps

1. `src/lang/vi/order.json`, `src/lang/en/order.json`: thêm `statusLabels` đủ 8 trạng thái; nhãn `vi` giữ đúng chữ cũ.
2. `OrderStatusBadge.tsx`: `STATUS_MAP` thành `STATUS_VARIANT: Record<StorefrontOrderStatus, variant>` giữ nguyên variant; nhãn lấy bằng `useTranslations('order.statusLabels')`.
3. `OrderStatusBadge.test.tsx` cạnh component: 8 trạng thái ở `vi`, một ca `en`, đối chiếu tập khóa `vi`/`en`.
4. Gate, report, PR.

## Lệch đường dẫn so với spec

Spec viết trước khi code chuyển vào route `_lib`: component nay ở `src/app/[locale]/(shop)/(protected)/orders/_lib/components/shared/`, helper render ở `src/testing/render.tsx`. Làm trên vị trí hiện tại, không đổi phạm vi.
