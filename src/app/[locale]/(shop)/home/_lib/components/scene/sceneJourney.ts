/**
 * The scroll journey of the home scene (ADR 0006): one keyframe per scene section (1–4), eased
 * between section tops by native scroll position. Pure, so the stop and fade rules are testable
 * without WebGL.
 */

/** The sections the scene paints behind, in page order; each has one keyframe. */
export const SCENE_SECTION_IDS = ['opening', 'fabrics', 'styles', 'tailoring-process'] as const;

/** The first section with an opaque background after the scene sections: the scene stops there. */
export const SCENE_STOP_SECTION_ID = 'ready-to-wear';

export type Vec3 = readonly [number, number, number];

/** A design-token custom property name, read by the scene in the current theme. */
export type ColorToken = `--${string}`;

export interface SceneKeyframe {
  readonly cameraPosition: Vec3;
  readonly cameraTarget: Vec3;
  readonly clothRotation: Vec3;
  readonly keyLightIntensity: number;
  /** Cloth tone of the section (`preset.css`, per theme). */
  readonly clothToken: ColorToken;
  /** Page colour behind the cloth, matching the section's DOM background. */
  readonly backgroundToken: ColorToken;
}

export type PerSection<T> = readonly [T, T, T, T];

export const SCENE_KEYFRAMES: PerSection<SceneKeyframe> = [
  // 1. Mở màn: vải nằm bên phải, phía sau ảnh mở màn (ảnh luôn hiện).
  {
    cameraPosition: [-2.6, 0.4, 5.2],
    cameraTarget: [-3.4, 0, 0],
    clothRotation: [-0.55, 0.25, 0],
    keyLightIntensity: 2.2,
    clothToken: '--scene-cloth-opening',
    backgroundToken: '--color-background',
  },
  // 2. Vải & màu: lại gần, thấy rõ sheen.
  {
    cameraPosition: [-0.2, -0.1, 3.2],
    cameraTarget: [-0.4, 0, 0],
    clothRotation: [-0.4, 0, 0.15],
    keyLightIntensity: 2.6,
    clothToken: '--scene-cloth-fabrics',
    backgroundToken: '--color-background',
  },
  // 3. Phong cách: lùi ra, nghiêng sang trái để chừa chỗ cho chữ.
  {
    cameraPosition: [0.9, -0.6, 4.6],
    cameraTarget: [0.7, 0, 0],
    clothRotation: [-0.2, -0.25, 0.3],
    keyLightIntensity: 2.2,
    clothToken: '--scene-cloth-styles',
    backgroundToken: '--color-background',
  },
  // 4. Quy trình may đo: nền tối, vải lùi xa.
  {
    cameraPosition: [1.4, -0.2, 6.2],
    cameraTarget: [1.2, 0, 0],
    clothRotation: [-0.3, -0.45, 0.4],
    keyLightIntensity: 1.4,
    clothToken: '--scene-cloth-tailoring',
    backgroundToken: '--color-surface-inverse',
  },
];

/** The item of a per-section list for a keyframe index, held at the first and last section. */
export function atSection<T>(list: PerSection<T>, index: number): T {
  return list[Math.min(Math.max(index, 0), list.length - 1)] ?? list[0];
}

export interface SceneBounds {
  /** Document scroll offsets of each scene section's top, in `SCENE_SECTION_IDS` order. */
  readonly sectionTops: PerSection<number>;
  /** Document scroll offset of the stop section's top. */
  readonly stopAt: number;
}

export interface JourneyPosition {
  /** Index of the keyframe the camera is leaving. */
  readonly from: number;
  /** Index of the keyframe the camera is heading to (equals `from` past the last section). */
  readonly to: number;
  /** Smoothed progress from `from` to `to`, 0..1. */
  readonly t: number;
}

function smoothstep(t: number): number {
  return t * t * (3 - 2 * t);
}

function clamp01(value: number): number {
  return Math.min(Math.max(value, 0), 1);
}

/** Where the camera is between two keyframes for a given scroll offset. */
export function journeyAt(scrollY: number, bounds: SceneBounds): JourneyPosition {
  const tops = bounds.sectionTops;
  const last = tops.length - 1;

  for (let index = 0; index < last; index += 1) {
    const start = tops[index] ?? 0;
    const end = tops[index + 1] ?? start;
    if (scrollY < end) {
      const span = end - start;
      return { from: index, to: index + 1, t: span <= 0 ? 1 : smoothstep(clamp01((scrollY - start) / span)) };
    }
  }

  return { from: last, to: last, t: 0 };
}

/** The scene draws until the stop section reaches the top of the viewport and covers it. */
export function shouldDrawAt(scrollY: number, bounds: SceneBounds): boolean {
  return scrollY < bounds.stopAt;
}

/** The scene layer fades out while the stop section scrolls up through the viewport. */
export function layerOpacityAt(scrollY: number, bounds: SceneBounds, viewportHeight: number): number {
  const fadeStart = bounds.stopAt - viewportHeight;
  if (viewportHeight <= 0) return shouldDrawAt(scrollY, bounds) ? 1 : 0;
  return 1 - clamp01((scrollY - fadeStart) / viewportHeight);
}
