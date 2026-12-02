import { defineConfig, devices } from '@playwright/test';

import { E2E_PORTS, sharedRunnerConfig, sharedUseOptions } from '@/../e2e/support/playwright-base';

const backendOrigin = process.env.E2E_BACKEND_ORIGIN?.replace(/\/+$/, '');
if (backendOrigin === undefined || backendOrigin === '') {
  throw new Error('E2E_BACKEND_ORIGIN is required, e.g. E2E_BACKEND_ORIGIN=http://localhost:8080 pnpm test:e2e:real-backend');
}

// `localhost`, not 127.0.0.1: the Backend's `refresh_token` cookie is `Secure`, which a browser accepts over
// plain http only on localhost.
const baseURL = `http://localhost:${String(E2E_PORTS.realBackendApp)}`;

/** The production build against a Backend that is already running (workspace `mprocs`); not part of PR CI. */
export default defineConfig({
  ...sharedRunnerConfig,
  testDir: './e2e/real-backend',
  globalSetup: './e2e/real-backend/global-setup.ts',
  use: {
    ...sharedUseOptions,
    baseURL,
  },
  webServer: {
    command: `pnpm start --port ${String(E2E_PORTS.realBackendApp)}`,
    url: baseURL,
    reuseExistingServer: false,
    timeout: 120_000,
    env: {
      API_ORIGIN: backendOrigin,
      NEXT_PUBLIC_API_MOCKING: 'false',
      NEXT_PUBLIC_SITE_URL: baseURL,
    },
  },
  projects: [
    {
      name: 'real-backend',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
