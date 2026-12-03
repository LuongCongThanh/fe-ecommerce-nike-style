'use client';

import { useQueryClient } from '@tanstack/react-query';

import { createAddress, updateAddress } from '@/app/[locale]/(shop)/(protected)/account/_lib/api/address';
import { addressKeys } from '@/app/[locale]/(shop)/(protected)/account/_lib/queries/addresses/addressKeys';
import type { AddressInput } from '@/app/[locale]/(shop)/(protected)/account/_lib/schemas/addresses/address-contract.schema';
import { useApiMutation } from '@/shared/queries/useApiMutation';

/** Create when `id` is absent, update otherwise — one mutation for the add/edit form. */
export const useSaveAddress = () => {
  const qc = useQueryClient();
  return useApiMutation({
    mutationFn: async ({ id, data }: { id?: string; data: AddressInput }) => (id === undefined ? createAddress(data) : updateAddress(id, data)),
    successMessage: (_result, variables) => (variables.id === undefined ? 'Đã thêm địa chỉ' : 'Đã cập nhật địa chỉ'),
    errorFallback: 'Lưu địa chỉ thất bại. Vui lòng thử lại.',
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: addressKeys.list() });
    },
  });
};
