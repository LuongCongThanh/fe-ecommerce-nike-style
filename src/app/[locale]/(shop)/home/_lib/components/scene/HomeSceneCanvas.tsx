'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import type { MotionValue } from 'framer-motion';
import { useMotionValueEvent, useScroll } from 'framer-motion';
import { useTheme } from 'next-themes';
import type { DirectionalLight, HemisphereLight, Mesh } from 'three';
import { Color, MathUtils, NeutralToneMapping, PlaneGeometry, Vector2, Vector3 } from 'three';

import type { ClothMaterial } from '@/app/[locale]/(shop)/home/_lib/components/scene/clothMaterial';
import { CLOTH_SIZE, createClothMaterial, setTopFade } from '@/app/[locale]/(shop)/home/_lib/components/scene/clothMaterial';
import { readTokenColor } from '@/app/[locale]/(shop)/home/_lib/components/scene/cssColor';
import type { ColorToken, PerSection, SceneBounds, Vec3 } from '@/app/[locale]/(shop)/home/_lib/components/scene/sceneJourney';
import {
  atSection,
  journeyAt,
  layerOpacityAt,
  SCENE_KEYFRAMES,
  SCENE_SECTION_IDS,
  SCENE_STOP_SECTION_ID,
  shouldDrawAt,
} from '@/app/[locale]/(shop)/home/_lib/components/scene/sceneJourney';

export interface HomeSceneCanvasProps {
  /** Fired on the frame after the scene first paints; the page then makes the scene sections see-through. */
  readonly onReady: () => void;
  /** Fired when the GPU takes the context away; never when the scene itself is taken down. */
  readonly onContextLost: () => void;
}

/** Scene colours outside the per-section keyframes; every one is a design token (`preset.css`). */
const SHEEN_TOKEN: ColorToken = '--scene-sheen';
const SKY_LIGHT_TOKEN: ColorToken = '--scene-light-sky';
const GROUND_LIGHT_TOKEN: ColorToken = '--scene-light-ground';
const FILL_LIGHT_TOKEN: ColorToken = '--scene-light-fill';

/** Painted only when a token is missing (stylesheet not loaded yet); a neutral grey, not a brand colour. */
const MISSING_TOKEN_COLOR = '#808080';

const POINTER_EASING = 0.06;
const PARALLAX = new Vector2(0.15, 0.1);
const MAX_FRAME_DELTA_S = 0.05;

interface Palette {
  readonly cloth: PerSection<Color>;
  readonly background: PerSection<Color>;
  readonly sheen: Color;
  readonly skyLight: Color;
  readonly groundLight: Color;
  readonly fillLight: Color;
}

function measureBounds(): SceneBounds | null {
  const tops = SCENE_SECTION_IDS.map((id) => document.getElementById(id)?.getBoundingClientRect().top);
  const stop = document.getElementById(SCENE_STOP_SECTION_ID);
  const [opening, fabrics, styles, tailoring] = tops;
  if (opening === undefined || fabrics === undefined || styles === undefined || tailoring === undefined || stop === null) return null;
  const toDocument = (top: number): number => top + window.scrollY;
  return {
    sectionTops: [toDocument(opening), toDocument(fabrics), toDocument(styles), toDocument(tailoring)],
    stopAt: toDocument(stop.getBoundingClientRect().top),
  };
}

function lerpVec3(target: Vector3, from: Vec3, to: Vec3, t: number): Vector3 {
  return target.set(MathUtils.lerp(from[0], to[0], t), MathUtils.lerp(from[1], to[1], t), MathUtils.lerp(from[2], to[2], t));
}

function readToken(token: ColorToken): Color {
  return readTokenColor(token, MISSING_TOKEN_COLOR);
}

function readSectionTokens(pick: (index: 0 | 1 | 2 | 3) => ColorToken): PerSection<Color> {
  return [readToken(pick(0)), readToken(pick(1)), readToken(pick(2)), readToken(pick(3))];
}

/** Every scene colour, read from the tokens of the theme now on `<html>`. */
function readPalette(): Palette {
  return {
    cloth: readSectionTokens((index) => SCENE_KEYFRAMES[index].clothToken),
    background: readSectionTokens((index) => SCENE_KEYFRAMES[index].backgroundToken),
    sheen: readToken(SHEEN_TOKEN),
    skyLight: readToken(SKY_LIGHT_TOKEN),
    groundLight: readToken(GROUND_LIGHT_TOKEN),
    fillLight: readToken(FILL_LIGHT_TOKEN),
  };
}

/** Bounds of the scene sections, re-measured whenever the page reflows. */
function useSceneBounds(): React.RefObject<SceneBounds | null> {
  const bounds = useRef<SceneBounds | null>(null);

  useLayoutEffect(() => {
    const update = (): void => {
      bounds.current = measureBounds();
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(document.body);
    return () => {
      observer.disconnect();
    };
  }, []);

  return bounds;
}

/** Pointer position in -1..1, read from the window because the canvas never takes pointer events. */
function useWindowPointer(): React.RefObject<Vector2> {
  const pointer = useRef(new Vector2());

  useEffect(() => {
    const handlePointerMove = (event: PointerEvent): void => {
      pointer.current.set((event.clientX / window.innerWidth) * 2 - 1, -((event.clientY / window.innerHeight) * 2 - 1));
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
    };
  }, []);

  return pointer;
}

function useIsTabVisible(): boolean {
  const [isVisible, setIsVisible] = useState(() => document.visibilityState === 'visible');

  useEffect(() => {
    const handleVisibilityChange = (): void => {
      setIsVisible(document.visibilityState === 'visible');
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  return isVisible;
}

/**
 * Reports a real WebGL context loss. On unmount React Three Fiber disposes the renderer and then
 * calls `forceContextLoss()`, which fires `webglcontextlost` too, so taking the scene down must not
 * read as a loss. React runs a deleted parent's layout-effect cleanup before the cleanups of its
 * children, and `<Canvas>` starts its teardown from one of those; this cleanup therefore detaches the
 * listener first, whatever order the two renderers schedule the rest in.
 */
function useContextLossListener(onContextLost: () => void): (canvas: HTMLCanvasElement) => void {
  const detachRef = useRef<(() => void) | null>(null);

  useLayoutEffect(
    () => () => {
      detachRef.current?.();
      detachRef.current = null;
    },
    [],
  );

  return (canvas) => {
    detachRef.current?.();
    canvas.addEventListener('webglcontextlost', onContextLost, { once: true });
    detachRef.current = () => {
      canvas.removeEventListener('webglcontextlost', onContextLost);
    };
  };
}

interface ClothSceneProps {
  readonly scrollY: MotionValue<number>;
  readonly bounds: React.RefObject<SceneBounds | null>;
  readonly pointer: React.RefObject<Vector2>;
  readonly onFirstFrame: () => void;
}

function ClothScene({ scrollY, bounds, pointer, onFirstFrame }: ClothSceneProps): React.JSX.Element {
  const { invalidate } = useThree();
  const { resolvedTheme } = useTheme();
  const meshRef = useRef<Mesh>(null);
  const skyLightRef = useRef<HemisphereLight>(null);
  const keyLightRef = useRef<DirectionalLight>(null);
  const fillLightRef = useRef<DirectionalLight>(null);
  const clothRef = useRef<ClothMaterial | null>(null);
  const paletteRef = useRef<Palette | null>(null);
  // Object dùng lại mỗi frame, để vòng vẽ không tạo rác cho GC.
  const scratchRef = useRef({
    hasPainted: false,
    easedPointer: new Vector2(),
    position: new Vector3(),
    target: new Vector3(),
    rotation: new Vector3(),
    tone: new Color(),
  });

  // three.js objects are built imperatively and owned by refs, so React never snapshots or freezes them.
  useLayoutEffect(() => {
    const cloth = createClothMaterial();
    const geometry = new PlaneGeometry(CLOTH_SIZE.width, CLOTH_SIZE.height, 160, 120);
    clothRef.current = cloth;
    const mesh = meshRef.current;
    if (mesh !== null) {
      mesh.geometry.dispose();
      mesh.geometry = geometry;
      mesh.material = cloth.material;
    }
    return () => {
      clothRef.current = null;
      cloth.material.dispose();
      geometry.dispose();
    };
  }, []);

  // Mọi màu của scene đọc từ design token, đọc lại mỗi khi đổi theme để vải, đèn và nền khớp trang.
  useEffect(() => {
    const palette = readPalette();
    paletteRef.current = palette;
    clothRef.current?.material.sheenColor.copy(palette.sheen);
    skyLightRef.current?.color.copy(palette.skyLight);
    skyLightRef.current?.groundColor.copy(palette.groundLight);
    fillLightRef.current?.color.copy(palette.fillLight);
    invalidate();
  }, [resolvedTheme, invalidate]);

  useFrame((state, delta) => {
    const currentBounds = bounds.current;
    const cloth = clothRef.current;
    const palette = paletteRef.current;
    if (currentBounds === null || cloth === null || palette === null) return;

    cloth.time.value += Math.min(delta, MAX_FRAME_DELTA_S);
    setTopFade(cloth, state.gl.domElement.height, state.viewport.dpr);
    const { from, to, t } = journeyAt(scrollY.get(), currentBounds);
    const start = atSection(SCENE_KEYFRAMES, from);
    const end = atSection(SCENE_KEYFRAMES, to);
    const scratch = scratchRef.current;

    scratch.easedPointer.lerp(pointer.current, POINTER_EASING);
    lerpVec3(scratch.position, start.cameraPosition, end.cameraPosition, t);
    state.camera.position.set(
      scratch.position.x + scratch.easedPointer.x * PARALLAX.x,
      scratch.position.y + scratch.easedPointer.y * PARALLAX.y,
      scratch.position.z,
    );
    state.camera.lookAt(lerpVec3(scratch.target, start.cameraTarget, end.cameraTarget, t));

    const mesh = meshRef.current;
    if (mesh !== null) mesh.rotation.setFromVector3(lerpVec3(scratch.rotation, start.clothRotation, end.clothRotation, t));

    const keyLight = keyLightRef.current;
    if (keyLight !== null) keyLight.intensity = MathUtils.lerp(start.keyLightIntensity, end.keyLightIntensity, t);

    cloth.material.color.copy(scratch.tone.lerpColors(atSection(palette.cloth, from), atSection(palette.cloth, to), t));
    if (state.scene.background instanceof Color) {
      state.scene.background.lerpColors(atSection(palette.background, from), atSection(palette.background, to), t);
    }

    if (!scratch.hasPainted) {
      scratch.hasPainted = true;
      // Các phần chỉ trong suốt ở frame sau frame đầu tiên đã vẽ, để không có khoảnh khắc trống.
      requestAnimationFrame(onFirstFrame);
    }
  });

  return (
    <>
      <hemisphereLight ref={skyLightRef} intensity={0.9} />
      <directionalLight ref={keyLightRef} position={[3, 4, 5]} intensity={SCENE_KEYFRAMES[0].keyLightIntensity} />
      <directionalLight ref={fillLightRef} position={[-4, -1, 2]} intensity={0.6} />
      <mesh ref={meshRef} />
    </>
  );
}

/**
 * The fixed canvas behind the home page (ADR 0006). It only paints pixels: the layer sits under
 * `main`'s content (`z-index: -1` in the stacking context `globals.css` gives `main`), takes no
 * pointer events and is hidden from assistive technology. Native scroll drives it; it stops drawing
 * once the ready-to-wear section covers the viewport, and whenever the tab is hidden.
 */
export function HomeSceneCanvas({ onReady, onContextLost }: HomeSceneCanvasProps): React.JSX.Element {
  const { scrollY } = useScroll();
  const bounds = useSceneBounds();
  const pointer = useWindowPointer();
  const isTabVisible = useIsTabVisible();
  const listenForContextLoss = useContextLossListener(onContextLost);
  const layerRef = useRef<HTMLDivElement>(null);
  // Trang có thể đã cuộn sẵn khi scene mount (quay lại bằng nút Back), nên trạng thái đầu đọc từ vị trí hiện tại.
  const [isInJourney, setIsInJourney] = useState(() => {
    const initialBounds = measureBounds();
    return initialBounds === null || shouldDrawAt(window.scrollY, initialBounds);
  });

  const applyLayerOpacity = (y: number): void => {
    const currentBounds = bounds.current;
    const layer = layerRef.current;
    if (currentBounds !== null && layer !== null) layer.style.opacity = String(layerOpacityAt(y, currentBounds, window.innerHeight));
  };

  useMotionValueEvent(scrollY, 'change', (y) => {
    const currentBounds = bounds.current;
    if (currentBounds === null) return;
    setIsInJourney(shouldDrawAt(y, currentBounds));
    applyLayerOpacity(y);
  });

  useLayoutEffect(() => {
    applyLayerOpacity(window.scrollY);
  });

  const isDrawing = isInJourney && isTabVisible;

  return (
    <div
      ref={layerRef}
      aria-hidden="true"
      data-home-scene-layer=""
      className="home-scene-layer"
      style={{ visibility: isInJourney ? 'visible' : 'hidden' }}
    >
      <Canvas
        frameloop={isDrawing ? 'always' : 'never'}
        dpr={[1, 2]}
        camera={{ fov: 40, position: [...SCENE_KEYFRAMES[0].cameraPosition] }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        style={{ pointerEvents: 'none' }}
        onCreated={({ gl, scene }) => {
          gl.toneMapping = NeutralToneMapping;
          scene.background = readToken(SCENE_KEYFRAMES[0].backgroundToken);
          listenForContextLoss(gl.domElement);
        }}
      >
        <ClothScene scrollY={scrollY} bounds={bounds} pointer={pointer} onFirstFrame={onReady} />
      </Canvas>
    </div>
  );
}
