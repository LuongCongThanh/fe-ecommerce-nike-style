import { act, cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { Viewer3DPrototypeCanvasProps } from '@/app/[locale]/(shop)/products/_lib/components/detail/Viewer3DPrototypeCanvas';
import { Viewer3DPrototypeGallery } from '@/app/[locale]/(shop)/products/_lib/components/detail/Viewer3DPrototypeGallery';

const canvasRendered = vi.fn<(props: Viewer3DPrototypeCanvasProps) => void>();

// The real canvas needs WebGL; the gallery only decides when it mounts and reacts to its callbacks.
// `next/dynamic` is replaced too: the stub must be what the gallery renders, synchronously.
function CanvasStub(props: Viewer3DPrototypeCanvasProps) {
  canvasRendered(props);
  return <div data-testid="viewer3d-canvas-stub" />;
}

vi.mock('next/dynamic', () => ({ default: () => CanvasStub }));
vi.mock('@/app/[locale]/(shop)/products/_lib/components/detail/Viewer3DPrototypeCanvas', () => ({ default: CanvasStub }));

function stubWebGL2(supported: boolean): void {
  const context: Partial<WebGL2RenderingContext> = {};
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(((contextId: string) =>
    contextId === 'webgl2' && supported ? context : null) as HTMLCanvasElement['getContext']);
}

function renderGallery() {
  return render(<Viewer3DPrototypeGallery posterSrc="/poster.jpg" posterAlt="Ghế mẫu" modelUrl="/model.glb" />);
}

async function openViewer(): Promise<void> {
  await userEvent.click(await screen.findByRole('button', { name: 'Xem 3D' }));
  await screen.findByTestId('viewer3d-canvas-stub');
}

function canvas(): Viewer3DPrototypeCanvasProps {
  const props = canvasRendered.mock.lastCall?.[0];
  if (props === undefined) throw new Error('canvas not mounted');
  return props;
}

describe('Viewer3DPrototypeGallery', () => {
  beforeEach(() => {
    vi.stubGlobal('requestIdleCallback', (run: () => void) => {
      run();
      return 1;
    });
    vi.stubGlobal('cancelIdleCallback', () => undefined);
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('shows the photo and mounts no viewer before the buyer presses "Xem 3D"', async () => {
    stubWebGL2(true);
    renderGallery();

    expect(await screen.findByRole('button', { name: 'Xem 3D' })).toBeInTheDocument();
    expect(screen.getByAltText('Ghế mẫu')).toBeInTheDocument();
    expect(screen.queryByTestId('viewer3d-canvas-stub')).not.toBeInTheDocument();
  });

  it('keeps the photo and offers no "Xem 3D" without WebGL2', async () => {
    stubWebGL2(false);
    renderGallery();

    await act(async () => Promise.resolve());

    expect(screen.queryByRole('button', { name: 'Xem 3D' })).not.toBeInTheDocument();
    expect(screen.getByAltText('Ghế mẫu')).toBeInTheDocument();
  });

  it('keeps the photo until the model drew, then hands over to the viewer', async () => {
    stubWebGL2(true);
    renderGallery();

    await openViewer();
    expect(screen.getByTestId('viewer3d-stage')).toHaveAttribute('data-status', 'loading');
    expect(screen.getByAltText('Ghế mẫu')).toBeInTheDocument();

    act(() => {
      canvas().onLoaded();
    });

    expect(screen.getByTestId('viewer3d-stage')).toHaveAttribute('data-status', 'ready');
    expect(screen.queryByAltText('Ghế mẫu')).not.toBeInTheDocument();
  });

  it('offers retry after a failed load and refetches on retry', async () => {
    stubWebGL2(true);
    renderGallery();
    await openViewer();

    act(() => {
      canvas().onFailed();
    });
    expect(screen.queryByTestId('viewer3d-canvas-stub')).not.toBeInTheDocument();
    expect(screen.getByAltText('Ghế mẫu')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Thử lại' }));

    // The failed canvas was unmounted, so this is a fresh mount that fetches again.
    expect(await screen.findByTestId('viewer3d-canvas-stub')).toBeInTheDocument();
    expect(screen.getByTestId('viewer3d-stage')).toHaveAttribute('data-status', 'loading');
  });

  it('goes back to the photo and returns focus to "Xem 3D"', async () => {
    stubWebGL2(true);
    renderGallery();
    await openViewer();
    act(() => {
      canvas().onLoaded();
    });

    expect(screen.getByRole('button', { name: 'Quay về ảnh' })).toHaveFocus();
    await userEvent.click(screen.getByRole('button', { name: 'Quay về ảnh' }));

    expect(screen.queryByTestId('viewer3d-canvas-stub')).not.toBeInTheDocument();
    expect(screen.getByAltText('Ghế mẫu')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Xem 3D' })).toHaveFocus();
  });

  it('passes the chosen material to the viewer and keeps it across close and reopen', async () => {
    stubWebGL2(true);
    renderGallery();
    await openViewer();

    await userEvent.click(screen.getByRole('radio', { name: 'Mẫu B (texture)' }));
    expect(canvas().choice.id).toBe('texture-b');
    await userEvent.click(screen.getByRole('radio', { name: 'Mẫu A (texture)' }));
    expect(canvas().choice.id).toBe('texture-a');
    await userEvent.click(screen.getByRole('radio', { name: 'Navy' }));
    await userEvent.click(screen.getByRole('button', { name: 'Quay về ảnh' }));
    await openViewer();

    expect(canvas().choice).toMatchObject({ id: 'navy', tint: '#243247' });
  });
});
