import { expect, test } from '@playwright/test';

test('the production build does not serve the MSW worker', async ({ request }) => {
  const response = await request.get('/mockServiceWorker.js');

  expect(response.status()).toBe(404);
});
