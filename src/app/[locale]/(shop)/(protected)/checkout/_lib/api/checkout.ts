import { ENDPOINTS } from '@/shared/api/endpoints';
import { API_BASE_URL } from '@/shared/api/legacy/base-url';
import { apiClient } from '@/shared/api/legacy/fetcher';
import type { CartItem } from '@/shared/api/schemas/cart.schema';

/** Same wire shape as CartItem (glossary.md) — a Reservation holds the exact SKU/quantity pairs the Cart had at Checkout start. */
export type ReservationItem = CartItem;

export interface Reservation {
  reservationId: string;
  expiresAt: string;
}

/** Reservation (glossary.md) — created only at Checkout start, not add-to-cart; holds `available` stock until it expires or is committed by a successful Place Order. */
export async function createReservation(items: ReservationItem[]): Promise<Reservation> {
  return apiClient.post<Reservation>(`${API_BASE_URL}${ENDPOINTS.checkout.reservations}`, { items });
}
