// @vitest-environment node
import { existsSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

import { expect, it } from 'vitest';

const APP = join(process.cwd(), 'src/app/[locale]');

const dirs = (dir: string): string[] => readdirSync(dir).filter((name) => statSync(join(dir, name)).isDirectory());

/** Every `_lib` under the locale routes, including those of route groups and nested groups. */
function libFolders(dir: string): string[] {
  return dirs(dir).flatMap((name) => {
    const path = join(dir, name);
    if (name === '_lib') return [path];
    return libFolders(path);
  });
}

it('a _lib category only has feature folders when it holds two or more features (ADR 0003)', () => {
  const single: string[] = [];
  for (const lib of libFolders(APP)) {
    for (const category of dirs(lib)) {
      const features = dirs(join(lib, category));
      const hasLooseFiles = readdirSync(join(lib, category)).some((name) => !statSync(join(lib, category, name)).isDirectory());
      if (features.length === 1 && !hasLooseFiles) single.push(join(lib, category, features[0]!).slice(APP.length));
    }
  }
  expect(single).toEqual([]);
});

it('a route inside a group that has its own shared _lib has no _lib of its own (ADR 0003)', () => {
  // (shop)/_lib is the shop layout's own code, not screen code its routes share (see the next test).
  const groups = dirs(APP).filter((name) => name.startsWith('(') && name !== '(shop)' && existsSync(join(APP, name, '_lib')));
  const routeLibs = groups.flatMap((group) => libFolders(join(APP, group)).filter((lib) => lib !== join(APP, group, '_lib')));
  expect(groups).toContain('(auth)');
  expect(routeLibs.map((lib) => lib.slice(APP.length))).toEqual([]);
});

it('(shop)/_lib, when present, only holds the shop layout chrome: components and hooks (ADR 0003)', () => {
  // The header and navigation sit in src/shared/components today, so the folder may not exist.
  const shopLib = join(APP, '(shop)', '_lib');
  const categories = existsSync(shopLib) ? dirs(shopLib) : [];

  expect(categories.filter((category) => category !== 'components' && category !== 'hooks')).toEqual([]);
});
