'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import dynamic from 'next/dynamic';

import { FULL_TIER_QUERY, useCanRender3D } from '@/app/[locale]/(shop)/home/_lib/hooks/useCanRender3D';

// three.js and React Three Fiber stay out of the page bundle: the chunk loads only once every gate passed.
const HomeSceneCanvas = dynamic(
  async () => import('@/app/[locale]/(shop)/home/_lib/components/scene/HomeSceneCanvas').then((module) => module.HomeSceneCanvas),
  { ssr: false },
);

/**
 * Values of `<html data-home-scene>`, which `globals.css` and the production E2E read:
 * `loading` gives `main` its stacking context before the first frame; `on` makes the scene sections
 * see-through. Without the attribute the page is the plain DOM page.
 */
export const HOME_SCENE_STATE = { loading: 'loading', on: 'on' } as const;

/** Set once a real WebGL context loss happened; read for the rest of the tab's visit. */
const CONTEXT_LOST_STORAGE_KEY = 'home-scene:context-lost';

function hasLostContextThisVisit(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.sessionStorage.getItem(CONTEXT_LOST_STORAGE_KEY) !== null;
  } catch {
    // Storage bị chặn (chế độ riêng tư, cookie bị tắt): chỉ nhớ trong lần mount này.
    return false;
  }
}

function rememberContextLost(): void {
  try {
    window.sessionStorage.setItem(CONTEXT_LOST_STORAGE_KEY, '1');
  } catch {
    // Storage bị chặn: state cục bộ vẫn giữ trang DOM cho tới khi rời trang.
  }
}

function subscribeDesktop(onChange: () => void): () => void {
  const query = window.matchMedia(FULL_TIER_QUERY);
  query.addEventListener('change', onChange);
  return () => {
    query.removeEventListener('change', onChange);
  };
}

function isDesktop(): boolean {
  return window.matchMedia(FULL_TIER_QUERY).matches;
}

function isDesktopOnServer(): boolean {
  return false;
}

/**
 * The scroll-driven scene behind the atelier home page. Every buyer first gets the DOM page of
 * ticket 67; the scene is added behind it only on the `full` tier, re-checked on resize. A lost WebGL
 * context puts the page back on the DOM version for the rest of the visit, client navigations included.
 */
export function HomeScene(): React.JSX.Element | null {
  const { status, tier } = useCanRender3D();
  const isDesktopViewport = useSyncExternalStore(subscribeDesktop, isDesktop, isDesktopOnServer);
  const [hasLostContext, setHasLostContext] = useState(hasLostContextThisVisit);

  const isEnabled = status === 'ready' && tier === 'full' && isDesktopViewport && !hasLostContext;

  useEffect(() => {
    if (!isEnabled) return undefined;
    const root = document.documentElement;
    root.dataset.homeScene = HOME_SCENE_STATE.loading;
    return () => {
      delete root.dataset.homeScene;
    };
  }, [isEnabled]);

  if (!isEnabled) return null;

  const handleReady = (): void => {
    document.documentElement.dataset.homeScene = HOME_SCENE_STATE.on;
  };

  const handleContextLost = (): void => {
    rememberContextLost();
    setHasLostContext(true);
  };

  return <HomeSceneCanvas onReady={handleReady} onContextLost={handleContextLost} />;
}
