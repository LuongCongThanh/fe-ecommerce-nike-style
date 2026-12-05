'use client';

import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// ADR 0009: GSAP ScrollTrigger owns scroll-linked motion on scene pages. Registered once per bundle.
gsap.registerPlugin(ScrollTrigger, useGSAP);

/** Desktop with a fine pointer and motion allowed: where pinning and scrubbed effects run. */
export const SCROLL_MOTION_QUERY = '(min-width: 1024px) and (pointer: fine) and (prefers-reduced-motion: no-preference)';

/** Any viewport, motion allowed: light scrubbed effects that also suit phones. */
export const MOTION_ALLOWED_QUERY = '(prefers-reduced-motion: no-preference)';

export { gsap, ScrollTrigger, useGSAP };
