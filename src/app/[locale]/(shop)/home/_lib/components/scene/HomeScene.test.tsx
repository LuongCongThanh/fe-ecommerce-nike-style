import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { HomeScene } from '@/app/[locale]/(shop)/home/_lib/components/scene/HomeScene';
import type { HomeSceneCanvasProps } from '@/app/[locale]/(shop)/home/_lib/components/scene/HomeSceneCanvas';
import { useCanRender3D } from '@/app/[locale]/(shop)/home/_lib/hooks/useCanRender3D';
import type { CanRender3D } from '@/app/[locale]/(shop)/home/_lib/hooks/useCanRender3D';

vi.mock('@/app/[locale]/(shop)/home/_lib/hooks/useCanRender3D', () => ({ useCanRender3D: vi.fn() }));

let canvasProps: HomeSceneCanvasProps | null = null;

// The real canvas needs WebGL; the gate only decides whether it mounts and reacts to its callbacks.
vi.mock('@/app/[locale]/(shop)/home/_lib/components/scene/HomeSceneCanvas', () => ({
  HomeSceneCanvas: (props: HomeSceneCanvasProps) => {
    canvasProps = props;
    return <div data-testid="home-scene-canvas" />;
  },
}));

let desktopMatches = true;
const mediaListeners = new Set<() => void>();

function mockViewport(): void {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      get matches() {
        return desktopMatches;
      },
      media: query,
      addEventListener: (_type: string, listener: () => void) => {
        mediaListeners.add(listener);
      },
      removeEventListener: (_type: string, listener: () => void) => {
        mediaListeners.delete(listener);
      },
    })),
  );
}

function setGate(gate: CanRender3D): void {
  vi.mocked(useCanRender3D).mockReturnValue(gate);
}

async function expectCanvasMounted(): Promise<void> {
  expect(await screen.findByTestId('home-scene-canvas')).toBeInTheDocument();
}

describe('HomeScene', () => {
  beforeEach(() => {
    desktopMatches = true;
    canvasProps = null;
    mediaListeners.clear();
    mockViewport();
  });

  afterEach(() => {
    delete document.documentElement.dataset.homeScene;
    vi.unstubAllGlobals();
    vi.clearAllMocks();
  });

  it('mounts the scene on the full tier once every gate passed, and marks the page while it loads', async () => {
    setGate({ status: 'ready', tier: 'full' });

    render(<HomeScene />);

    await expectCanvasMounted();
    expect(document.documentElement.dataset.homeScene).toBe('loading');
  });

  it.each<CanRender3D>([
    { status: 'pending', tier: 'full' },
    { status: 'off', tier: 'full' },
    { status: 'ready', tier: 'lite' },
  ])('keeps the DOM page when the gate reports $status on the $tier tier', (gate) => {
    setGate(gate);

    render(<HomeScene />);

    expect(screen.queryByTestId('home-scene-canvas')).not.toBeInTheDocument();
    expect(document.documentElement.dataset.homeScene).toBeUndefined();
  });

  it('keeps the DOM page on a viewport narrower than 1024 px', () => {
    desktopMatches = false;
    setGate({ status: 'ready', tier: 'full' });

    render(<HomeScene />);

    expect(screen.queryByTestId('home-scene-canvas')).not.toBeInTheDocument();
  });

  it('drops back to the DOM page when the window is narrowed below 1024 px', async () => {
    setGate({ status: 'ready', tier: 'full' });
    render(<HomeScene />);
    await expectCanvasMounted();

    act(() => {
      desktopMatches = false;
      for (const listener of mediaListeners) listener();
    });

    expect(screen.queryByTestId('home-scene-canvas')).not.toBeInTheDocument();
    expect(document.documentElement.dataset.homeScene).toBeUndefined();
  });

  it('hands the opening over to the scene after its first frame', async () => {
    setGate({ status: 'ready', tier: 'full' });
    render(<HomeScene />);
    await expectCanvasMounted();

    act(() => {
      canvasProps?.onReady();
    });

    expect(document.documentElement.dataset.homeScene).toBe('on');
  });

  it('stays on the DOM page for the rest of the visit after the WebGL context is lost', async () => {
    setGate({ status: 'ready', tier: 'full' });
    const { rerender } = render(<HomeScene />);
    await expectCanvasMounted();

    act(() => {
      canvasProps?.onReady();
      canvasProps?.onContextLost();
    });
    rerender(<HomeScene />);

    expect(screen.queryByTestId('home-scene-canvas')).not.toBeInTheDocument();
    expect(document.documentElement.dataset.homeScene).toBeUndefined();
  });
});
