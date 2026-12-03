'use client';

import { useEffect, useRef } from 'react';

import { useAuth } from '@/app/[locale]/(auth)/_lib/guard/useAuth';
import { mergeCartOnLogin } from '@/app/[locale]/(shop)/cart/_lib/hooks/useCart';
import { mergeWishlistOnLogin } from '@/app/[locale]/(shop)/wishlist/_lib/hooks/useWishlist';

/** Shop-level orchestration: merge guest cart and wishlist once when the session becomes
 * authenticated. Keep this in the storefront shell so identity/session does not own shopping data. */
export function useMergeGuestDataOnLogin(): void {
  const { authStatus } = useAuth();
  const wasAuthenticated = useRef(false);

  useEffect(() => {
    if (!wasAuthenticated.current && authStatus === 'authenticated') {
      mergeCartOnLogin().catch(() => undefined);
      mergeWishlistOnLogin().catch(() => undefined);
    }
    wasAuthenticated.current = authStatus === 'authenticated';
  }, [authStatus]);
}
