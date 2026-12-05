import { describe, expect, it } from 'vitest';

import type { Viewer3DAction, Viewer3DState } from '@/app/[locale]/(shop)/products/_lib/components/detail/viewer3dState';
import { INITIAL_VIEWER3D_STATE, viewer3dReducer } from '@/app/[locale]/(shop)/products/_lib/components/detail/viewer3dState';

function run(actions: ReadonlyArray<Viewer3DAction['type']>, from: Viewer3DState = INITIAL_VIEWER3D_STATE): Viewer3DState {
  return actions.reduce<Viewer3DState>((state, type) => viewer3dReducer(state, { type }), from);
}

describe('viewer3dReducer', () => {
  it('starts on the photo with nothing loaded', () => {
    expect(INITIAL_VIEWER3D_STATE).toEqual({ status: 'image', attempt: 0 });
  });

  it.each([
    { actions: ['open'], expected: { status: 'loading', attempt: 1 } },
    { actions: ['open', 'loaded'], expected: { status: 'ready', attempt: 1 } },
    { actions: ['open', 'failed'], expected: { status: 'error', attempt: 1 } },
    { actions: ['open', 'failed', 'retry'], expected: { status: 'loading', attempt: 2 } },
    { actions: ['open', 'failed', 'retry', 'loaded'], expected: { status: 'ready', attempt: 2 } },
    { actions: ['open', 'loaded', 'failed'], expected: { status: 'error', attempt: 1 } },
    { actions: ['open', 'loaded', 'close'], expected: { status: 'image', attempt: 1 } },
    { actions: ['open', 'failed', 'close'], expected: { status: 'image', attempt: 1 } },
    { actions: ['open', 'loaded', 'close', 'open'], expected: { status: 'loading', attempt: 2 } },
  ] as const)('$actions → $expected.status', ({ actions, expected }) => {
    expect(run(actions)).toEqual(expected);
  });

  it.each([
    { from: 'image', action: 'loaded' },
    { from: 'image', action: 'failed' },
    { from: 'image', action: 'retry' },
    { from: 'image', action: 'close' },
    { from: 'loading', action: 'open' },
    { from: 'loading', action: 'retry' },
    { from: 'ready', action: 'open' },
    { from: 'ready', action: 'loaded' },
    { from: 'ready', action: 'retry' },
    { from: 'error', action: 'open' },
    { from: 'error', action: 'loaded' },
  ] as const)('ignores $action while $from', ({ from, action }) => {
    const state: Viewer3DState = { status: from, attempt: 3 };

    expect(viewer3dReducer(state, { type: action })).toBe(state);
  });

  it('refetches on every reopen and retry by changing the attempt', () => {
    const attempts = [run(['open']), run(['open', 'failed', 'retry']), run(['open', 'close', 'open'])].map((state) => state.attempt);

    expect(attempts).toEqual([1, 2, 2]);
  });
});
