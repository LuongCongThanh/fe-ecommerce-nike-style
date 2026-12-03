import type { Address, AddressInput } from '@/app/[locale]/(shop)/(protected)/account/_lib/schemas/addresses/address-contract.schema';
import { AddressListSchema, AddressSchema } from '@/app/[locale]/(shop)/(protected)/account/_lib/schemas/addresses/address-contract.schema';
import { ENDPOINTS } from '@/shared/api/endpoints';
import { apiClient } from '@/shared/api/legacy/fetcher';
import { API_BASE_URL } from '@/shared/config/env';

// Re-export the account transport types under the storefront's existing names.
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
