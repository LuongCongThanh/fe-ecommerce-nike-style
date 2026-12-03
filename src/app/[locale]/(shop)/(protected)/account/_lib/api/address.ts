import { apiClient } from '@/shared/api/client/fetcher';
import { ENDPOINTS } from '@/shared/api/endpoints';
import type { Address, AddressInput } from '@/shared/api/schemas/address/address.schema';
import { AddressListSchema, AddressSchema } from '@/shared/api/schemas/address/address.schema';
import { API_BASE_URL } from '@/shared/lib/env';

// Domain type lives once in `@/shared/api/schemas/address`; re-exported under the storefront's existing
// `StorefrontAddress*` names. See `orders.ts` for why (same convention, same reasoning).
export type StorefrontAddress = Address;
export type StorefrontAddressInput = AddressInput;

export async function getAddresses(): Promise<StorefrontAddress[]> {
  return apiClient.get<StorefrontAddress[]>(`${API_BASE_URL}${ENDPOINTS.addresses.list}`, undefined, { schema: AddressListSchema });
}

export async function createAddress(data: StorefrontAddressInput): Promise<StorefrontAddress> {
  return apiClient.post<StorefrontAddress>(`${API_BASE_URL}${ENDPOINTS.addresses.list}`, data, { schema: AddressSchema });
}

export async function updateAddress(id: string, data: StorefrontAddressInput): Promise<StorefrontAddress> {
  return apiClient.patch<StorefrontAddress>(`${API_BASE_URL}${ENDPOINTS.addresses.detail(id)}`, data, { schema: AddressSchema });
}

export async function deleteAddress(id: string): Promise<void> {
  await apiClient.delete<unknown>(`${API_BASE_URL}${ENDPOINTS.addresses.detail(id)}`);
}

export async function setDefaultAddress(id: string): Promise<StorefrontAddress[]> {
  return apiClient.post<StorefrontAddress[]>(`${API_BASE_URL}${ENDPOINTS.addresses.setDefault(id)}`, undefined, { schema: AddressListSchema });
}
