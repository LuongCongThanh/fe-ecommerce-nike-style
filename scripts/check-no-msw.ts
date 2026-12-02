import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { isAbsolute, join, relative, resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';

/** Strings that only appear in a bundle when MSW (worker, handlers or interceptors) was bundled. */
export const MSW_MARKERS = ['mockServiceWorker', '[MSW]', 'msw/browser', 'msw/node', '@mswjs/interceptors', 'setupWorker', 'setupServer'] as const;

const SCANNED_DIRS = ['.next/static', '.next/server'] as const;
const WORKER_FILE = 'public/mockServiceWorker.js';

function jsFilesUnder(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true, recursive: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith('.js'))
    .map((entry) => join(entry.parentPath, entry.name));
}

/** Problems that show MSW in the production output of `root`; empty when the build is clean. */
export function checkNoMsw(root: string): string[] {
  const absoluteRoot = resolve(root);
  if (!existsSync(join(absoluteRoot, '.next/BUILD_ID'))) {
    return ['.next/BUILD_ID is missing: run `pnpm build` before `pnpm check:no-msw`.'];
  }
  const problems: string[] = [];
  if (existsSync(join(absoluteRoot, WORKER_FILE))) {
    problems.push(`${WORKER_FILE} exists and would be served in production.`);
  }
  for (const dir of SCANNED_DIRS) {
    for (const file of jsFilesUnder(join(absoluteRoot, dir))) {
      const contents = readFileSync(file, 'utf8');
      const found = MSW_MARKERS.filter((marker) => contents.includes(marker));
      // Đường dẫn luôn dùng `/` để output giống nhau trên Windows và Linux.
      if (found.length > 0) problems.push(`${relative(absoluteRoot, file).split(sep).join('/')}: ${found.join(', ')}`);
    }
  }
  return problems;
}

function main(): void {
  const problems = checkNoMsw(process.argv[2] ?? process.cwd());
  if (problems.length > 0) {
    process.stderr.write(`MSW found in the production build (${problems.length}):\n${problems.map((problem) => `- ${problem}`).join('\n')}\n`);
    process.exitCode = 1;
    return;
  }
  process.stdout.write('No MSW in the production build.\n');
}

if (isAbsolute(process.argv[1] ?? '') && import.meta.url === pathToFileURL(process.argv[1] ?? '').href) main();
