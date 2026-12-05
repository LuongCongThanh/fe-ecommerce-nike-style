import { describe, expect, it } from 'vitest';
import { ShaderLib } from 'three';

import type { ClothShaderSource } from '@/app/[locale]/(shop)/home/_lib/components/scene/clothMaterial';
import { CLOTH_SIZE, createClothMaterial, patchClothShader, setTopFade } from '@/app/[locale]/(shop)/home/_lib/components/scene/clothMaterial';

function compiledShader() {
  const cloth = createClothMaterial();
  const physical = ShaderLib.physical;
  const shader: ClothShaderSource = {
    uniforms: { ...physical.uniforms },
    vertexShader: physical.vertexShader,
    fragmentShader: physical.fragmentShader,
  };
  patchClothShader(shader, cloth);
  return { cloth, shader };
}

/** The numbers inside the first `vec2(a, b)` that follows `prefix` in `source`. */
function vec2After(source: string, prefix: string): [number, number] {
  const match = new RegExp(`${prefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*vec2\\(([\\d.]+),\\s*([\\d.]+)\\)`).exec(source);
  if (match === null) throw new Error(`no vec2 after ${prefix}`);
  return [Number(match[1]), Number(match[2])];
}

describe('createClothMaterial', () => {
  it('blends its faded edges with the page while the nearer fold still hides the farther one', () => {
    const { material } = createClothMaterial();

    expect(material.transparent).toBe(true);
    expect(material.depthWrite).toBe(true);
  });

  it('maps the plane to 0..1 using the plane size the scene builds', () => {
    const { shader } = compiledShader();

    const [width, height] = vec2After(shader.vertexShader, 'vClothUv = position.xy /');
    expect([width, height]).toEqual([CLOTH_SIZE.width, CLOTH_SIZE.height]);
  });

  it('fades both axes over the same distance in scene units', () => {
    const { shader } = compiledShader();

    const [shareX, shareY] = vec2After(shader.fragmentShader, 'smoothstep(vec2(0.0),');
    expect(shareX * CLOTH_SIZE.width).toBeCloseTo(shareY * CLOTH_SIZE.height, 3);
    expect(shader.fragmentShader).toContain('diffuseColor.a *= clothEdgeFade(vClothUv) * clothTopFade();');
  });

  it('drives the wave and the top fade from the uniforms it hands back', () => {
    const { shader, cloth } = compiledShader();

    expect(shader.uniforms.uTime).toBe(cloth.time);
    expect(shader.uniforms.uTopFade).toBe(cloth.topFade);
    expect(shader.vertexShader).toContain('position.z + clothWave(position.xy)');
  });
});

describe('setTopFade', () => {
  it('starts the fade at the drawing buffer top and scales its height to device pixels', () => {
    const cloth = createClothMaterial();

    setTopFade(cloth, 836, 1);
    const fadeAtOneX = cloth.topFade.value.y;
    setTopFade(cloth, 1672, 2);

    expect(fadeAtOneX).toBeGreaterThan(0);
    expect(cloth.topFade.value.x).toBe(1672);
    expect(cloth.topFade.value.y).toBe(fadeAtOneX * 2);
  });
});
