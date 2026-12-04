import { describe, expect, it } from 'vitest';

import { journeyAt, layerOpacityAt, shouldDrawAt } from '@/app/[locale]/(shop)/home/_lib/components/scene/sceneJourney';
import type { SceneBounds } from '@/app/[locale]/(shop)/home/_lib/components/scene/sceneJourney';

const BOUNDS: SceneBounds = { sectionTops: [0, 1000, 2000, 3000], stopAt: 4000 };

describe('journeyAt', () => {
  it.each([
    { scrollY: 0, expected: { from: 0, to: 1, t: 0 } },
    { scrollY: 500, expected: { from: 0, to: 1, t: 0.5 } },
    { scrollY: 1000, expected: { from: 1, to: 2, t: 0 } },
    { scrollY: 2500, expected: { from: 2, to: 3, t: 0.5 } },
    { scrollY: 3500, expected: { from: 3, to: 3, t: 0 } },
    { scrollY: 9000, expected: { from: 3, to: 3, t: 0 } },
  ])('places scroll $scrollY between keyframes $expected.from and $expected.to', ({ scrollY, expected }) => {
    expect(journeyAt(scrollY, BOUNDS)).toEqual(expected);
  });

  it('eases inside a section instead of moving linearly', () => {
    expect(journeyAt(250, BOUNDS).t).toBeLessThan(0.25);
    expect(journeyAt(750, BOUNDS).t).toBeGreaterThan(0.75);
  });

  it('holds the first keyframe above the first section', () => {
    expect(journeyAt(-200, BOUNDS)).toEqual({ from: 0, to: 1, t: 0 });
  });

  it('treats two sections at the same offset as already reached', () => {
    expect(journeyAt(0, { sectionTops: [0, 0, 10, 20], stopAt: 30 })).toEqual({ from: 1, to: 2, t: 0 });
  });

  it('stays on the first keyframe when no section was measured', () => {
    expect(journeyAt(100, { sectionTops: [], stopAt: 0 })).toEqual({ from: 0, to: 0, t: 0 });
  });
});

describe('shouldDrawAt', () => {
  it.each([
    { scrollY: 0, expected: true },
    { scrollY: 3999, expected: true },
    { scrollY: 4000, expected: false },
    { scrollY: 6000, expected: false },
  ])('draws at $scrollY: $expected', ({ scrollY, expected }) => {
    expect(shouldDrawAt(scrollY, BOUNDS)).toBe(expected);
  });
});

describe('layerOpacityAt', () => {
  it.each([
    { scrollY: 0, expected: 1 },
    { scrollY: 3200, expected: 1 },
    { scrollY: 3600, expected: 0.5 },
    { scrollY: 4000, expected: 0 },
    { scrollY: 5000, expected: 0 },
  ])('fades the layer to $expected at $scrollY with an 800 px viewport', ({ scrollY, expected }) => {
    expect(layerOpacityAt(scrollY, BOUNDS, 800)).toBeCloseTo(expected);
  });

  it('falls back to the draw rule when the viewport height is unknown', () => {
    expect(layerOpacityAt(100, BOUNDS, 0)).toBe(1);
    expect(layerOpacityAt(4100, BOUNDS, 0)).toBe(0);
  });
});
