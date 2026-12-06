import type { IllustrativeColorId } from '@/app/[locale]/(shop)/home/_lib/content/illustrative-colors';

/** The steps of the tailoring process, in page order (docs/canonical/business/atelier-home.md). */
export const PROCESS_STEPS = ['consult', 'measure', 'basteFitting', 'finalFitting', 'delivery'] as const;

export type ProcessStepId = (typeof PROCESS_STEPS)[number];

export const PROCESS_STEP_COUNT = PROCESS_STEPS.length;

/**
 * What the DOM sections tell the scene each frame. The scene only reads it; DOM controls (swatch
 * buttons, the pinned process) write it. A plain mutable object, not React or Zustand state: the scene
 * reads it inside its frame loop and nothing re-renders when it changes (ADR 0009).
 */
export interface SceneSignals {
  /** Illustrative colour picked in the fabrics section, or `null` for the section's own tone. */
  swatch: IllustrativeColorId | null;
  /** Progress through the pinned tailoring process, 0..1; 0 when it is not pinned. */
  processProgress: number;
  /** True while the tailoring process section is pinned. */
  isProcessActive: boolean;
}

export const sceneSignals: SceneSignals = {
  swatch: null,
  processProgress: 0,
  isProcessActive: false,
};

/** Puts every signal back to its idle value: when a writer unmounts, and between tests. */
export function resetSceneSignals(): void {
  sceneSignals.swatch = null;
  sceneSignals.processProgress = 0;
  sceneSignals.isProcessActive = false;
}

/** The step index for a progress value, 0..PROCESS_STEP_COUNT - 1. */
export function processStepAt(progress: number): number {
  return Math.min(PROCESS_STEP_COUNT - 1, Math.max(0, Math.floor(progress * PROCESS_STEP_COUNT)));
}

/** The index of a step in page order. */
export function processStepIndex(step: ProcessStepId): number {
  return PROCESS_STEPS.indexOf(step);
}

/** Progress inside one step, 0..1, for a progress value through the whole process. */
export function stepProgressAt(progress: number, step: number): number {
  return Math.min(1, Math.max(0, progress * PROCESS_STEP_COUNT - step));
}
