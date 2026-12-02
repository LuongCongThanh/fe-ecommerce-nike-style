// @vitest-environment node
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { checkNoMsw, MSW_MARKERS } from './check-no-msw';

let root: string;

function write(path: string, contents: string): void {
  const target = join(root, path);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, contents);
}

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'no-msw-'));
  write('.next/BUILD_ID', 'build-1');
  write('.next/static/chunks/main.js', 'console.log("storefront");');
  write('.next/server/app/page.js', 'export default function Page() {}');
});

afterEach(() => rmSync(root, { recursive: true, force: true }));

describe('checkNoMsw', () => {
  it('passes a clean build', () => {
    expect(checkNoMsw(root)).toEqual([]);
  });

  it.each(MSW_MARKERS)('reports a chunk that contains %s, naming the file and the marker', (marker) => {
    write('.next/static/chunks/msw-1.js', `var x = "${marker}";`);

    expect(checkNoMsw(root)).toEqual([`.next/static/chunks/msw-1.js: ${marker}`]);
  });

  it('scans server output as well as static output', () => {
    write('.next/server/chunks/77.js', 'import("msw/node")');

    expect(checkNoMsw(root)).toEqual(['.next/server/chunks/77.js: msw/node']);
  });

  it('ignores files that are not JavaScript', () => {
    write('.next/static/chunks/notes.txt', 'setupWorker');

    expect(checkNoMsw(root)).toEqual([]);
  });

  it('reports a worker file left in public/', () => {
    write('public/mockServiceWorker.js', '/* worker */');

    expect(checkNoMsw(root)).toEqual(['public/mockServiceWorker.js exists and would be served in production.']);
  });

  it('fails when there is no build', () => {
    rmSync(join(root, '.next/BUILD_ID'));

    expect(checkNoMsw(root)).toEqual(['.next/BUILD_ID is missing: run `pnpm build` before `pnpm check:no-msw`.']);
  });
});
