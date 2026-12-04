/**
 * Deterministic, visually distinct placeholder image per seed — replaces the single shared
 * placeholder photo every homepage product/category/hero used to point at, which made every
 * card on the page look like the same product (design.md; historical card-imagery adjustment).
 * Swap for real photography when available — `placehold.co` is already an allowed
 * `next.config.ts` image remote pattern.
 */
const PLACEHOLDER_PALETTE = ['92400e', '1e3a8a', '166534', '9d174d', '581c87', '134e4a', '7c2d12', '1e293b'] as const;

export function placeholderImage(seed: string, size: string, label: string): string {
  const hash = seed.split('').reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  const bg = PLACEHOLDER_PALETTE[hash % PLACEHOLDER_PALETTE.length] ?? PLACEHOLDER_PALETTE[0];
  // Explicit /png format: placehold.co defaults to image/svg+xml, and next/image's Image
  // Optimization API rejects SVG sources unless `dangerouslyAllowSVG` is set in next.config.ts
  // (not set here) — every homepage image would 400 without this segment.
  return `https://placehold.co/${size}/${bg}/ffffff/png?text=${encodeURIComponent(label)}`;
}
