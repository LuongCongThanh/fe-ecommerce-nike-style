// @vitest-environment node
import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

import { expect, it } from 'vitest';

const SHOP = join(process.cwd(), 'src/app/[locale]/(shop)');

const dirs = (dir: string): string[] => readdirSync(dir).filter((name) => statSync(join(dir, name)).isDirectory());

/** Every `_lib` under the shop routes, including those inside nested route groups. */
function libFolders(dir: string): string[] {
  return dirs(dir).flatMap((name) => {
    const path = join(dir, name);
    if (name === '_lib') return [path];
    return libFolders(path);
  });
}

it('a route _lib category only has feature folders when it holds two or more features (ADR 0003)', () => {
  const single: string[] = [];
  for (const lib of libFolders(SHOP)) {
    for (const category of dirs(lib)) {
      const features = dirs(join(lib, category));
      const hasLooseFiles = readdirSync(join(lib, category)).some((name) => !statSync(join(lib, category, name)).isDirectory());
      if (features.length === 1 && !hasLooseFiles) single.push(join(lib, category, features[0]!).slice(SHOP.length));
    }
  }
  expect(single).toEqual([]);
});
