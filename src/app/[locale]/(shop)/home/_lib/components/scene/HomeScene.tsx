'use client';

import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import dynamic from 'next/dynamic';

import { useCanRender3D } from '@/app/[locale]/(shop)/home/_lib/hooks/useCanRender3D';

// three.js and React Three Fiber stay out of the page bundle: the chunk loads only once every gate passed.
const HomeSceneCanvas = dynamic(
  async () => import('@/app/[locale]/(shop)/home/_lib/components/scene/HomeSceneCanvas').then((module) => module.HomeSceneCanvas),
  { ssr: false },
);

/** ADR 0006: the scene runs only on desktop width with a fine pointer, re-checked on resize. */
const DESKTOP_QUERY = '(min-width: 1024px) and (pointer: fine)';

function subscribeDesktop(onChange: () => void): () => void {
  const query = window.matchMedia(DESKTOP_QUERY);
  query.addEventListener('change', onChange);
  return () => {
    query.removeEventListener('change', onChange);
  };
}

function isDesktop(): boolean {
  return window.matchMedia(DESKTOP_QUERY).matches;
}

function isDesktopOnServer(): boolean {
  return false;
}

/**
 * The scroll-driven scene behind the atelier home page. Every buyer first gets the DOM page of
 * ticket 67; the scene is added behind it only on the `full` tier, and a lost WebGL context puts the
 * page back on the DOM version for the rest of the visit.
 */
export function HomeScene(): React.JSX.Element | null {
  const { status, tier } = useCanRender3D();
  const isDesktopViewport = useSyncExternalStore(subscribeDesktop, isDesktop, isDesktopOnServer);
  const [hasLostContext, setHasLostContext] = useState(false);

  const isEnabled = status === 'ready' && tier === 'full' && isDesktopViewport && !hasLostContext;

  // `loading` gives `main` its stacking context before the first frame; `on` makes the scene sections see-through.
  useEffect(() => {
    if (!isEnabled) return undefined;
    const root = document.documentElement;
    root.dataset.homeScene = 'loading';
    return () => {
      delete root.dataset.homeScene;
    };
  }, [isEnabled]);

  const handleReady = useCallback(() => {
    document.documentElement.dataset.homeScene = 'on';
  }, []);

  const handleContextLost = useCallback(() => {
    setHasLostContext(true);
  }, []);

  if (!isEnabled) return null;

  return <HomeSceneCanvas onReady={handleReady} onContextLost={handleContextLost} />;
}
