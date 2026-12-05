/**
 * Prototype (ticket 73) demo materials. Not shop fabrics: the two textures are the CC0 variants that
 * ship inside Khronos' SheenChair (`KHR_materials_variants`), and the colours are the Màu minh họa of
 * docs/canonical/business/product-3d-viewer.md. Nothing here comes from the CMS or the Backend.
 */
export type SheenChairVariant = 'Mango Velvet' | 'Peacock Velvet';

export interface Viewer3DMaterialChoice {
  readonly id: string;
  readonly label: string;
  /** Which texture set of the model to use. */
  readonly variant: SheenChairVariant;
  /** A flat Màu minh họa replacing the texture's colour, keeping its weave (normal) and sheen; `null` keeps the texture. */
  readonly tint: string | null;
}

export const VIEWER3D_MATERIALS: readonly Viewer3DMaterialChoice[] = [
  { id: 'texture-a', label: 'Mẫu A (texture)', variant: 'Mango Velvet', tint: null },
  { id: 'texture-b', label: 'Mẫu B (texture)', variant: 'Peacock Velvet', tint: null },
  { id: 'navy', label: 'Navy', variant: 'Mango Velvet', tint: '#243247' },
  { id: 'charcoal', label: 'Xám than', variant: 'Mango Velvet', tint: '#36383C' },
  { id: 'mid-grey', label: 'Xám vừa', variant: 'Mango Velvet', tint: '#777A80' },
  { id: 'beige', label: 'Be', variant: 'Mango Velvet', tint: '#C4AF91' },
  { id: 'brown', label: 'Nâu', variant: 'Mango Velvet', tint: '#665044' },
  { id: 'olive', label: 'Olive', variant: 'Mango Velvet', tint: '#62684D' },
];

export const DEFAULT_VIEWER3D_MATERIAL: Viewer3DMaterialChoice = VIEWER3D_MATERIALS[0] ?? {
  id: 'texture-a',
  label: 'Mẫu A (texture)',
  variant: 'Mango Velvet',
  tint: null,
};

interface VariantsExtension {
  readonly variants: ReadonlyArray<{ readonly name: string }>;
}

interface MeshVariantMapping {
  readonly material: number;
  readonly variants: readonly number[];
}

/**
 * The glTF material index a mesh should wear for `variant`, from the file's `KHR_materials_variants`
 * data; `null` when the mesh has no mapping for it (it keeps the material it loaded with).
 */
export function materialIndexForVariant(
  fileExtension: VariantsExtension | undefined,
  meshMappings: readonly MeshVariantMapping[] | undefined,
  variant: SheenChairVariant,
): number | null {
  if (fileExtension === undefined || meshMappings === undefined) return null;

  const variantIndex = fileExtension.variants.findIndex((entry) => entry.name === variant);
  if (variantIndex === -1) return null;

  return meshMappings.find((mapping) => mapping.variants.includes(variantIndex))?.material ?? null;
}
