import type { RenderId } from "@/i18n/content";

/** Every still on the site. All are procedural renders made for this demo (see ASSET_LICENSES.md). */
export type ImageId =
  | RenderId
  | "sahel_hero"
  | "sahel_pool"
  | "sahel_living"
  | "sahel_dusk"
  | "bustan_hero"
  | "bustan_interior"
  | "bustan_detail"
  | "bustan_dusk";

/** Intrinsic size of the 1600 px variant (all renders share the 16:10 frame). */
export const IMG_W = 1600;
export const IMG_H = 1000;

export type ImgFormat = "avif" | "webp";

export const imgSrc = (id: ImageId, w: 800 | 1600 = 1600, fmt: ImgFormat = "webp") => `/renders/${id}-${w}.${fmt}`;

export const imgSrcSet = (id: ImageId, fmt: ImgFormat = "webp") =>
  `${imgSrc(id, 800, fmt)} 800w, ${imgSrc(id, 1600, fmt)} 1600w`;

/** Per-page social image (1200×630 JPEG crop of the page's lead render). */
export const ogImage = (id: ImageId) => (id === "hero_day" ? "/og.jpg" : `/og/${id}.jpg`);
