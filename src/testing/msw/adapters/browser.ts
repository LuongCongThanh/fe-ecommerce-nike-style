/** Starts the storefront's development worker when API mocking is enabled. */
async function enableApiMockingBrowser(): Promise<void> {
  // Literal check right at the `if`: webpack drops the `import()` below (and every MSW chunk) from a build
  // made with `NEXT_PUBLIC_API_MOCKING=false`. A flag read from another module would keep the chunk.
  if (process.env.NEXT_PUBLIC_API_MOCKING === 'true') {
    const { worker } = await import('@/testing/msw/msw-browser');
    await worker.start({ onUnhandledRequest: 'bypass' });
  }
}

let readyPromise: Promise<void> | null = null;

export function ensureApiMockingReady(): Promise<void> {
  readyPromise ??= enableApiMockingBrowser();
  return readyPromise;
}
