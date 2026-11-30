import spec from "@/data/villa.json";

export type Vec3 = [number, number, number];
export type Rect = [number, number, number, number];
export type LevelId = "L0" | "L1";
export type RoomId = "entry" | "study" | "living" | "kitchen" | "guest" | "courtyard" | "terrace" | "suite";
export type ViewId = RoomId | "exterior";

export interface Room {
  id: RoomId;
  level: LevelId;
  kind: "interior" | "exterior";
  rect: Rect;
  floor: string;
}

export interface Opening {
  at: number;
  w: number;
  sill: number;
  head: number;
  type: "glass" | "door" | "void";
  mullions?: number;
}

export interface Wall {
  level: LevelId;
  a: [number, number];
  b: [number, number];
  t: number;
  mat: string;
  openings: Opening[];
}

export interface Furniture {
  id: string;
  room: string;
  level: LevelId;
  rect: Rect;
  h: number;
  mat: string;
}

export interface Tree {
  x: number;
  y: number;
  r: number;
  h: number;
  kind: "olive" | "cypress";
}

export const villa = spec as unknown as {
  levels: Record<LevelId, { floor: number; height: number; roof: number }>;
  plinth: { x0: number; y0: number; x1: number; y1: number; depth: number };
  rooms: Room[];
  pool: { rect: Rect; depth: number };
  rill: { rect: Rect };
  beds: { rect: Rect }[];
  walls: Wall[];
  roofs: { level: LevelId; rect: Rect }[];
  stair: { rect: Rect; dir: "north" | "south"; rise: number; steps: number };
  pergola: { rect: Rect };
  louvres: { level: LevelId; a: [number, number]; b: [number, number] }[];
  furniture: Furniture[];
  trees: Tree[];
  path: { rect: Rect }[];
  views: Record<ViewId, { pos: Vec3; target: Vec3 }>;
};

/** Display order used by every room list, hotspot numbering and keyboard shortcut. */
export const ROOM_ORDER: RoomId[] = ["entry", "courtyard", "living", "kitchen", "study", "guest", "suite", "terrace"];

export const roomById = (id: RoomId): Room => villa.rooms.find((r) => r.id === id)!;

export const rectArea = ([x0, y0, x1, y1]: Rect) => Math.abs((x1 - x0) * (y1 - y0));

export const roomArea = (id: RoomId) => rectArea(roomById(id).rect);

/** Indicative enclosed area (sum of interior room rectangles, schematic). */
export const interiorArea = () =>
  villa.rooms.filter((r) => r.kind === "interior").reduce((s, r) => s + rectArea(r.rect), 0);

export const poolSize = () => {
  const [x0, y0, x1, y1] = villa.pool.rect;
  return { length: x1 - x0, width: y1 - y0 };
};

/** Hotspot anchor in three.js space (plan x -> X, plan y -> Z). */
export const hotspotPosition = (room: Room): Vec3 => {
  const [x0, y0, x1, y1] = room.rect;
  const lvl = villa.levels[room.level];
  const y = room.kind === "exterior" ? 1.4 : lvl.floor + 1.5;
  return [(x0 + x1) / 2, y, (y0 + y1) / 2];
};

/** Which model groups are cut away (hidden) when a view is active. */
export const cutawayFor = (view: ViewId): string[] => {
  if (view === "exterior" || view === "courtyard" || view === "terrace") return [];
  if (view === "suite") return ["roofL1"];
  return ["roofL0", "L1", "roofL1"];
};

export const levelOf = (view: ViewId): LevelId => (view === "suite" ? "L1" : "L0");
