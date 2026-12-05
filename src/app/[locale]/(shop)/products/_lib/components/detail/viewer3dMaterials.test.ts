import { describe, expect, it } from 'vitest';

import { materialIndexForVariant, VIEWER3D_MATERIALS } from '@/app/[locale]/(shop)/products/_lib/components/detail/viewer3dMaterials';

// The shape SheenChair.glb ships: variant 0 = Mango Velvet, 1 = Peacock Velvet; the fabric mesh maps them to materials 0 and 4.
const FILE_EXTENSION = { variants: [{ name: 'Mango Velvet' }, { name: 'Peacock Velvet' }] };
const FABRIC_MAPPINGS = [
  { material: 0, variants: [0] },
  { material: 4, variants: [1] },
];

describe('materialIndexForVariant', () => {
  it.each([
    { variant: 'Mango Velvet', expected: 0 },
    { variant: 'Peacock Velvet', expected: 4 },
  ] as const)('maps $variant to material $expected', ({ variant, expected }) => {
    expect(materialIndexForVariant(FILE_EXTENSION, FABRIC_MAPPINGS, variant)).toBe(expected);
  });

  it('keeps the loaded material for a mesh without variant data', () => {
    expect(materialIndexForVariant(FILE_EXTENSION, undefined, 'Peacock Velvet')).toBeNull();
  });

  it('keeps the loaded material when the file has no variants extension', () => {
    expect(materialIndexForVariant(undefined, FABRIC_MAPPINGS, 'Peacock Velvet')).toBeNull();
  });

  it('keeps the loaded material when the file does not name the variant', () => {
    expect(materialIndexForVariant({ variants: [{ name: 'Mango Velvet' }] }, FABRIC_MAPPINGS, 'Peacock Velvet')).toBeNull();
  });
});

describe('VIEWER3D_MATERIALS', () => {
  it('offers both textures and the six Màu minh họa with unique ids', () => {
    const ids = VIEWER3D_MATERIALS.map((choice) => choice.id);

    expect(new Set(ids).size).toBe(ids.length);
    expect(VIEWER3D_MATERIALS.filter((choice) => choice.tint === null).map((choice) => choice.variant)).toEqual(['Mango Velvet', 'Peacock Velvet']);
    expect(VIEWER3D_MATERIALS.filter((choice) => choice.tint !== null)).toHaveLength(6);
  });
});
