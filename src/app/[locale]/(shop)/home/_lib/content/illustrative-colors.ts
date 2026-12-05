/**
 * Màu minh họa (docs/canonical/business/product-3d-viewer.md): illustrative colours, not fabric codes
 * or design tokens. Black is the default look.
 */
export const ILLUSTRATIVE_COLORS = [
  { id: 'black', hex: '#1E1E21' },
  { id: 'navy', hex: '#243247' },
  { id: 'charcoal', hex: '#36383C' },
  { id: 'grey', hex: '#777A80' },
  { id: 'beige', hex: '#C4AF91' },
  { id: 'brown', hex: '#665044' },
  { id: 'olive', hex: '#62684D' },
] as const;

export type IllustrativeColorId = (typeof ILLUSTRATIVE_COLORS)[number]['id'];
