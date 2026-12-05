/**
 * What the DOM sections tell the scene each frame. The scene only reads it; DOM controls (swatch
 * buttons, the pinned process) write it. A plain mutable object, not React state: the scene reads it
 * inside its frame loop and nothing re-renders when it changes.
 */
export interface SceneSignals {
  /** Hex colour of the illustrative swatch picked in the fabrics section, or `null` for the section's own tone. */
  swatch: string | null;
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

/** The number of steps in the tailoring process, in page order. */
export const PROCESS_STEP_COUNT = 5;

/** The step index for a progress value, 0..PROCESS_STEP_COUNT - 1. */
export function processStepAt(progress: number): number {
  return Math.min(PROCESS_STEP_COUNT - 1, Math.max(0, Math.floor(progress * PROCESS_STEP_COUNT)));
}

/** Progress inside one step, 0..1, for a progress value through the whole process. */
export function stepProgressAt(progress: number, step: number): number {
  return Math.min(1, Math.max(0, progress * PROCESS_STEP_COUNT - step));
}
