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
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

  return null;
}
