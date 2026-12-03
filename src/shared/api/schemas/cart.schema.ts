import { z } from 'zod';

/** Shared by Cart and Checkout. A Cart line references a SKU, never a Product + loose Color/Size. */
export const CartItemSchema = z.object({
  skuId: z.string(),
  quantity: z.number().int().min(1),
});

export type CartItem = z.infer<typeof CartItemSchema>;
