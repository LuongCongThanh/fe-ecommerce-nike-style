import { mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

/**
 * Whether this machine can create symlinks. Windows without Developer Mode (or admin rights) cannot:
 * `symlinkSync` throws EPERM. Tests that need a symlink skip there instead of failing.
 */
function probeSymlink(): boolean {
  const dir = mkdtempSync(join(tmpdir(), 'can-symlink-'));
  try {
    writeFileSync(join(dir, 'target'), '');
    symlinkSync(join(dir, 'target'), join(dir, 'link'));
    return true;
  } catch {
    // EPERM khi Windows không bật Developer Mode: máy này không tạo được symlink.
    return false;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

export const canSymlink = probeSymlink();
