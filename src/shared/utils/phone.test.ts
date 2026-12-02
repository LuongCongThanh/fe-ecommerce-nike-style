import { describe, expect, it } from 'vitest';

import { VIETNAM_PHONE_REGEX } from '@/shared/utils/phone';

describe('VIETNAM_PHONE_REGEX', () => {
  it.each(['0912345678', '+84912345678', '0321234567', '0861234567', '0701234567'])('accepts %s', (phone) => {
    expect(VIETNAM_PHONE_REGEX.test(phone)).toBe(true);
  });

  it.each([
    ['a number too short', '091234567'],
    ['a number too long', '09123456789'],
    ['an unused carrier prefix', '0112345678'],
    ['a missing leading 0 or +84', '912345678'],
    ['spaces', '091 234 5678'],
    ['an empty value', ''],
  ])('rejects %s', (_case, phone) => {
    expect(VIETNAM_PHONE_REGEX.test(phone)).toBe(false);
  });
});
