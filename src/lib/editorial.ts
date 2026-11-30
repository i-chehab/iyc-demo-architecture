/**
 * AI-generated editorial concept images (owner-supplied, ChatGPT image generation, 2026-11-30).
 *
 * These are NOT renders of the project models and are deliberately kept apart from them:
 * a separate id space (`*_inspiration`), a separate folder (`public/editorial/`), a separate encoder
 * (`scripts/encode-editorial.py`) and a separate component (`EditorialPicture`). Model-exact renders
 * (`ImageId` in ./images.ts) keep serving the galleries, the explorer stills, the plan and OG images.
 * Every placement must show the AI-concept label (`site[locale].common.aiLabel`). See ASSET_LICENSES.md.
 */
export type EditorialId = "hero_day_inspiration" | "living_inspiration" | "sahel_hero_inspiration" | "bustan_hero_inspiration";

export interface EditorialAsset {
  /** derivative widths actually on disk, ascending; the largest is min(1600, native width) */
  widths: readonly number[];
  /** intrinsic size of the largest derivative (same aspect ratio as the native source) */
  w: number;
  h: number;
  /** object-position used where a placement crops the frame (documented focal point) */
  focus: string;
}

export const EDITORIAL: Record<EditorialId, EditorialAsset> = {
  // 1586×992 native: villa, louvred upper volume and pool sit between ~20% and ~75% of the height
  hero_day_inspiration: { widths: [800, 1586], w: 1586, h: 992, focus: "38% 40%" },
  // 1672×941 native (16:9): sofa, table and the open glazing are centre-left
  living_inspiration: { widths: [800, 1600], w: 1600, h: 900, focus: "45% 55%" },
  // 1586×992 native: house and pool are left of centre, sea on the right
  sahel_hero_inspiration: { widths: [800, 1586], w: 1586, h: 992, focus: "40% 45%" },
  // 1586×992 native: five vaults centred, basin below
  bustan_hero_inspiration: { widths: [800, 1586], w: 1586, h: 992, focus: "50% 50%" },
};

export type EditorialFormat = "avif" | "webp";

export const editorialSrc = (id: EditorialId, w: number, fmt: EditorialFormat = "webp") => `/editorial/${id}-${w}.${fmt}`;

export const editorialSrcSet = (id: EditorialId, fmt: EditorialFormat = "webp") =>
  EDITORIAL[id].widths.map((w) => `${editorialSrc(id, w, fmt)} ${w}w`).join(", ");

export const isEditorialId = (id: string): id is EditorialId => id in EDITORIAL;
