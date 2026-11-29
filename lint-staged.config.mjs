// Formatting only — real linting runs via `pnpm lint` in CI and on demand (eslint needs the
// whole-project type information, so it is not run per staged file).
// Same scope as `pnpm format` / `pnpm format:check` (`prettier .`): every file Prettier supports,
// minus what `.prettierignore` excludes.
export default {
  '*': ['prettier --write --ignore-unknown'],
};
