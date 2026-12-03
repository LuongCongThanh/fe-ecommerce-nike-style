import type { Address, AddressInput } from '@/app/[locale]/(shop)/(protected)/account/_lib/schemas/addresses/address-contract.schema';
import { AddressListSchema, AddressSchema } from '@/app/[locale]/(shop)/(protected)/account/_lib/schemas/addresses/address-contract.schema';
import { ENDPOINTS } from '@/shared/api/endpoints';
import { API_BASE_URL } from '@/shared/api/legacy/base-url';
import { apiClient } from '@/shared/api/legacy/fetcher';

export async function getAddresses(): Promise<Address[]> {
  return apiClient.get<Address[]>(`${API_BASE_URL}${ENDPOINTS.addresses.list}`, undefined, { schema: AddressListSchema });
}

export async function createAddress(data: AddressInput): Promise<Address> {
  return apiClient.post<Address>(`${API_BASE_URL}${ENDPOINTS.addresses.list}`, data, { schema: AddressSchema });
}

export async function updateAddress(id: string, data: AddressInput): Promise<Address> {
  return apiClient.patch<Address>(`${API_BASE_URL}${ENDPOINTS.addresses.detail(id)}`, data, { schema: AddressSchema });
}

export async function deleteAddress(id: string): Promise<void> {
  await apiClient.delete<unknown>(`${API_BASE_URL}${ENDPOINTS.addresses.detail(id)}`);
}

export async function setDefaultAddress(id: string): Promise<Address[]> {
  return apiClient.post<Address[]>(`${API_BASE_URL}${ENDPOINTS.addresses.setDefault(id)}`, undefined, { schema: AddressListSchema });
}
