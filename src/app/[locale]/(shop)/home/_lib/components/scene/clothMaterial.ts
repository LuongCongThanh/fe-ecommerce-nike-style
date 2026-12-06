import type { IUniform } from 'three';
import { DoubleSide, MeshPhysicalMaterial, Vector2 } from 'three';

export interface ClothMaterial {
  readonly material: MeshPhysicalMaterial;
  /** Seconds of cloth motion; the scene advances it each frame. */
  readonly time: { value: number };
  /**
   * Where the canvas top is, for the fade under the header: `x` is the drawing buffer height and `y` the fade
   * height, both in device pixels. The scene sets it each frame with `setTopFade`.
   */
  readonly topFade: { value: Vector2 };
  /** Height of the cloth waves, 1 = the brand cloth's full motion, 0 = flat; the tailoring process lowers it. */
  readonly waveScale: { value: number };
}

/** Size of the cloth plane in scene units; the material fades its edges relative to it. */
export const CLOTH_SIZE = { width: 7, height: 5 } as const;

/** Distance in scene units, from each plane edge, over which the cloth fades into the page background. */
const EDGE_FADE_UNITS = 1.1;

/** CSS pixels, from the canvas top (the header's bottom edge), over which the cloth fades in. */
const TOP_FADE_CSS_PX = 48;

const CLOTH_WAVE_GLSL = `
uniform float uTime;
uniform float uWaveScale;
varying vec2 vClothUv;
float clothWave(vec2 p) {
  return (sin(p.x * 1.7 + uTime * 0.6) * 0.18
    + sin(p.y * 2.3 + p.x * 0.8 + uTime * 0.45) * 0.12
    + sin((p.x + p.y) * 4.1 + uTime * 0.9) * 0.035) * uWaveScale;
}`;

const CLOTH_NORMAL_GLSL = `
float clothEps = 0.01;
float clothH0 = clothWave(position.xy);
vec3 objectNormal = normalize(vec3(
  -(clothWave(position.xy + vec2(clothEps, 0.0)) - clothH0) / clothEps,
  -(clothWave(position.xy + vec2(0.0, clothEps)) - clothH0) / clothEps,
  1.0
));`;

const CLOTH_BEGIN_VERTEX_GLSL = `
vClothUv = position.xy / vec2(${CLOTH_SIZE.width.toFixed(1)}, ${CLOTH_SIZE.height.toFixed(1)}) + 0.5;
vec3 transformed = vec3(position.xy, position.z + clothWave(position.xy));`;

/** The edge fade as a share of each axis, so both axes fade over the same distance on the 7×5 plane. */
const EDGE_FADE_UV_GLSL = `vec2(${(EDGE_FADE_UNITS / CLOTH_SIZE.width).toFixed(4)}, ${(EDGE_FADE_UNITS / CLOTH_SIZE.height).toFixed(4)})`;

const CLOTH_FRAGMENT_COMMON_GLSL = `
varying vec2 vClothUv;
uniform vec2 uTopFade;
float clothEdgeFade(vec2 uv) {
  vec2 inner = smoothstep(vec2(0.0), ${EDGE_FADE_UV_GLSL}, uv) * smoothstep(vec2(0.0), ${EDGE_FADE_UV_GLSL}, 1.0 - uv);
  return inner.x * inner.y;
}
float clothTopFade() {
  return clamp((uTopFade.x - gl_FragCoord.y) / uTopFade.y, 0.0, 1.0);
}`;

/**
 * Abstract brand cloth (ADR 0006: no fabric names until the shop has calibrated photos): a physical
 * material with sheen, waved in the vertex shader so no geometry is rebuilt on the CPU per frame.
 * Its edges fade into the page background, so no hard border or corner of the plane shows behind the
 * page content, and it fades in below the canvas top, so the cut under the transparent header is not a line.
 * It writes depth, so where the waves fold over each other the nearer fold hides the farther one.
 */
export function createClothMaterial(): ClothMaterial {
  const time = { value: 0 };
  const topFade = { value: new Vector2(0, 1) };
  const waveScale = { value: 1 };
  const material = new MeshPhysicalMaterial({
    roughness: 0.78,
    sheen: 1,
    sheenRoughness: 0.45,
    side: DoubleSide,
    transparent: true,
  });

  material.onBeforeCompile = (shader) => {
    patchClothShader(shader, { time, topFade, waveScale });
  };

  return { material, time, topFade, waveScale };
}

/** Points the top fade at the canvas's current drawing buffer. */
export function setTopFade(cloth: ClothMaterial, drawingBufferHeight: number, devicePixelRatio: number): void {
  cloth.topFade.value.set(drawingBufferHeight, Math.max(1, TOP_FADE_CSS_PX * devicePixelRatio));
}

/** The parts of a three.js program the cloth patch reads and rewrites. */
export interface ClothShaderSource {
  uniforms: Record<string, IUniform>;
  vertexShader: string;
  fragmentShader: string;
}

/** Rewrites the physical material's shaders in place: wave, wave normals, the edge fade and the top fade. */
export function patchClothShader(shader: ClothShaderSource, uniforms: Pick<ClothMaterial, 'time' | 'topFade' | 'waveScale'>): void {
  shader.uniforms.uTime = uniforms.time;
  shader.uniforms.uWaveScale = uniforms.waveScale;
  shader.uniforms.uTopFade = uniforms.topFade;
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', `#include <common>\n${CLOTH_WAVE_GLSL}`)
    // Normal tính lại bằng sai phân để sheen bắt sáng theo nếp gợn, không theo mặt phẳng gốc.
    .replace('#include <beginnormal_vertex>', CLOTH_NORMAL_GLSL)
    .replace('#include <begin_vertex>', CLOTH_BEGIN_VERTEX_GLSL);
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', `#include <common>\n${CLOTH_FRAGMENT_COMMON_GLSL}`)
    // Mép vải mờ dần vào nền trang, để mép và góc của mặt phẳng không lộ thành vệt cứng; đỉnh canvas cũng vậy.
    .replace('#include <alphamap_fragment>', '#include <alphamap_fragment>\ndiffuseColor.a *= clothEdgeFade(vClothUv) * clothTopFade();');
}
