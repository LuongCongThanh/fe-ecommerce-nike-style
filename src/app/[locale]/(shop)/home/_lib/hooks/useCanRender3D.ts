'use client';

import { useEffect, useState } from 'react';

/**
 * `'off'` — this device/session never gets WebGL; stay on the DOM page forever.
 * `'pending'` — still deciding, or waiting for an idle slot. Render 2D, load nothing.
 * `'ready'` — every gate passed; the caller may load the three.js chunk.
 */
export type Render3DStatus = 'off' | 'pending' | 'ready';

/**
 * `'full'` — desktop-class (`FULL_TIER_QUERY`): the home scroll scene may run.
 * `'lite'` — touch or narrow screens: the home page stays on its DOM version (ADR 0006).
 */
export type Render3DTier = 'full' | 'lite';

export interface CanRender3D {
  readonly status: Render3DStatus;
  readonly tier: Render3DTier;
}

/** Bail out of idle-waiting on slow machines so the enhancement is not deferred forever. */
const IDLE_TIMEOUT_MS = 2_000;

/** Below this we assume a phone-class GPU regardless of what the viewport reports. */
const MIN_DEVICE_MEMORY_GB = 4;
const MIN_LOGICAL_CORES = 4;

/**
 * The one definition of a desktop-class viewport (ADR 0006): at least the `lg` breakpoint wide, with
 * a fine pointer. The tier reads it once; the home scene re-checks it on every resize.
 */
export const FULL_TIER_QUERY = '(min-width: 1024px) and (pointer: fine)';

interface NetworkInformationLike {
  readonly saveData?: boolean;
  readonly effectiveType?: string;
}

interface NavigatorWith3DHints extends Navigator {
  readonly connection?: NetworkInformationLike;
  readonly deviceMemory?: number;
}

function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function isConstrainedNetwork(nav: NavigatorWith3DHints): boolean {
  const connection = nav.connection;
  if (connection === undefined) return false;
  if (connection.saveData === true) return true;

  return connection.effectiveType === 'slow-2g' || connection.effectiveType === '2g';
}

function isConstrainedHardware(nav: NavigatorWith3DHints): boolean {
  const memory = nav.deviceMemory;
  if (memory !== undefined && memory < MIN_DEVICE_MEMORY_GB) return true;

  const cores = nav.hardwareConcurrency;
  return typeof cores === 'number' && cores < MIN_LOGICAL_CORES;
}

/**
 * Probe for a real WebGL2 context rather than trusting `'WebGL2RenderingContext' in window` — the
 * constructor exists on machines whose driver is blocklisted and `getContext` still returns `null`.
 */
function supportsWebGL2(): boolean {
  const probe = document.createElement('canvas');
  try {
    return probe.getContext('webgl2') !== null;
  } catch {
    return false;
  } finally {
    probe.width = 0;
    probe.height = 0;
  }
}

function resolveTier(): Render3DTier {
  return window.matchMedia(FULL_TIER_QUERY).matches ? 'full' : 'lite';
}

/** Schedule `run` for an idle slot, falling back to a timer where `requestIdleCallback` is absent. */
function scheduleIdle(run: () => void): () => void {
  if (typeof window.requestIdleCallback === 'function') {
    const handle = window.requestIdleCallback(run, { timeout: IDLE_TIMEOUT_MS });
    return () => {
      window.cancelIdleCallback(handle);
    };
  }

  const handle = window.setTimeout(run, IDLE_TIMEOUT_MS);
  return () => {
    window.clearTimeout(handle);
  };
}

/**
 * Decides whether this session may load the three.js home scene, and at what quality.
 *
 * Gates run in cost order and any failure is terminal — a session that starts on a metered
 * connection is never re-evaluated, because flipping the page to WebGL mid-visit is more jarring
 * than never showing it. `'ready'` is only reported from an idle callback, so the three.js chunk
 * can never compete with the opening image for the LCP window.
 */
export function useCanRender3D(): CanRender3D {
  const [state, setState] = useState<CanRender3D>({ status: 'pending', tier: 'full' });

  useEffect(
    () =>
      // Every gate — the WebGL probe included — is evaluated inside the idle slot, so nothing here
      // touches the GPU or the compositor while the opening image is still competing for the LCP.
      scheduleIdle(() => {
        const nav = navigator as NavigatorWith3DHints;

        if (prefersReducedMotion() || isConstrainedNetwork(nav) || isConstrainedHardware(nav) || !supportsWebGL2()) {
          setState({ status: 'off', tier: 'full' });
          return;
        }

        setState({ status: 'ready', tier: resolveTier() });
      }),
    [],
  );

  return state;
}
