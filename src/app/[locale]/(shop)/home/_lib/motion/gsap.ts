'use client';

import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// ADR 0009: GSAP ScrollTrigger owns scroll-linked motion on scene pages. Registered once per bundle.
gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Desktop with a fine pointer and motion allowed: the only place pinning and scrubbed effects run
 * (ADR 0009 drops scroll effects below the scene breakpoint and under reduced motion).
 */
export const SCROLL_MOTION_QUERY = '(min-width: 1024px) and (pointer: fine) and (prefers-reduced-motion: no-preference)';

export { gsap, ScrollTrigger, useGSAP };
