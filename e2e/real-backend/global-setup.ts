/** Stops the run early, with directions, when the Backend under test is not ready. */
export default async function globalSetup(): Promise<void> {
  const origin = process.env.E2E_BACKEND_ORIGIN?.replace(/\/+$/, '') ?? '';
  const readyUrl = `${origin}/api/v1/health/ready`;
  const status = await fetch(readyUrl).then(
    (response) => response.status,
    () => null,
  );
  if (status !== 200) {
    const reason = status === null ? 'no response' : 'HTTP ' + String(status);
    throw new Error(
      `Backend is not ready at ${readyUrl} (${reason}). ` +
        'Start it from the workspace root with `mprocs` (or `npm run start:dev` in be-demo), then run again.',
    );
  }
}
