export function captureError(error: unknown, context?: Record<string, unknown>) {
  console.error('[Error]', error, context);
}
