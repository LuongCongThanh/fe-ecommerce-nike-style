'use client';

import { useEffect } from 'react';

import Lenis from 'lenis';

import { gsap, ScrollTrigger } from '@/app/[locale]/(shop)/home/_lib/motion/gsap';

/**
 * Smooth scrolling for the home page (ADR 0009). Lenis scrolls the window itself, so anchors, keyboard
 * scrolling and find-in-page keep working; touch is not smoothed (Lenis' default). It runs on the GSAP
 * ticker and feeds ScrollTrigger, so pinned sections and the scene move on the same frame. Off under
 * reduced motion.
 */
/** GSAP's default lag smoothing (`gsap.ticker.lagSmoothing()` docs), restored when the home page unmounts. */
const DEFAULT_LAG_THRESHOLD_MS = 500;
const DEFAULT_LAG_ADJUSTED_MS = 33;

export function HomeSmoothScroll(): null {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const lenis = new Lenis({ autoRaf: false, anchors: true, lerp: 0.12 });
    const tick = (time: number): void => {
      lenis.raf(time * 1000);
    };
    lenis.on('scroll', () => {
      ScrollTrigger.update();
    });
    gsap.ticker.add(tick);
    // Lenis cần thời gian thật mỗi frame; lag smoothing của GSAP làm cuộn giật sau một frame dài.
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      gsap.ticker.lagSmoothing(DEFAULT_LAG_THRESHOLD_MS, DEFAULT_LAG_ADJUSTED_MS);
      lenis.destroy();
    };
  }, []);

  return null;
}
