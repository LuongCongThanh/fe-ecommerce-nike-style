import { describe, expect, it } from 'vitest';

import { addressFormSchema } from '@/app/[locale]/(shop)/(protected)/account/_lib/schemas/addresses/address.schema';

const valid = {
  fullName: 'Nguyễn Văn A',
  phone: '0912345678',
  province: 'Hà Nội',
  district: 'Ba Đình',
  ward: 'Điện Biên',
  detail: '12 Phố Hoàng Diệu',
  isDefault: false,
};

describe('addressFormSchema', () => {
  it('accepts a complete address', () => {
    expect(addressFormSchema.parse(valid)).toEqual(valid);
  });

  it.each([
    ['fullName', 'A', 'Họ tên phải có ít nhất 2 ký tự'],
    ['phone', '12345', 'Số điện thoại không hợp lệ (VD: 0912345678)'],
    ['province', '', 'Vui lòng nhập tỉnh/thành phố'],
    ['district', '', 'Vui lòng nhập quận/huyện'],
    ['ward', '', 'Vui lòng nhập phường/xã'],
    ['detail', '12', 'Địa chỉ chi tiết phải có ít nhất 5 ký tự'],
  ])('rejects an invalid %s with its message', (field, value, message) => {
    const result = addressFormSchema.safeParse({ ...valid, [field]: value });

    expect(result.success).toBe(false);
    expect(result.error?.issues).toEqual([expect.objectContaining({ path: [field], message })]);
  });
});
