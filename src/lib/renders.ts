import type { RenderId } from "@/i18n/content";

export const RENDER_SIZE = { w: 1920, h: 1200 };

export const renderSrc = (id: RenderId, w: 800 | 1600 = 1600) => `/renders/${id}-${w}.webp`;

export const renderSrcSet = (id: RenderId) => `${renderSrc(id, 800)} 800w, ${renderSrc(id, 1600)} 1600w`;

export const GALLERY_ORDER: RenderId[] = ["hero_day", "courtyard", "living", "suite", "aerial", "hero_night"];
