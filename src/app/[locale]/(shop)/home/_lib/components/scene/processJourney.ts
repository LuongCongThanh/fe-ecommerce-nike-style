import type { ProcessStepId } from '@/app/[locale]/(shop)/home/_lib/motion/sceneSignals';
import { PROCESS_STEPS, processStepAt, processStepIndex, stepProgressAt } from '@/app/[locale]/(shop)/home/_lib/motion/sceneSignals';

/** Wave height per step: the cloth settles flat at the final fitting and stays calm at delivery. */
const WAVE_SCALE: Record<ProcessStepId, number> = {
  consult: 1,
  measure: 1,
  basteFitting: 0.85,
  finalFitting: 0.15,
  delivery: 0.35,
};

/** Extra camera distance at delivery, as the camera steps back from the finished cloth. */
export const DELIVERY_PULLBACK = 1.6;

const MEASURE = processStepIndex('measure');
const CONSULT = processStepIndex('consult');

/**
 * What the cloth should look like at one point of the pinned tailoring process (Q32). The scene eases
 * towards these values each frame; this function stays pure so the step rules are testable.
 */
export interface ProcessTargets {
  /** 1 while the process is pinned: the camera, cloth and light move to the process view. */
  readonly view: number;
  /** Opacity of the measuring tape, shown during the measuring step. */
  readonly tape: number;
  /** Share of the tape drawn so far, 0..1, following progress through the measuring step. */
  readonly tapeDrawn: number;
  /** Opacity of the basting stitch, shown during the baste fitting. */
  readonly stitch: number;
  /** Cloth wave height, 1 = the brand cloth's full motion. */
  readonly waveScale: number;
  /** Extra camera distance, `DELIVERY_PULLBACK` at delivery. */
  readonly pullback: number;
  /**
   * Position through the illustrative colours during the consultation, 0..1, or `null` in any other
   * step. The scene weights it by its eased view, so it fades out with the process.
   */
  readonly consultColor: number | null;
}

/** The process targets for progress 0..1 through the pinned section. */
export function processTargetsAt(progress: number, isActive: boolean): ProcessTargets {
  const step = processStepAt(progress);
  const stepId = PROCESS_STEPS[step] ?? 'consult';
  const isStep = (id: ProcessStepId): number => (isActive && stepId === id ? 1 : 0);

  return {
    view: isActive ? 1 : 0,
    tape: isStep('measure'),
    tapeDrawn: stepProgressAt(progress, MEASURE),
    stitch: isStep('basteFitting'),
    waveScale: isActive ? WAVE_SCALE[stepId] : 1,
    pullback: isStep('delivery') * DELIVERY_PULLBACK,
    consultColor: step === CONSULT ? stepProgressAt(progress, CONSULT) : null,
  };
}
