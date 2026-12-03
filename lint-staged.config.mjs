// Formatting only — real linting runs via `pnpm lint` in CI and on demand (eslint needs the
// whole-project type information, so it is not run per staged file).
// Same scope as `pnpm format` / `pnpm format:check` (`prettier .`): every file Prettier supports,
// minus what `.prettierignore` excludes.
// A moved or deleted source file can leave docs naming it, so docs:check (about 3 s) runs once
// after Prettier whenever a doc or source file is staged. Commands in one array run in order.
const DOCS_INPUT = /\.(?:md|ts|tsx|mjs)$/;

export default {
  '*': (files) => [
    `prettier --write --ignore-unknown ${files.map((file) => JSON.stringify(file)).join(' ')}`,
    ...(files.some((file) => DOCS_INPUT.test(file)) ? ['pnpm docs:check'] : []),
  ],
};
