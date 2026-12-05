import type { IUniform } from 'three';
import { DoubleSide, MeshPhysicalMaterial } from 'three';

export interface ClothMaterial {
  readonly material: MeshPhysicalMaterial;
  /** Seconds of cloth motion; the scene advances it each frame. */
  readonly time: { value: number };
}

/** Size of the cloth plane in scene units; the material fades its edges relative to it. */
export const CLOTH_SIZE = { width: 7, height: 5 } as const;

/** Share of the plane, from each edge, over which the cloth fades into the page background. */
const EDGE_FADE = 0.22;

const CLOTH_WAVE_GLSL = `
uniform float uTime;
varying vec2 vClothUv;
float clothWave(vec2 p) {
  return sin(p.x * 1.7 + uTime * 0.6) * 0.18
    + sin(p.y * 2.3 + p.x * 0.8 + uTime * 0.45) * 0.12
    + sin((p.x + p.y) * 4.1 + uTime * 0.9) * 0.035;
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

const EDGE_FADE_GLSL = `vec2(${EDGE_FADE.toFixed(2)})`;

const CLOTH_FRAGMENT_COMMON_GLSL = `
varying vec2 vClothUv;
float clothEdgeFade(vec2 uv) {
  vec2 inner = smoothstep(vec2(0.0), ${EDGE_FADE_GLSL}, uv) * smoothstep(vec2(0.0), ${EDGE_FADE_GLSL}, 1.0 - uv);
  return inner.x * inner.y;
}`;

/**
 * Abstract brand cloth (ADR 0006: no fabric names until the shop has calibrated photos): a physical
 * material with sheen, waved in the vertex shader so no geometry is rebuilt on the CPU per frame.
 * Its edges fade into the page background, so no hard border or corner of the plane shows behind the
 * page content.
 */
export function createClothMaterial(): ClothMaterial {
  const time = { value: 0 };
  const material = new MeshPhysicalMaterial({
    roughness: 0.78,
    sheen: 1,
    sheenRoughness: 0.45,
    side: DoubleSide,
    transparent: true,
    depthWrite: false,
  });

  material.onBeforeCompile = (shader) => {
    patchClothShader(shader, time);
  };

  return { material, time };
}

/** The parts of a three.js program the cloth patch reads and rewrites. */
export interface ClothShaderSource {
  uniforms: Record<string, IUniform>;
  vertexShader: string;
  fragmentShader: string;
}

/** Rewrites the physical material's shaders in place: wave, wave normals and the edge fade. */
export function patchClothShader(shader: ClothShaderSource, time: { value: number }): void {
  shader.uniforms.uTime = time;
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', `#include <common>\n${CLOTH_WAVE_GLSL}`)
    // Normal tính lại bằng sai phân để sheen bắt sáng theo nếp gợn, không theo mặt phẳng gốc.
    .replace('#include <beginnormal_vertex>', CLOTH_NORMAL_GLSL)
    .replace('#include <begin_vertex>', CLOTH_BEGIN_VERTEX_GLSL);
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', `#include <common>\n${CLOTH_FRAGMENT_COMMON_GLSL}`)
    // Mép vải mờ dần vào nền trang, để mép và góc của mặt phẳng không lộ thành vệt cứng.
    .replace('#include <alphamap_fragment>', '#include <alphamap_fragment>\ndiffuseColor.a *= clothEdgeFade(vClothUv);');
}
