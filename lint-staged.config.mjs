// Formatting only — real linting runs via `pnpm lint` in CI and on demand (eslint needs the
// whole-project type information, so it is not run per staged file).
// Same scope as `pnpm format` / `pnpm format:check` (`prettier .`): every file Prettier supports,
// minus what `.prettierignore` excludes.
// A moved or deleted source file can leave docs naming it, so docs:check (about 3 s) runs once
// after Prettier whenever a doc or source file is staged. Commands in one array run in order.
// Paths go in relative to the repository: lint-staged sizes its chunks for absolute paths
// without quotes, and on Windows a chunk of long quoted absolute paths overflows cmd's 8191 limit.
import { relative } from 'node:path';

const DOCS_INPUT = /\.(?:md|ts|tsx|mjs)$/;

export default {
  '*': (files) => [
    `prettier --write --ignore-unknown ${files.map((file) => JSON.stringify(relative(process.cwd(), file))).join(' ')}`,
    ...(files.some((file) => DOCS_INPUT.test(file)) ? ['pnpm docs:check'] : []),
  ],
};
