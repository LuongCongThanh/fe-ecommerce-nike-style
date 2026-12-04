'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import type { MotionValue } from 'framer-motion';
import { useMotionValueEvent, useScroll } from 'framer-motion';
import { useTheme } from 'next-themes';
import type { DirectionalLight, Mesh } from 'three';
import { Color, MathUtils, NeutralToneMapping, PlaneGeometry, Vector2, Vector3 } from 'three';

import type { ClothMaterial } from '@/app/[locale]/(shop)/home/_lib/components/scene/clothMaterial';
import { createClothMaterial } from '@/app/[locale]/(shop)/home/_lib/components/scene/clothMaterial';
import { readTokenColor } from '@/app/[locale]/(shop)/home/_lib/components/scene/cssColor';
import type { SceneBounds, SceneKeyframe, Vec3 } from '@/app/[locale]/(shop)/home/_lib/components/scene/sceneJourney';
import {
  journeyAt,
  layerOpacityAt,
  SCENE_KEYFRAMES,
  SCENE_SECTION_IDS,
  SCENE_STOP_SECTION_ID,
  shouldDrawAt,
} from '@/app/[locale]/(shop)/home/_lib/components/scene/sceneJourney';

export interface HomeSceneCanvasProps {
  /** Fired on the frame after the scene first paints; the page then hides the opening image. */
  readonly onReady: () => void;
  /** Fired when the GPU takes the context away; the page stays on the DOM version for the visit. */
  readonly onContextLost: () => void;
}

type ThemeName = 'light' | 'dark';

/** Cloth tone per scene section and theme. Abstract brand colours, not fabrics the buyer can order. */
const CLOTH_TONES: Record<ThemeName, readonly [string, string, string, string]> = {
  light: ['#d9cbb3', '#9aa6b8', '#c9a99a', '#34405c'],
  dark: ['#6a5f50', '#4d5868', '#6b5650', '#26304a'],
};

const SHEEN_TONE: Record<ThemeName, string> = { light: '#fff3dc', dark: '#d8d2c4' };

/** Background token per scene section: the page colour, then the inverse surface of section 4. */
const BACKGROUND_TOKENS = ['--color-background', '--color-background', '--color-background', '--color-surface-inverse'] as const;
const BACKGROUND_FALLBACKS = ['#fbf8f6', '#fbf8f6', '#fbf8f6', '#0a0a0a'] as const;

const POINTER_EASING = 0.06;
const PARALLAX = new Vector2(0.15, 0.1);
const MAX_FRAME_DELTA_S = 0.05;

interface Palette {
  readonly cloth: readonly Color[];
  readonly sheen: Color;
  readonly background: readonly Color[];
}

function measureBounds(): SceneBounds | null {
  const tops: number[] = [];
  for (const id of SCENE_SECTION_IDS) {
    const section = document.getElementById(id);
    if (section === null) return null;
    tops.push(section.getBoundingClientRect().top + window.scrollY);
  }
  const stop = document.getElementById(SCENE_STOP_SECTION_ID);
  if (stop === null) return null;
  return { sectionTops: tops, stopAt: stop.getBoundingClientRect().top + window.scrollY };
}

function keyframe(index: number): SceneKeyframe {
  return SCENE_KEYFRAMES[Math.min(Math.max(index, 0), SCENE_KEYFRAMES.length - 1)] ?? SCENE_KEYFRAMES[0];
}

function color(list: readonly Color[], index: number): Color {
  const picked = list[Math.min(Math.max(index, 0), list.length - 1)];
  if (picked === undefined) throw new Error('Scene palette is empty');
  return picked;
}

function lerpVec3(target: Vector3, from: Vec3, to: Vec3, t: number): Vector3 {
  return target.set(MathUtils.lerp(from[0], to[0], t), MathUtils.lerp(from[1], to[1], t), MathUtils.lerp(from[2], to[2], t));
}

function readPalette(theme: ThemeName): Palette {
  return {
    cloth: CLOTH_TONES[theme].map((tone) => new Color(tone)),
    sheen: new Color(SHEEN_TONE[theme]),
    background: BACKGROUND_TOKENS.map((token, index) => readTokenColor(token, BACKGROUND_FALLBACKS[index] ?? '#ffffff')),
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
  const keyLightRef = useRef<DirectionalLight>(null);
  const clothRef = useRef<ClothMaterial | null>(null);
  const paletteRef = useRef<Palette | null>(null);
  const frame = useRef({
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
    const geometry = new PlaneGeometry(7, 5, 160, 120);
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

  // Màu nền đọc từ design token, đọc lại mỗi khi đổi theme để vải và nền khớp trang.
  useEffect(() => {
    const palette = readPalette(resolvedTheme === 'dark' ? 'dark' : 'light');
    paletteRef.current = palette;
    clothRef.current?.material.sheenColor.copy(palette.sheen);
    invalidate();
  }, [resolvedTheme, invalidate]);

  useFrame((state, delta) => {
    const currentBounds = bounds.current;
    const cloth = clothRef.current;
    const palette = paletteRef.current;
    if (currentBounds === null || cloth === null || palette === null) return;

    cloth.time.value += Math.min(delta, MAX_FRAME_DELTA_S);
    const { from, to, t } = journeyAt(scrollY.get(), currentBounds);
    const start = keyframe(from);
    const end = keyframe(to);
    const scratch = frame.current;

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

    cloth.material.color.copy(scratch.tone.lerpColors(color(palette.cloth, from), color(palette.cloth, to), t));
    if (state.scene.background instanceof Color) {
      state.scene.background.lerpColors(color(palette.background, from), color(palette.background, to), t);
    }

    if (!scratch.hasPainted) {
      scratch.hasPainted = true;
      // Ảnh DOM chỉ ẩn ở frame sau frame đầu tiên đã vẽ, để không có khoảnh khắc trống.
      requestAnimationFrame(onFirstFrame);
    }
  });

  return (
    <>
      <hemisphereLight args={['#ffffff', '#b8b0a4', 0.9]} />
      <directionalLight ref={keyLightRef} position={[3, 4, 5]} intensity={SCENE_KEYFRAMES[0].keyLightIntensity} />
      <directionalLight position={[-4, -1, 2]} intensity={0.6} color="#dfe7ff" />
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
          scene.background = new Color(BACKGROUND_FALLBACKS[0]);
          gl.domElement.addEventListener('webglcontextlost', onContextLost, { once: true });
        }}
      >
        <ClothScene scrollY={scrollY} bounds={bounds} pointer={pointer} onFirstFrame={onReady} />
      </Canvas>
    </div>
  );
}
