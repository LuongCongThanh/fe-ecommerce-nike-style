'use client';

import dynamic from 'next/dynamic';
import { useCallback, useEffect, useState } from 'react';

import { useCanRender3D } from '@/app/[locale]/(shop)/home/_lib/hooks/useCanRender3D';

/**
 * SPIKE (ticket 68) — never merged. The three.js chunk only loads once `useCanRender3D` reports
 * `ready` on the `full` tier; everything else keeps the DOM page of ticket 67.
 */
const HomeScrollCanvas = dynamic(
  async () => import('@/app/[locale]/(shop)/home/_lib/components/homeScene/HomeScrollCanvas').then((m) => m.HomeScrollCanvas),
  { ssr: false },
);

const MIN_WIDTH_QUERY = '(min-width: 1024px) and (pointer: fine)';

interface SpikeWindow extends Window {
  __homeScene?: { status: string; readyAt?: number; lostAt?: number };
}

function report(status: string, extra: Record<string, number> = {}): void {
  const w = window as SpikeWindow;
  w.__homeScene = { ...w.__homeScene, status, ...extra };
}

export function HomeScrollScene(): React.JSX.Element | null {
  const { status, tier } = useCanRender3D();
  const [lost, setLost] = useState(false);
  const [optOut, setOptOut] = useState(false);
  const [wideEnough, setWideEnough] = useState(false);

  useEffect(() => {
    // Measurement switch for the spike: `?scene=off` keeps the DOM page so LCP can be compared on one build.
    setOptOut(new URLSearchParams(window.location.search).get('scene') === 'off');
    const query = window.matchMedia(MIN_WIDTH_QUERY);
    const sync = (): void => {
      setWideEnough(query.matches);
    };
    sync();
    query.addEventListener('change', sync);
    return () => {
      query.removeEventListener('change', sync);
    };
  }, []);

  const enabled = status === 'ready' && tier === 'full' && !lost && !optOut && wideEnough;

  useEffect(() => {
    report(enabled ? 'loading' : `off:${status}/${tier}/lost=${String(lost)}/optOut=${String(optOut)}/wide=${String(wideEnough)}`);
    if (!enabled) delete document.documentElement.dataset.homeScene;
  }, [enabled, status, tier, lost, optOut, wideEnough]);

  const handleReady = useCallback(() => {
    document.documentElement.dataset.homeScene = 'on';
    performance.mark('home-scene-ready');
    report('ready', { readyAt: performance.now() });
  }, []);

  const handleLost = useCallback(() => {
    delete document.documentElement.dataset.homeScene;
    report('lost', { lostAt: performance.now() });
    setLost(true);
  }, []);

  if (!enabled) return null;

  return <HomeScrollCanvas onReady={handleReady} onContextLost={handleLost} />;
}
