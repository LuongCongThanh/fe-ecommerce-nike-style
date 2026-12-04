import { DoubleSide, MeshPhysicalMaterial } from 'three';

export interface ClothMaterial {
  readonly material: MeshPhysicalMaterial;
  /** Seconds of cloth motion; the scene advances it each frame. */
  readonly time: { value: number };
}

const CLOTH_WAVE_GLSL = `
uniform float uTime;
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

/**
 * Abstract brand cloth (ADR 0006: no fabric names until the shop has calibrated photos): a physical
 * material with sheen, waved in the vertex shader so no geometry is rebuilt on the CPU per frame.
 */
export function createClothMaterial(): ClothMaterial {
  const time = { value: 0 };
  const material = new MeshPhysicalMaterial({ roughness: 0.78, sheen: 1, sheenRoughness: 0.45, side: DoubleSide });

  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = time;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${CLOTH_WAVE_GLSL}`)
      // Normal tính lại bằng sai phân để sheen bắt sáng theo nếp gợn, không theo mặt phẳng gốc.
      .replace('#include <beginnormal_vertex>', CLOTH_NORMAL_GLSL)
      .replace('#include <begin_vertex>', 'vec3 transformed = vec3(position.xy, position.z + clothWave(position.xy));');
  };

  return { material, time };
}
