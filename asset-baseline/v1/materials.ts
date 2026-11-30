import * as THREE from "three";

/**
 * Runtime-generated canvas textures: zero downloads, tiny memory, tiled in metres
 * (the GLB's UVs are world-space box projections, 1 UV unit = 1 m).
 */

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

type Painter = (ctx: CanvasRenderingContext2D, size: number, r: () => number) => void;

function canvasTexture(size: number, base: string, seed: number, paint: Painter, metresPerTile: number, maxAniso: number) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, size, size);
  paint(ctx, size, rng(seed));
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1 / metresPerTile, 1 / metresPerTile);
  tex.anisotropy = maxAniso;
  return tex;
}

function speckle(ctx: CanvasRenderingContext2D, size: number, r: () => number, count: number, alpha: number, light: string, dark: string, maxR = 1.6) {
  for (let i = 0; i < count; i++) {
    ctx.globalAlpha = alpha * r();
    ctx.fillStyle = r() > 0.5 ? light : dark;
    const rad = 0.4 + r() * maxR;
    ctx.beginPath();
    ctx.arc(r() * size, r() * size, rad, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function mottle(ctx: CanvasRenderingContext2D, size: number, r: () => number, count: number, alpha: number, colors: string[]) {
  for (let i = 0; i < count; i++) {
    const x = r() * size;
    const y = r() * size;
    const rad = size * (0.05 + r() * 0.18);
    const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
    const col = colors[Math.floor(r() * colors.length)];
    const [cr, cg, cb] = hexToRgb(col);
    g.addColorStop(0, `rgba(${cr},${cg},${cb},${alpha})`);
    g.addColorStop(1, `rgba(${cr},${cg},${cb},0)`);
    ctx.fillStyle = g;
    // draw wrapped so the tile stays seamless
    for (const dx of [-size, 0, size]) for (const dy of [-size, 0, size]) {
      ctx.save();
      ctx.translate(dx, dy);
      ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
      ctx.restore();
    }
  }
}

const stonePainter =
  (course: number, joint: string): Painter =>
  (ctx, size, r) => {
    mottle(ctx, size, r, 26, 0.16, ["#efe2c9", "#c7b391", "#e3d3b6"]);
    speckle(ctx, size, r, 2600, 0.35, "#f6ecd9", "#a8957a");
    // ashlar coursing: rows of blocks with staggered joints
    const rows = Math.round(size / course);
    ctx.strokeStyle = joint;
    ctx.lineWidth = Math.max(1, size / 340);
    ctx.globalAlpha = 0.55;
    for (let i = 0; i < rows; i++) {
      const y = i * course;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(size, y);
      ctx.stroke();
      let x = r() * course * 2;
      while (x < size) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, y + course);
        ctx.stroke();
        x += course * (1.6 + r() * 1.6);
      }
    }
    ctx.globalAlpha = 1;
  };

const timberPainter =
  (boards: number, dark: string, light: string): Painter =>
  (ctx, size, r) => {
    const bw = size / boards;
    for (let b = 0; b < boards; b++) {
      ctx.globalAlpha = 0.14 + r() * 0.14;
      ctx.fillStyle = r() > 0.5 ? light : dark;
      ctx.fillRect(b * bw, 0, bw, size);
      ctx.globalAlpha = 0.22;
      ctx.strokeStyle = dark;
      ctx.lineWidth = 1;
      for (let g = 0; g < 9; g++) {
        const x0 = b * bw + r() * bw;
        ctx.beginPath();
        ctx.moveTo(x0, 0);
        for (let y = 0; y <= size; y += size / 16) ctx.lineTo(x0 + Math.sin(y * 0.02 + g) * bw * 0.08, y);
        ctx.stroke();
      }
      ctx.globalAlpha = 0.6;
      ctx.fillStyle = "#3b2618";
      ctx.fillRect(b * bw, 0, Math.max(1, size / 512), size);
    }
    ctx.globalAlpha = 1;
  };

export type MatName =
  | "stone"
  | "stone_dark"
  | "paver"
  | "plaster"
  | "roof"
  | "timber"
  | "timber_floor"
  | "bronze"
  | "glass"
  | "water"
  | "linen"
  | "rug"
  | "foliage"
  | "foliage_dark"
  | "trunk"
  | "ground"
  | "gravel"
  | "soil"
  | "lamp";

export function createMaterials(maxAniso: number, texSize: number) {
  const T = (base: string, seed: number, paint: Painter, metres: number) =>
    canvasTexture(texSize, base, seed, paint, metres, maxAniso);

  const stoneTex = T("#d9c8ab", 11, stonePainter(texSize / 5, "#a89474"), 2.5);
  const paverTex = T("#cdbb9c", 12, (ctx, size, r) => {
    mottle(ctx, size, r, 20, 0.14, ["#e2d3b8", "#b9a684"]);
    speckle(ctx, size, r, 2000, 0.3, "#efe3cc", "#9f8c70");
    ctx.strokeStyle = "#a6926f";
    ctx.globalAlpha = 0.6;
    ctx.lineWidth = Math.max(1, size / 300);
    for (let i = 0; i <= 3; i++) {
      ctx.beginPath();
      ctx.moveTo(0, (i * size) / 3);
      ctx.lineTo(size, (i * size) / 3);
      ctx.stroke();
      for (let j = 0; j < 2; j++) {
        const x = ((j + (i % 2) * 0.5) * size) / 2;
        ctx.beginPath();
        ctx.moveTo(x, (i * size) / 3);
        ctx.lineTo(x, ((i + 1) * size) / 3);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  }, 2.4);
  const darkTex = T("#8c7e6c", 13, (ctx, size, r) => {
    mottle(ctx, size, r, 16, 0.12, ["#a09180", "#6f6354"]);
    speckle(ctx, size, r, 1600, 0.25, "#a39787", "#5f5447");
  }, 1.5);
  const plasterTex = T("#ece5d8", 14, (ctx, size, r) => {
    mottle(ctx, size, r, 30, 0.08, ["#f7f1e6", "#ddd3c2"]);
    speckle(ctx, size, r, 900, 0.12, "#fbf7ef", "#d2c7b4", 1);
  }, 3);
  const timberTex = T("#94623f", 15, timberPainter(8, "#5e3b22", "#b07a52"), 1.6);
  const floorTex = T("#b8875c", 16, timberPainter(6, "#7b5634", "#cf9f72"), 1.4);
  const groundTex = T("#a89c70", 17, (ctx, size, r) => {
    mottle(ctx, size, r, 40, 0.22, ["#bfb184", "#8f8a5c", "#b3a06a", "#9a9a66"]);
    speckle(ctx, size, r, 5000, 0.35, "#c9bc90", "#7d7650", 1.2);
  }, 9);
  const gravelTex = T("#cfc3a8", 18, (ctx, size, r) => {
    speckle(ctx, size, r, 7000, 0.5, "#e7dcc4", "#a99c80", 1.3);
  }, 1.5);

  const std = (p: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial(p);

  const m: Record<MatName, THREE.MeshStandardMaterial> = {
    stone: std({ map: stoneTex, roughness: 0.88, bumpMap: stoneTex, bumpScale: 0.6 }),
    stone_dark: std({ map: darkTex, roughness: 0.6 }),
    paver: std({ map: paverTex, roughness: 0.9, bumpMap: paverTex, bumpScale: 0.5 }),
    plaster: std({ map: plasterTex, roughness: 0.92 }),
    roof: std({ color: "#c9c0b1", roughness: 0.95 }),
    timber: std({ map: timberTex, roughness: 0.62 }),
    timber_floor: std({ map: floorTex, roughness: 0.5 }),
    bronze: std({ color: "#4a3a2b", roughness: 0.38, metalness: 0.75 }),
    glass: std({
      color: "#b9cbc8",
      roughness: 0.04,
      metalness: 0.2,
      transparent: true,
      opacity: 0.26,
      depthWrite: false,
      emissive: new THREE.Color("#ffb060"),
      emissiveIntensity: 0,
    }),
    water: std({ color: "#3d7470", roughness: 0.06, metalness: 0.35, emissive: new THREE.Color("#2f8f8a"), emissiveIntensity: 0 }),
    linen: std({ color: "#ddd4c4", roughness: 0.95 }),
    rug: std({ color: "#b5a58c", roughness: 1 }),
    foliage: std({ color: "#7a845e", roughness: 0.92, flatShading: true }),
    foliage_dark: std({ color: "#525e40", roughness: 0.92, flatShading: true }),
    trunk: std({ color: "#5a4a3b", roughness: 0.95 }),
    ground: std({ map: groundTex, roughness: 1 }),
    gravel: std({ map: gravelTex, roughness: 1 }),
    soil: std({ color: "#6d5b47", roughness: 1 }),
    lamp: std({ color: "#f4e6cc", emissive: new THREE.Color("#ffd29a"), emissiveIntensity: 0, roughness: 0.5 }),
  };
  for (const [k, mat] of Object.entries(m)) mat.name = k;
  return m;
}
