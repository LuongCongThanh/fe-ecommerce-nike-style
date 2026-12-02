import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

import createMiddleware from 'next-intl/middleware';

const intlMiddleware = createMiddleware({
  locales: ['vi', 'en'],
  defaultLocale: 'vi',
});

const PROTECTED_PATTERNS = [/^\/(vi|en)\/checkout/, /^\/(vi|en)\/account/, /^\/(vi|en)\/orders/];

const AUTH_ONLY_PATTERNS = [/^\/(vi|en)\/login$/, /^\/(vi|en)\/register$/];

export function proxy(request: NextRequest): ReturnType<typeof intlMiddleware> {
  const { pathname } = request.nextUrl;
  // Serwist's fallback is a root route, outside the locale segment.
  if (pathname === '/~offline') return NextResponse.next();
  const token = request.cookies.get('access_token');
  const isLoggedIn = token != null && token.value.length > 0;

  const locale = pathname.startsWith('/en/') ? 'en' : 'vi';

  // Chỉ là gợi ý cho UX, KHÔNG phải authorization: proxy không verify access token, chỉ đọc cookie
  // nên có thể bị giả mạo. Backend (be-demo) enforce lại mọi quyền.
  if (PROTECTED_PATTERNS.some((p) => p.test(pathname))) {
    if (!isLoggedIn) {
      const returnUrl = encodeURIComponent(pathname + request.nextUrl.search);
      return NextResponse.redirect(new URL(`/${locale}/login?returnUrl=${returnUrl}`, request.url));
    }
  }

  if (AUTH_ONLY_PATTERNS.some((p) => p.test(pathname))) {
    if (isLoggedIn) {
      return NextResponse.redirect(new URL(`/${locale}/home`, request.url));
    }
  }

  return intlMiddleware(request);
}

export const config = {
  matcher: ['/((?!api|_next|.*\\..*).*)'],
};
