import { describe, expect, it } from 'vitest';

import { canSymlink } from './can-symlink';

describe('canSymlink', () => {
  // POSIX always allows symlinks; Windows depends on Developer Mode, so only the type is fixed there.
  it.skipIf(process.platform === 'win32')('is true on a POSIX machine', () => {
    expect(canSymlink).toBe(true);
  });

  it('is a boolean decided once', () => {
    expect(typeof canSymlink).toBe('boolean');
  });
});
