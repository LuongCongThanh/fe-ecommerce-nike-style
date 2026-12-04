'use client';

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import type { MotionValue } from 'framer-motion';
import { useMotionValueEvent, useScroll } from 'framer-motion';
import type { Mesh } from 'three';
import { Color, DoubleSide, MathUtils, MeshPhysicalMaterial, NeutralToneMapping, PlaneGeometry } from 'three';

/**
 * SPIKE (ticket 68) — never merged. A fixed canvas behind the atelier page; native scroll
 * (Framer Motion `useScroll`) moves the camera and the tone over sections 1–3, and the render loop
 * stops once section 4 covers the viewport.
 */

interface HomeScrollCanvasProps {
  readonly onReady: () => void;
  readonly onContextLost: () => void;
}

interface SectionBounds {
  /** Scroll offset where the scene's journey starts and ends (top of section 1 → bottom of section 3). */
  readonly journeyStart: number;
  readonly journeyEnd: number;
  /** Scroll offset past which section 4 covers the whole viewport: stop drawing. */
  readonly stopAt: number;
}

const PALETTES = [
  { cloth: '#d9cbb3', sheen: '#fff3dc', background: '#f6f2ea' },
  { cloth: '#9aa6b8', sheen: '#e6eeff', background: '#eef1f5' },
  { cloth: '#c9a99a', sheen: '#ffe6da', background: '#f7efeb' },
] as const;

function at(list: readonly Color[], index: number): Color {
  const color = list[index] ?? list[0];
  if (color === undefined) throw new Error('Empty palette');
  return color;
}

function measureBounds(): SectionBounds | null {
  const opening = document.getElementById('opening');
  const styles = document.getElementById('styles');
  const process = document.getElementById('tailoring-process');
  if (opening === null || styles === null || process === null) return null;
  const top = (element: HTMLElement): number => element.getBoundingClientRect().top + window.scrollY;
  return {
    journeyStart: top(opening),
    journeyEnd: Math.max(top(styles) + styles.offsetHeight - window.innerHeight, top(opening) + 1),
    stopAt: top(process),
  };
}

function useSectionBounds(): React.RefObject<SectionBounds | null> {
  const bounds = useRef<SectionBounds | null>(null);
  useLayoutEffect(() => {
    const update = (): void => {
      bounds.current = measureBounds();
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(document.body);
    window.addEventListener('resize', update);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', update);
    };
  }, []);
  return bounds;
}

function createClothMaterial(): { material: MeshPhysicalMaterial; time: { value: number } } {
  const time = { value: 0 };
  const material = new MeshPhysicalMaterial({
    color: PALETTES[0].cloth,
    roughness: 0.78,
    sheen: 1,
    sheenRoughness: 0.45,
    sheenColor: new Color(PALETTES[0].sheen),
    side: DoubleSide,
  });
  // Vải gợn bằng displacement trong vertex shader; normal tính lại bằng sai phân để sheen bắt sáng đúng.
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = time;
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
uniform float uTime;
float clothWave(vec2 p) {
  return sin(p.x * 1.7 + uTime * 0.6) * 0.18 + sin(p.y * 2.3 + p.x * 0.8 + uTime * 0.45) * 0.12 + sin((p.x + p.y) * 4.1 + uTime * 0.9) * 0.035;
}`,
      )
      .replace(
        '#include <beginnormal_vertex>',
        `float eps = 0.01;
float h0 = clothWave(position.xy);
vec3 objectNormal = normalize(vec3(-(clothWave(position.xy + vec2(eps, 0.0)) - h0) / eps, -(clothWave(position.xy + vec2(0.0, eps)) - h0) / eps, 1.0));`,
      )
      .replace('#include <begin_vertex>', 'vec3 transformed = vec3(position.xy, position.z + clothWave(position.xy));');
  };
  return { material, time };
}

interface ClothSceneProps {
  readonly scrollY: MotionValue<number>;
  readonly bounds: React.RefObject<SectionBounds | null>;
  readonly onFirstFrame: () => void;
}

function ClothScene({ scrollY, bounds, onFirstFrame }: ClothSceneProps): React.JSX.Element {
  const { gl, scene, camera, pointer } = useThree();
  const meshRef = useRef<Mesh>(null);
  const hasPainted = useRef(false);
  const cloth = useMemo(createClothMaterial, []);
  const geometry = useMemo(() => new PlaneGeometry(7, 5, 160, 120), []);
  const colors = useMemo(
    () => ({
      cloth: PALETTES.map((p) => new Color(p.cloth)),
      sheen: PALETTES.map((p) => new Color(p.sheen)),
      background: PALETTES.map((p) => new Color(p.background)),
      scratch: new Color(),
    }),
    [],
  );

  useEffect(() => {
    gl.toneMapping = NeutralToneMapping;
    scene.background = new Color(PALETTES[0].background);
    (window as Window & { __homeSceneRenderer?: typeof gl }).__homeSceneRenderer = gl;
    return () => {
      cloth.material.dispose();
      geometry.dispose();
    };
  }, [gl, scene, cloth, geometry]);

  useFrame((_state, delta) => {
    const b = bounds.current;
    const progress = b === null ? 0 : MathUtils.clamp((scrollY.get() - b.journeyStart) / (b.journeyEnd - b.journeyStart), 0, 1);
    cloth.time.value += Math.min(delta, 0.05);

    // Camera: phần 1 nhìn chéo từ bên phải, phần 2 lại gần, phần 3 lùi ra và nghiêng.
    const parallaxX = pointer.x * 0.15;
    const parallaxY = pointer.y * 0.1;
    camera.position.set(
      MathUtils.lerp(-1.6, 0.8, progress) + parallaxX,
      MathUtils.lerp(0.4, -0.6, progress) + parallaxY,
      MathUtils.lerp(5.2, 3.4, Math.sin(progress * Math.PI)) + progress * 1.2,
    );
    camera.lookAt(MathUtils.lerp(-1.8, 0.6, progress), 0, 0);

    const mesh = meshRef.current;
    if (mesh !== null) mesh.rotation.set(-0.55 + progress * 0.35, 0.25 - progress * 0.5, progress * 0.3);

    const segment = Math.min(progress * (PALETTES.length - 1), PALETTES.length - 1.0001);
    const index = Math.floor(segment);
    const t = segment - index;
    cloth.material.color.copy(colors.scratch.lerpColors(at(colors.cloth, index), at(colors.cloth, index + 1), t));
    cloth.material.sheenColor.copy(colors.scratch.lerpColors(at(colors.sheen, index), at(colors.sheen, index + 1), t));
    if (scene.background instanceof Color) scene.background.lerpColors(at(colors.background, index), at(colors.background, index + 1), t);

    if (!hasPainted.current) {
      hasPainted.current = true;
      // Handover sau frame đầu tiên đã vẽ: frame kế tiếp mới ẩn ảnh DOM.
      requestAnimationFrame(onFirstFrame);
    }
  });

  return (
    <>
      <hemisphereLight args={['#ffffff', '#b8b0a4', 0.9]} />
      <directionalLight position={[3, 4, 5]} intensity={2.2} />
      <directionalLight position={[-4, -1, 2]} intensity={0.6} color="#dfe7ff" />
      <mesh ref={meshRef} geometry={geometry} material={cloth.material} />
    </>
  );
}

export function HomeScrollCanvas({ onReady, onContextLost }: HomeScrollCanvasProps): React.JSX.Element {
  const { scrollY } = useScroll();
  const bounds = useSectionBounds();
  const [isDrawing, setIsDrawing] = useState(true);

  useMotionValueEvent(scrollY, 'change', (y) => {
    const b = bounds.current;
    setIsDrawing(b === null || y < b.stopAt);
  });

  return (
    <div aria-hidden="true" className="home-scene-layer" style={{ visibility: isDrawing ? 'visible' : 'hidden' }}>
      <style>{`
        .home-scene-layer { position: fixed; inset: 0; z-index: -1; pointer-events: none; }
        main { position: relative; z-index: 1; }
        html[data-home-scene='on'] #opening, html[data-home-scene='on'] #fabrics, html[data-home-scene='on'] #styles { background: transparent; }
        html[data-home-scene='on'] #fabrics, html[data-home-scene='on'] #styles { background: color-mix(in oklab, var(--color-background) 55%, transparent); }
        html[data-home-scene='on'] [data-home-visual='opening'] { opacity: 0; transition: opacity 600ms ease; }
      `}</style>
      <Canvas
        style={{ pointerEvents: 'none' }}
        frameloop={isDrawing ? 'always' : 'never'}
        dpr={[1, 2]}
        camera={{ fov: 40, position: [-1.6, 0.4, 5.2] }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener('webglcontextlost', onContextLost, { once: true });
        }}
      >
        <ClothScene scrollY={scrollY} bounds={bounds} onFirstFrame={onReady} />
      </Canvas>
    </div>
  );
}
