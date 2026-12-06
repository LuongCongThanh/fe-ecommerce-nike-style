import { describe, expect, it } from 'vitest';

import { DELIVERY_PULLBACK, processTargetsAt } from '@/app/[locale]/(shop)/home/_lib/components/scene/processJourney';

describe('processTargetsAt', () => {
  it('leaves the brand cloth untouched while the process is not pinned', () => {
    expect(processTargetsAt(0.5, false)).toMatchObject({ view: 0, tape: 0, stitch: 0, waveScale: 1, pullback: 0 });
  });

  it.each([
    { step: 'consult', progress: 0.1, expected: { tape: 0, stitch: 0, waveScale: 1, pullback: 0 } },
    { step: 'measure', progress: 0.3, expected: { tape: 1, stitch: 0, waveScale: 1, pullback: 0 } },
    { step: 'basteFitting', progress: 0.5, expected: { tape: 0, stitch: 1, waveScale: 0.85, pullback: 0 } },
    { step: 'finalFitting', progress: 0.7, expected: { tape: 0, stitch: 0, waveScale: 0.15, pullback: 0 } },
    { step: 'delivery', progress: 0.9, expected: { tape: 0, stitch: 0, waveScale: 0.35, pullback: DELIVERY_PULLBACK } },
  ])('acts out the $step step at progress $progress', ({ progress, expected }) => {
    expect(processTargetsAt(progress, true)).toMatchObject({ view: 1, ...expected });
  });

  it('draws the tape along the measuring step: empty at its start, half at its middle, whole at its end', () => {
    expect(processTargetsAt(0.2, true).tapeDrawn).toBe(0);
    expect(processTargetsAt(0.3, true).tapeDrawn).toBeCloseTo(0.5);
    expect(processTargetsAt(0.4, true).tapeDrawn).toBe(1);
  });

  it('cycles the illustrative colours only during the consultation', () => {
    expect(processTargetsAt(0, true).consultColor).toBe(0);
    expect(processTargetsAt(0.1, true).consultColor).toBeCloseTo(0.5);
    expect(processTargetsAt(0.3, true).consultColor).toBeNull();
  });
});
