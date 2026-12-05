import { describe, expect, it } from 'vitest';
import { ShaderLib } from 'three';

import type { ClothShaderSource } from '@/app/[locale]/(shop)/home/_lib/components/scene/clothMaterial';
import { CLOTH_SIZE, createClothMaterial, patchClothShader } from '@/app/[locale]/(shop)/home/_lib/components/scene/clothMaterial';

function compiledShader() {
  const { material, time } = createClothMaterial();
  const physical = ShaderLib.physical;
  const shader: ClothShaderSource = {
    uniforms: { ...physical.uniforms },
    vertexShader: physical.vertexShader,
    fragmentShader: physical.fragmentShader,
  };
  patchClothShader(shader, time);
  return { material, time, shader };
}

describe('createClothMaterial', () => {
  it('blends with the page instead of hiding what is behind it', () => {
    const { material } = createClothMaterial();

    expect(material.transparent).toBe(true);
    expect(material.depthWrite).toBe(false);
  });

  it('fades the cloth alpha towards the plane edges so no hard border shows', () => {
    const { shader } = compiledShader();

    expect(shader.fragmentShader).toContain('float clothEdgeFade(vec2 uv)');
    expect(shader.fragmentShader).toContain('diffuseColor.a *= clothEdgeFade(vClothUv);');
    expect(shader.vertexShader).toContain(`vClothUv = position.xy / vec2(${CLOTH_SIZE.width.toFixed(1)}, ${CLOTH_SIZE.height.toFixed(1)}) + 0.5;`);
  });

  it('drives the wave from the shared time uniform', () => {
    const { shader, time } = compiledShader();

    expect(shader.uniforms.uTime).toBe(time);
    expect(shader.vertexShader).toContain('position.z + clothWave(position.xy)');
  });
});
