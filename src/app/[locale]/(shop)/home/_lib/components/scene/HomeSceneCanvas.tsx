'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';

import { Line } from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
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
import { ILLUSTRATIVE_COLORS } from '@/app/[locale]/(shop)/home/_lib/content/illustrative-colors';
import { ScrollTrigger } from '@/app/[locale]/(shop)/home/_lib/motion/gsap';
import { processStepAt, sceneSignals, stepProgressAt } from '@/app/[locale]/(shop)/home/_lib/motion/sceneSignals';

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

/** How fast swatch and process effects ease in and out. */
const EFFECT_EASING = 3;

/** Index of the fabrics section in the scene journey; the picked swatch tints the cloth there. */
const FABRICS_KEYFRAME = 1;

/** Steps of the tailoring process the cloth acts out (Q32), in page order. */
const PROCESS_STEP = { consult: 0, measure: 1, basteFitting: 2, finalFitting: 3, delivery: 4 } as const;

/** Wave height per process step: the cloth settles flat at the final fitting and stays calm at delivery. */
const PROCESS_WAVE_SCALE = [1, 1, 0.85, 0.15, 0.35] as const;

/** Extra camera distance at delivery, as the camera steps back from the finished cloth. */
const DELIVERY_PULLBACK = 1.6;

/**
 * Khung nhìn khi section Quy trình đang ghim: vải nằm giữa cột phải (ảnh minh họa là thẻ nhỏ ở góc),
 * ít nghiêng hơn và sáng hơn để thước dây, đường lược đọc được trên nền tối.
 */
const PROCESS_VIEW = {
  cameraPosition: new Vector3(-0.55, -0.1, 4.2),
  cameraTarget: new Vector3(-0.55, -0.1, 0),
  clothRotation: new Vector3(-0.2, -0.15, 0.08),
  keyLightIntensity: 3.2,
} as const;

/** Swatches the cloth cycles through during the consultation step; black is left out on the dark section. */
const CONSULT_COLORS = ILLUSTRATIVE_COLORS.filter((color) => color.id !== 'black').map((color) => new Color(color.hex));

/** A measuring-tape loop around the cloth, in the cloth's local space, just in front of its waves. */
const TAPE_POINTS: Array<[number, number, number]> = Array.from({ length: 97 }, (_, index) => {
  const angle = (index / 96) * Math.PI * 2;
  return [Math.cos(angle) * 0.8, Math.sin(angle) * 0.45, 0.35 + Math.sin(angle * 3) * 0.03];
});
const TAPE_LENGTH = TAPE_POINTS.reduce((length, point, index) => {
  const previous = TAPE_POINTS[index - 1];
  return previous === undefined ? length : length + Math.hypot(point[0] - previous[0], point[1] - previous[1], point[2] - previous[2]);
}, 0);

/** A basting stitch running across the cloth. */
const STITCH_POINTS: Array<[number, number, number]> = Array.from({ length: 61 }, (_, index) => {
  const x = -0.9 + (index / 60) * 1.8;
  return [x, Math.sin(x * 2.4) * 0.12 - 0.05, 0.35];
});

type LineHandle = React.ComponentRef<typeof Line>;

function easeTowards(current: number, target: number, delta: number): number {
  return MathUtils.damp(current, target, EFFECT_EASING, delta);
}

/** Objects and eased values the frame loop reuses, so drawing a frame makes no garbage. */
interface FrameScratch {
  hasPainted: boolean;
  readonly easedPointer: Vector2;
  readonly position: Vector3;
  readonly target: Vector3;
  readonly rotation: Vector3;
  readonly tone: Color;
  readonly swatch: Color;
  swatchMix: number;
  processMix: number;
  tapeOpacity: number;
  stitchOpacity: number;
  waveScale: number;
  pullback: number;
}

function createFrameScratch(): FrameScratch {
  return {
    hasPainted: false,
    easedPointer: new Vector2(),
    position: new Vector3(),
    target: new Vector3(),
    rotation: new Vector3(),
    tone: new Color(),
    swatch: new Color(),
    swatchMix: 0,
    processMix: 0,
    tapeOpacity: 0,
    stitchOpacity: 0,
    waveScale: 1,
    pullback: 0,
  };
}

interface ProcessLines {
  readonly tape: LineHandle | null;
  readonly stitch: LineHandle | null;
}

/**
 * Quy trình may đo (Q32): section 4 ghim lại, mỗi bước đổi tấm vải theo một cách — thước dây ở bước
 * Đo, đường lược ở Thử nháp, vải phẳng dần ở Thử hoàn thiện, camera lùi ra ở bước Giao.
 */
function applyProcessState(scratch: FrameScratch, cloth: ClothMaterial, lines: ProcessLines, delta: number): void {
  const { isProcessActive, processProgress } = sceneSignals;
  const step = processStepAt(processProgress);
  const isStep = (index: number): number => (isProcessActive && step === index ? 1 : 0);
  scratch.processMix = easeTowards(scratch.processMix, isProcessActive ? 1 : 0, delta);
  scratch.tapeOpacity = easeTowards(scratch.tapeOpacity, isStep(PROCESS_STEP.measure), delta);
  scratch.stitchOpacity = easeTowards(scratch.stitchOpacity, isStep(PROCESS_STEP.basteFitting), delta);
  scratch.waveScale = easeTowards(scratch.waveScale, isProcessActive ? (PROCESS_WAVE_SCALE[step] ?? 1) : 1, delta);
  scratch.pullback = easeTowards(scratch.pullback, isStep(PROCESS_STEP.delivery) * DELIVERY_PULLBACK, delta);
  cloth.waveScale.value = scratch.waveScale;

  const { tape, stitch } = lines;
  if (tape !== null) {
    // Thước dây vẽ dần theo tiến độ bước Đo: nét đầu dài bằng đoạn đã đo, khoảng hở che phần còn lại.
    tape.material.dashSize = Math.max(TAPE_LENGTH * stepProgressAt(processProgress, PROCESS_STEP.measure), 0.0001);
    tape.material.gapSize = TAPE_LENGTH;
    tape.material.opacity = scratch.tapeOpacity;
    tape.visible = scratch.tapeOpacity > 0.01;
  }
  if (stitch !== null) {
    stitch.material.dashOffset = -cloth.time.value * 0.2;
    stitch.material.opacity = scratch.stitchOpacity;
    stitch.visible = scratch.stitchOpacity > 0.01;
  }
}

/** Blends the picked swatch near the fabrics section, and the colour cycle of the consultation step, into `scratch.tone`. */
function tintCloth(scratch: FrameScratch, journey: { readonly from: number; readonly to: number; readonly t: number }, delta: number): void {
  const swatchHex = sceneSignals.swatch;
  if (swatchHex !== null) scratch.swatch.set(swatchHex);
  scratch.swatchMix = easeTowards(scratch.swatchMix, swatchHex === null ? 0 : 1, delta);
  const { from, to, t } = journey;
  let nearFabrics = 0;
  if (from === FABRICS_KEYFRAME) nearFabrics = 1 - t;
  else if (to === FABRICS_KEYFRAME) nearFabrics = t;
  scratch.tone.lerp(scratch.swatch, scratch.swatchMix * nearFabrics);

  // Bước Tư vấn: vải lần lượt mang các Màu minh họa, như đang xem mẫu vải.
  const progress = sceneSignals.processProgress;
  if (processStepAt(progress) !== PROCESS_STEP.consult || scratch.processMix <= 0) return;
  const position = stepProgressAt(progress, PROCESS_STEP.consult) * (CONSULT_COLORS.length - 1);
  const index = Math.floor(position);
  const current = CONSULT_COLORS[index];
  const next = CONSULT_COLORS[Math.min(index + 1, CONSULT_COLORS.length - 1)];
  if (current === undefined || next === undefined) return;
  scratch.swatch.lerpColors(current, next, position - index);
  scratch.tone.lerp(scratch.swatch, scratch.processMix);
}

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

function applyLayerOpacity(layer: HTMLDivElement | null, bounds: SceneBounds | null, y: number): void {
  if (bounds !== null && layer !== null) layer.style.opacity = String(layerOpacityAt(y, bounds, window.innerHeight));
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
  readonly scrollY: React.RefObject<number>;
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
  const scratchRef = useRef<FrameScratch>(createFrameScratch());
  const tapeRef = useRef<LineHandle>(null);
  const stitchRef = useRef<LineHandle>(null);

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

    const frameDelta = Math.min(delta, MAX_FRAME_DELTA_S);
    cloth.time.value += frameDelta;
    setTopFade(cloth, state.gl.domElement.height, state.viewport.dpr);
    const { from, to, t } = journeyAt(scrollY.current, currentBounds);
    const start = atSection(SCENE_KEYFRAMES, from);
    const end = atSection(SCENE_KEYFRAMES, to);
    const scratch = scratchRef.current;

    applyProcessState(scratch, cloth, { tape: tapeRef.current, stitch: stitchRef.current }, frameDelta);

    scratch.easedPointer.lerp(pointer.current, POINTER_EASING);
    lerpVec3(scratch.position, start.cameraPosition, end.cameraPosition, t).lerp(PROCESS_VIEW.cameraPosition, scratch.processMix);
    state.camera.position.set(
      scratch.position.x + scratch.easedPointer.x * PARALLAX.x,
      scratch.position.y + scratch.easedPointer.y * PARALLAX.y,
      scratch.position.z + scratch.pullback,
    );
    state.camera.lookAt(lerpVec3(scratch.target, start.cameraTarget, end.cameraTarget, t).lerp(PROCESS_VIEW.cameraTarget, scratch.processMix));

    const mesh = meshRef.current;
    if (mesh !== null) {
      mesh.rotation.setFromVector3(
        lerpVec3(scratch.rotation, start.clothRotation, end.clothRotation, t).lerp(PROCESS_VIEW.clothRotation, scratch.processMix),
      );
    }

    const keyLight = keyLightRef.current;
    if (keyLight !== null) {
      const journeyIntensity = MathUtils.lerp(start.keyLightIntensity, end.keyLightIntensity, t);
      keyLight.intensity = MathUtils.lerp(journeyIntensity, PROCESS_VIEW.keyLightIntensity, scratch.processMix);
    }

    scratch.tone.lerpColors(atSection(palette.cloth, from), atSection(palette.cloth, to), t);

    tintCloth(scratch, { from, to, t }, frameDelta);
    cloth.material.color.copy(scratch.tone);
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
      {/* Vải là vật liệu trong suốt, nên các đường phải vẽ sau nó (renderOrder) mới không bị vải đè lên. Prop thừa của
          <Line> đi xuống vật liệu, nên ẩn/hiện đường đặt trên object trong vòng vẽ, không qua prop `visible`. */}
      <mesh ref={meshRef}>
        <Line
          ref={tapeRef}
          points={TAPE_POINTS}
          color="#d8b25a"
          lineWidth={4}
          dashed
          dashSize={0.0001}
          gapSize={TAPE_LENGTH}
          transparent
          opacity={0}
          depthTest={false}
          renderOrder={2}
        />
        <Line
          ref={stitchRef}
          points={STITCH_POINTS}
          color="#f5efe4"
          lineWidth={2.2}
          dashed
          dashSize={0.06}
          gapSize={0.04}
          transparent
          opacity={0}
          depthTest={false}
          renderOrder={2}
        />
      </mesh>
    </>
  );
}

/**
 * The fixed canvas behind the home page (ADR 0006). It only paints pixels: the layer sits under
 * `main`'s content (`z-index: -1` in the stacking context `globals.css` gives `main`), takes no
 * pointer events and is hidden from assistive technology. Window scroll, read through ScrollTrigger
 * (ADR 0009), drives it; it stops drawing
 * once the ready-to-wear section covers the viewport, and whenever the tab is hidden.
 */
export function HomeSceneCanvas({ onReady, onContextLost }: HomeSceneCanvasProps): React.JSX.Element {
  const scrollY = useRef(window.scrollY);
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

  // ADR 0009: vị trí cuộn đọc qua ScrollTrigger, chung nhịp với Lenis và section đang ghim.
  useEffect(() => {
    const trigger = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        const y = self.scroll();
        scrollY.current = y;
        const currentBounds = bounds.current;
        if (currentBounds === null) return;
        setIsInJourney(shouldDrawAt(y, currentBounds));
        applyLayerOpacity(layerRef.current, currentBounds, y);
      },
    });
    return () => {
      trigger.kill();
    };
  }, [bounds]);

  useLayoutEffect(() => {
    applyLayerOpacity(layerRef.current, bounds.current, window.scrollY);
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
