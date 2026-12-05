'use client';

import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';

import { useReducedMotion } from 'framer-motion';
import { Box, ImageIcon, Loader2, RotateCcw } from 'lucide-react';

import type { Viewer3DMaterialChoice } from '@/app/[locale]/(shop)/products/_lib/components/detail/viewer3dMaterials';
import { DEFAULT_VIEWER3D_MATERIAL, VIEWER3D_MATERIALS } from '@/app/[locale]/(shop)/products/_lib/components/detail/viewer3dMaterials';
import { INITIAL_VIEWER3D_STATE, viewer3dReducer } from '@/app/[locale]/(shop)/products/_lib/components/detail/viewer3dState';
import { cn } from '@/shared/styles/cn';

/** The code chunk only; the model itself is fetched by the canvas after "Xem 3D". */
const loadCanvasModule = async () => import('@/app/[locale]/(shop)/products/_lib/components/detail/Viewer3DPrototypeCanvas');

/** Warming the chunk is best effort; a failed warm-up is retried by `next/dynamic` on open. */
function warmCanvasModule(): void {
  loadCanvasModule().catch(() => undefined);
}

const Viewer3DPrototypeCanvas = dynamic(async () => loadCanvasModule().then((module) => module.default), { ssr: false, loading: () => null });

/** Real WebGL2 probe: the constructor exists on blocklisted drivers whose `getContext` returns null. */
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

function formatMegabytes(bytes: number): string {
  return (bytes / 1_048_576).toFixed(1);
}

interface Viewer3DPrototypeGalleryProps {
  readonly posterSrc: string;
  readonly posterAlt: string;
  readonly modelUrl: string;
}

/**
 * Prototype (ticket 73) of the 3D Viewer in the PDP gallery (docs/canonical/business/product-3d-viewer.md):
 * the photo shows first; "Xem 3D" loads the model and replaces the photo in place; "Quay về ảnh"
 * brings it back; a failure offers retry and the photo. Material choice is DOM, outside the canvas.
 */
export function Viewer3DPrototypeGallery({ posterSrc, posterAlt, modelUrl }: Viewer3DPrototypeGalleryProps) {
  const reducedMotion = useReducedMotion() ?? false;
  const [state, dispatch] = useReducer(viewer3dReducer, INITIAL_VIEWER3D_STATE);
  const [canShow3D, setCanShow3D] = useState(false);
  const [choice, setChoice] = useState<Viewer3DMaterialChoice>(DEFAULT_VIEWER3D_MATERIAL);
  const [progress, setProgress] = useState<{ loaded: number; total: number | null } | null>(null);
  const openButtonRef = useRef<HTMLButtonElement>(null);
  const backButtonRef = useRef<HTMLButtonElement>(null);
  const wasOpenRef = useRef(false);

  // Probe and warm the code chunk in an idle slot, never during the photo's LCP window.
  useEffect(() => {
    const run = () => {
      const supported = supportsWebGL2();
      setCanShow3D(supported);
      if (supported) warmCanvasModule();
    };
    if (typeof window.requestIdleCallback === 'function') {
      const handle = window.requestIdleCallback(run, { timeout: 2_000 });
      return () => {
        window.cancelIdleCallback(handle);
      };
    }
    const handle = window.setTimeout(run, 2_000);
    return () => {
      window.clearTimeout(handle);
    };
  }, []);

  // Focus follows the swap: into the viewer controls on open, back to "Xem 3D" on close.
  useEffect(() => {
    const isOpen = state.status !== 'image';
    if (isOpen && !wasOpenRef.current) backButtonRef.current?.focus();
    if (!isOpen && wasOpenRef.current) openButtonRef.current?.focus();
    wasOpenRef.current = isOpen;
  }, [state.status]);

  const warmCode = useCallback(() => {
    warmCanvasModule();
  }, []);

  const handleOpen = useCallback(() => {
    performance.mark('viewer3d:open');
    setProgress(null);
    dispatch({ type: 'open' });
  }, []);

  const handleRetry = useCallback(() => {
    performance.mark('viewer3d:open');
    setProgress(null);
    dispatch({ type: 'retry' });
  }, []);

  const handleLoaded = useCallback(() => {
    performance.mark('viewer3d:ready');
    performance.measure('viewer3d:open-to-ready', 'viewer3d:open', 'viewer3d:ready');
    dispatch({ type: 'loaded' });
  }, []);

  const handleFailed = useCallback(() => {
    dispatch({ type: 'failed' });
  }, []);

  const handleProgress = useCallback((loaded: number, total: number | null) => {
    setProgress({ loaded, total });
  }, []);

  const isOpen = state.status !== 'image';
  const showPoster = state.status !== 'ready';

  const statusText = (() => {
    switch (state.status) {
      case 'image':
        return '';
      case 'loading':
        return progress !== null && progress.total !== null && progress.total > 0
          ? `Đang tải mô hình 3D ${formatMegabytes(progress.loaded)}/${formatMegabytes(progress.total)} MB`
          : 'Đang tải mô hình 3D';
      case 'ready':
        return 'Đã mở Trình xem 3D. Dùng phím mũi tên trái/phải để xoay.';
      case 'error':
        return 'Không tải được mô hình 3D.';
    }
  })();

  return (
    <div className="flex flex-col gap-4">
      <div className="bg-muted relative aspect-[4/5] w-full overflow-hidden rounded-xl" data-testid="viewer3d-stage" data-status={state.status}>
        {isOpen && state.status !== 'error' ? (
          <Viewer3DPrototypeCanvas
            key={state.attempt}
            modelUrl={modelUrl}
            choice={choice}
            reducedMotion={reducedMotion}
            label={`Mô hình 3D: ${posterAlt}. Dùng phím mũi tên trái/phải để xoay.`}
            onLoaded={handleLoaded}
            onFailed={handleFailed}
            onProgress={handleProgress}
          />
        ) : null}

        {showPoster ? (
          <div className={cn('pointer-events-none absolute inset-0', state.status === 'loading' && 'opacity-80')}>
            <Image src={posterSrc} alt={posterAlt} fill priority sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />
          </div>
        ) : null}

        {state.status === 'loading' ? (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center gap-2 bg-black/55 px-4 py-3 text-sm text-white">
            <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden />
            <span>{statusText}</span>
          </div>
        ) : null}

        {state.status === 'error' ? (
          <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-center gap-3 bg-black/70 px-4 py-3 text-sm text-white">
            <span className="flex-1">Không tải được mô hình 3D. Ảnh sản phẩm vẫn xem được.</span>
            <button
              type="button"
              onClick={handleRetry}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-white px-4 font-medium text-black focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black focus-visible:outline-none"
            >
              <RotateCcw className="size-4" aria-hidden />
              Thử lại
            </button>
          </div>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {!isOpen && canShow3D ? (
          <button
            ref={openButtonRef}
            type="button"
            onClick={handleOpen}
            onPointerEnter={warmCode}
            onFocus={warmCode}
            className="border-border hover:bg-muted focus-visible:ring-ring inline-flex min-h-11 items-center gap-2 rounded-full border px-5 text-sm font-medium focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
          >
            <Box className="size-4" aria-hidden />
            Xem 3D
          </button>
        ) : null}
        {isOpen ? (
          <button
            ref={backButtonRef}
            type="button"
            onClick={() => {
              dispatch({ type: 'close' });
            }}
            className="border-border hover:bg-muted focus-visible:ring-ring inline-flex min-h-11 items-center gap-2 rounded-full border px-5 text-sm font-medium focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
          >
            <ImageIcon className="size-4" aria-hidden />
            Quay về ảnh
          </button>
        ) : null}
      </div>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-medium">Chất liệu (demo)</legend>
        <div className="flex flex-wrap gap-2">
          {VIEWER3D_MATERIALS.map((option) => (
            <label
              key={option.id}
              className={cn(
                'has-[:focus-visible]:ring-ring border-border inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-3 text-sm has-[:focus-visible]:ring-2',
                option.id === choice.id && 'border-foreground bg-muted font-medium',
              )}
            >
              <input
                type="radio"
                name="viewer3d-material"
                value={option.id}
                checked={option.id === choice.id}
                onChange={() => {
                  setChoice(option);
                }}
                className="sr-only"
              />
              {option.tint !== null ? (
                <span className="border-border size-4 rounded-full border" style={{ backgroundColor: option.tint }} aria-hidden />
              ) : null}
              {option.label}
            </label>
          ))}
        </div>
        <p className="text-muted-foreground text-xs">Màu minh họa — chưa đối chiếu mẫu vải thật. Mẫu A/B là texture demo CC0 của model thử.</p>
      </fieldset>

      <span role="status" aria-live="polite" className="sr-only">
        {statusText}
      </span>
    </div>
  );
}
