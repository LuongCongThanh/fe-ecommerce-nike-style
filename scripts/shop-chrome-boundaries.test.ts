// @vitest-environment node
// ADR 0003 exception: only SHOP_CHROME_FILES in src/shared may import the (shop) routes and the (auth) guard.
// Lints real files with the repository ESLint config, so both boundaries/dependencies and import-x/no-restricted-paths
// are covered. Only those two rules run, without type information, so the test stays fast.
import { ESLint } from 'eslint';
import { beforeAll, describe, expect, it } from 'vitest';

import { SHOP_CHROME_FILES } from '../eslint.boundaries.mjs';

const BOUNDARY_RULES = new Set(['boundaries/dependencies', 'import-x/no-restricted-paths']);

let eslint: ESLint;

beforeAll(() => {
  eslint = new ESLint({
    cwd: process.cwd(),
    ruleFilter: ({ ruleId }) => BOUNDARY_RULES.has(ruleId),
    overrideConfig: { files: ['**/*.{ts,tsx}'], languageOptions: { parserOptions: { projectService: false, project: null } } },
  });
});

async function boundaryErrors(filePath: string, specifier: string): Promise<string[]> {
  const [result] = await eslint.lintText(`import * as target from '${specifier}';\n\nexport { target };\n`, { filePath });
  return (result?.messages ?? []).flatMap((message) => (message.ruleId && BOUNDARY_RULES.has(message.ruleId) ? [message.ruleId] : []));
}

const SHOP_ROUTE = '@/app/[locale]/(shop)/cart/_lib/hooks/useCart';
const GUARD = '@/app/[locale]/(auth)/_lib/guard/useAuth';
const AUTH_STORE = '@/app/[locale]/(auth)/_lib/stores/auth.store';

const ALLOWED: Array<[string, string]> = SHOP_CHROME_FILES.flatMap((file) => [
  [file, SHOP_ROUTE],
  [file, GUARD],
]);

describe('shop chrome exception (ADR 0003)', () => {
  it.each(ALLOWED)(
    'allows %s to import %s',
    async (file, specifier) => {
      await expect(boundaryErrors(file, specifier)).resolves.toEqual([]);
    },
    30_000,
  );

  it('blocks the shop chrome from (auth) code outside the guard', async () => {
    await expect(boundaryErrors('src/shared/components/Header.tsx', AUTH_STORE)).resolves.toContain('import-x/no-restricted-paths');
  }, 30_000);

  it('blocks any other src/shared file from importing a (shop) route', async () => {
    const errors = await boundaryErrors('src/shared/hooks/useMediaQuery.ts', SHOP_ROUTE);
    expect(errors).toContain('import-x/no-restricted-paths');
    expect(errors).toContain('boundaries/dependencies');
  }, 30_000);
});
