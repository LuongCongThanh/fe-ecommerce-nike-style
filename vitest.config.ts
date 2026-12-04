import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  resolve: {
    tsconfigPaths: true,
  },
  test: {
    include: ['src/**/*.{test,spec}.{ts,tsx}', 'scripts/**/*.test.ts', '.claude/hooks/**/*.test.ts', 'e2e/**/*.test.ts'],
    exclude: ['node_modules/**', '.next/**'],
    environment: 'jsdom',
    setupFiles: ['./src/testing/setup.ts'],
    globals: true,
    css: true,
    testTimeout: 10_000,
    hookTimeout: 10_000,
    clearMocks: true,
    restoreMocks: true,
    unstubEnvs: true,
    unstubGlobals: true,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov', 'json-summary'],
      reportsDirectory: './coverage/unit',
      include: [
        'src/shared/config/**/*.{ts,tsx}',
        'src/app/**/products/_lib/utils/mock-content.ts',
        'src/app/**/home/_lib/hooks/useCanRender3D.ts',
        'src/app/**/home/_lib/components/scene/{sceneJourney.ts,HomeScene.tsx}',
        'src/testing/msw/adapters/browser.ts',
        'src/shared/api/{backend-client,session-store,server-backend-client}.ts',
        'src/shared/api/errors/api-error.ts',
        'src/shared/api/endpoints.ts',
        'src/app/**/products/_lib/api/{catalog.mapper,catalog.api}.ts',
        'src/app/**/products/_lib/queries/catalogQuery.ts',
        'src/app/**/products/_lib/server/{catalog,prefetchCatalog}.ts',
        'src/shared/hooks/**/*.{ts,tsx}',
        'src/shared/components/{ErrorState,LoadingSpinner,PageLoader,QueryState}.tsx',
        'src/shared/components/page-items.ts',
        'src/shared/utils/**/*.{ts,tsx}',
        'src/shared/{queries,styles}/**/*.{ts,tsx}',
      ],
      exclude: ['src/**/*.d.ts', 'src/**/*.test.*', 'src/**/*.spec.*', 'src/shared/config/env.ts', 'src/shared/utils/capture-error.ts'],
      thresholds: {
        lines: 50,
        functions: 50,
        branches: 50,
        statements: 50,
      },
    },
  },
});
