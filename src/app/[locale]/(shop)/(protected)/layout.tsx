import { AuthGuard } from '@/app/[locale]/(auth)/_lib/guard/AuthGuard';

/**
 * Gates every route in `(protected)`: `/account/*`, `/checkout`, `/checkout/success`, `/orders/*`.
 * Client-side, since the proxy's cookie check can't observe the in-memory-only mock session
 * (Decision #90). `PROTECTED_PATTERNS` in `src/proxy.ts` is the server-side half; a test keeps
 * the two lists in step.
 */
export default function ProtectedLayout({ children }: { readonly children: React.ReactNode }): React.JSX.Element {
  return <AuthGuard>{children}</AuthGuard>;
}
