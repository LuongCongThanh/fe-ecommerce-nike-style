import { z } from 'zod';

import type { AddressInput } from '@/app/[locale]/(shop)/(protected)/account/_lib/schemas/addresses/address-contract.schema';
import { VIETNAM_PHONE_REGEX } from '@/shared/utils/phone';

/**
 * The address-book form: the fields of {@link AddressInput} with validation and Vietnamese copy. `satisfies`
 * keeps the form in step with the Backend shape: a field the Backend adds or retypes fails to compile here.
 */
export const addressFormSchema = z.object({
  fullName: z.string().min(2, 'Họ tên phải có ít nhất 2 ký tự'),
  phone: z.string().regex(VIETNAM_PHONE_REGEX, 'Số điện thoại không hợp lệ (VD: 0912345678)'),
  province: z.string().min(1, 'Vui lòng nhập tỉnh/thành phố'),
  district: z.string().min(1, 'Vui lòng nhập quận/huyện'),
  ward: z.string().min(1, 'Vui lòng nhập phường/xã'),
  detail: z.string().min(5, 'Địa chỉ chi tiết phải có ít nhất 5 ký tự'),
  isDefault: z.boolean(),
}) satisfies z.ZodType<AddressInput>;

export type AddressFormInput = z.infer<typeof addressFormSchema>;
