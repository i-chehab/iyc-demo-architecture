import type { ImageId } from "@/lib/images";

export type ProjectSlug = "villa-rawda" | "dar-sahel" | "bustan-pavilion";
export type Typology = "house" | "pavilion";
/** "model": an explorable 3D concept model with plan; "study": a massing and image study only. */
export type Status = "model" | "study";

export interface ProjectMeta {
  slug: ProjectSlug;
  type: Typology;
  status: Status;
  lead: ImageId;
  /** gallery order (the lead is always first) */
  images: ImageId[];
  related: ProjectSlug[];
}

export const PROJECTS: ProjectMeta[] = [
  {
    slug: "villa-rawda",
    type: "house",
    status: "model",
    lead: "hero_day",
    images: ["hero_day", "terrace", "courtyard", "living", "suite", "detail", "aerial", "hero_night"],
    related: ["dar-sahel", "bustan-pavilion"],
  },
  {
    slug: "dar-sahel",
    type: "house",
    status: "study",
    lead: "sahel_hero",
    images: ["sahel_hero", "sahel_pool", "sahel_living", "sahel_dusk"],
    related: ["villa-rawda", "bustan-pavilion"],
  },
  {
    slug: "bustan-pavilion",
    type: "pavilion",
    status: "study",
    lead: "bustan_hero",
    images: ["bustan_hero", "bustan_interior", "bustan_detail", "bustan_dusk"],
    related: ["villa-rawda", "dar-sahel"],
  },
];

export const projectBySlug = (s: string) => PROJECTS.find((p) => p.slug === s);

export const ARTICLE_SLUGS = ["courtyard-climate", "five-materials"] as const;
export type ArticleSlug = (typeof ARTICLE_SLUGS)[number];
