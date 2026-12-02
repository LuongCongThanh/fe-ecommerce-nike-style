/** Call once during server bootstrap (e.g. Next.js `instrumentation.ts`). No-ops when `NEXT_PUBLIC_API_MOCKING` is unset. */
export async function enableApiMockingServer(): Promise<void> {
  // Literal check right at the `if`, so webpack drops the MSW `import()` from a production build (see browser.ts).
  if (process.env.NEXT_PUBLIC_API_MOCKING === 'true') {
    const { server } = await import('@/integrations/backend/testing/msw-server');
    server.listen({ onUnhandledRequest: 'bypass' });
  }
}
