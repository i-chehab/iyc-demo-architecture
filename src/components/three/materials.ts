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

/** Coursed limestone: every block gets its own tone, then mottling, fossil pits and fine joints. */
const stonePainter =
  (course: number, joint: string, tones: string[]): Painter =>
  (ctx, size, r) => {
    const rows = Math.round(size / course);
    for (let i = 0; i < rows; i++) {
      const y = i * course;
      let x = -r() * course * 2;
      while (x < size) {
        const w = course * (2 + r() * 1.8);
        ctx.fillStyle = tones[Math.floor(r() * tones.length)];
        ctx.globalAlpha = 0.55 + r() * 0.35;
        ctx.fillRect(x, y, w, course);
        // wrap the last block so the tile stays seamless horizontally
        if (x + w > size) ctx.fillRect(x - size, y, w, course);
        x += w;
      }
    }
    ctx.globalAlpha = 1;
    mottle(ctx, size, r, 22, 0.12, ["#f1e6d0", "#c4b090", "#e2d2b4"]);
    speckle(ctx, size, r, 2400, 0.28, "#f6ecd9", "#a8957a");
    speckle(ctx, size, r, 260, 0.35, "#efe5d2", "#9c8a70", 0.7);
    ctx.strokeStyle = joint;
    ctx.lineWidth = Math.max(1, size / 420);
    ctx.globalAlpha = 0.5;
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
        x += course * (2 + r() * 1.8);
      }
    }
    ctx.globalAlpha = 1;
  };

/** Oak boards running along v (vertical cladding on walls, planks on floors). */
const timberPainter =
  (boards: number, base: string[], dark: string): Painter =>
  (ctx, size, r) => {
    const bw = size / boards;
    for (let b = 0; b < boards; b++) {
      ctx.globalAlpha = 0.55;
      ctx.fillStyle = base[Math.floor(r() * base.length)];
      ctx.fillRect(b * bw, 0, bw, size);
      // grain: wavy fibres along the board
      ctx.strokeStyle = dark;
      ctx.lineWidth = 1;
      for (let g = 0; g < 14; g++) {
        ctx.globalAlpha = 0.06 + r() * 0.12;
        const x0 = b * bw + r() * bw;
        const ph = r() * 6;
        ctx.beginPath();
        ctx.moveTo(x0, 0);
        for (let y = 0; y <= size; y += size / 32) ctx.lineTo(x0 + Math.sin(y * 0.018 + ph) * bw * 0.06, y);
        ctx.stroke();
      }
      // occasional knot
      if (r() > 0.6) {
        ctx.globalAlpha = 0.25;
        ctx.fillStyle = dark;
        ctx.beginPath();
        ctx.ellipse(b * bw + bw * (0.3 + r() * 0.4), r() * size, bw * 0.08, bw * 0.16, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      // board joint
      ctx.globalAlpha = 0.7;
      ctx.fillStyle = "#2f271f";
      ctx.fillRect(b * bw, 0, Math.max(1, size / 400), size);
    }
    // planks also have staggered end joints
    ctx.globalAlpha = 0.45;
    for (let b = 0; b < boards; b++) {
      const y = r() * size;
      ctx.fillRect(b * bw, y, bw, Math.max(1, size / 500));
    }
    ctx.globalAlpha = 1;
  };

/** Tileable ripple normal map for the pool (sum of sines on the torus, then finite differences). */
function rippleNormal(size: number, maxAniso: number) {
  const h = new Float32Array(size * size);
  const waves = [
    [3, 1, 0.5, 0.0],
    [1, 4, 0.35, 1.3],
    [5, -2, 0.22, 2.1],
    [-2, 7, 0.14, 0.7],
    [9, 3, 0.08, 4.0],
  ];
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      let v = 0;
      for (const [kx, ky, a, p] of waves) v += a * Math.sin(((kx * x + ky * y) / size) * Math.PI * 2 + p);
      h[y * size + x] = v;
    }
  const data = new Uint8ClampedArray(size * size * 4);
  const s = 2.2;
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const dx = h[y * size + ((x + 1) % size)] - h[y * size + ((x - 1 + size) % size)];
      const dy = h[((y + 1) % size) * size + x] - h[((y - 1 + size) % size) * size + x];
      const n = new THREE.Vector3(-dx * s, -dy * s, 1).normalize();
      const i = (y * size + x) * 4;
      data[i] = (n.x * 0.5 + 0.5) * 255;
      data[i + 1] = (n.y * 0.5 + 0.5) * 255;
      data[i + 2] = (n.z * 0.5 + 0.5) * 255;
      data[i + 3] = 255;
    }
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1 / 1.6, 1 / 1.6);
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
  return tex;
}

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
  | "foliage_light"
  | "foliage_dark"
  | "trunk"
  | "ground"
  | "gravel"
  | "soil"
  | "lamp"
  | "fabric_dark"
  | "ceramic";

/** Interior-only surfaces that pick up a warm glow at night (reads as lamp-lit rooms through glass). */
export const NIGHT_GLOW: MatName[] = ["timber_floor", "plaster", "linen", "rug"];

const lowRes = (n: number) => Math.min(256, n);

export function createMaterials(maxAniso: number, texSize: number) {
  const T = (base: string, seed: number, paint: Painter, metres: number) =>
    canvasTexture(texSize, base, seed, paint, metres, maxAniso);

  const stoneTex = T("#d6c5a7", 11, stonePainter(texSize / 8, "#ab9878", ["#dccbad", "#d1bf9f", "#e2d3b8", "#cbb795", "#d8c4a2"]), 2.5);
  // terrace slabs 1.2 x 0.6 m in stretcher bond, each with its own tone, joints darker
  const paverTex = T("#cdbb9c", 12, (ctx, size, r) => {
    const rows = 4;
    const rh = size / rows;
    const sw = size / 2;
    const tones = ["#d3c2a4", "#c8b697", "#d8c8ab", "#c3b090"];
    for (let i = 0; i < rows; i++)
      for (let j = -1; j < 2; j++) {
        ctx.globalAlpha = 0.7;
        ctx.fillStyle = tones[Math.floor(r() * tones.length)];
        ctx.fillRect(j * sw + (i % 2) * sw * 0.5, i * rh, sw, rh);
      }
    ctx.globalAlpha = 1;
    mottle(ctx, size, r, 18, 0.12, ["#e2d3b8", "#b9a684"]);
    speckle(ctx, size, r, 2200, 0.3, "#efe3cc", "#9f8c70");
    ctx.fillStyle = "#9a8869";
    ctx.globalAlpha = 0.75;
    const jw = Math.max(1.5, size / 260);
    for (let i = 0; i < rows; i++) {
      ctx.fillRect(0, i * rh, size, jw);
      for (let j = 0; j <= 2; j++) ctx.fillRect(j * sw + (i % 2) * sw * 0.5, i * rh, jw, rh);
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
  const timberTex = T("#857055", 15, timberPainter(16, ["#8a7559", "#7c684e", "#958065", "#806b51"], "#4a3c2d"), 2.4);
  const floorTex = T("#b29a7b", 16, timberPainter(10, ["#b49b7c", "#a99071", "#bea688", "#ad9374"], "#7a6650"), 1.9);
  const roofTex = T("#c7bead", 19, (ctx, size, r) => {
    mottle(ctx, size, r, 18, 0.1, ["#d6cebf", "#b4ab9b"]);
    speckle(ctx, size, r, 6000, 0.45, "#e2dccf", "#9f9686", 1.1);
  }, 2);
  const groundTex = T("#a89c70", 17, (ctx, size, r) => {
    mottle(ctx, size, r, 40, 0.22, ["#bfb184", "#8f8a5c", "#b3a06a", "#9a9a66"]);
    speckle(ctx, size, r, 5000, 0.35, "#c9bc90", "#7d7650", 1.2);
  }, 9);
  const gravelTex = T("#c2b496", 18, (ctx, size, r) => {
    mottle(ctx, size, r, 14, 0.1, ["#d3c6aa", "#ae9f81"]);
    speckle(ctx, size, r, 7000, 0.5, "#e1d5bb", "#9c8e72", 1.3);
  }, 1.5);
  const water = rippleNormal(lowRes(texSize), maxAniso);

  const std = (p: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial(p);

  const warm = new THREE.Color("#ffb56b");
  const m: Record<MatName, THREE.MeshStandardMaterial> = {
    stone: std({ map: stoneTex, roughness: 0.86, bumpMap: stoneTex, bumpScale: 0.7 }),
    stone_dark: std({ map: darkTex, roughness: 0.55 }),
    paver: std({ map: paverTex, roughness: 0.88, bumpMap: paverTex, bumpScale: 0.6 }),
    plaster: std({ map: plasterTex, roughness: 0.92, emissive: warm, emissiveMap: plasterTex, emissiveIntensity: 0 }),
    roof: std({ map: roofTex, roughness: 0.95, bumpMap: roofTex, bumpScale: 0.5 }),
    timber: std({ map: timberTex, roughness: 0.66, bumpMap: timberTex, bumpScale: 0.4 }),
    timber_floor: std({ map: floorTex, roughness: 0.48, emissive: warm, emissiveMap: floorTex, emissiveIntensity: 0 }),
    bronze: std({ color: "#3f3226", roughness: 0.34, metalness: 0.8 }),
    glass: std({
      color: "#a9bcbb",
      roughness: 0.02,
      metalness: 0.55,
      envMapIntensity: 1.6,
      transparent: true,
      opacity: 0.3,
      depthWrite: false,
      emissive: new THREE.Color("#ffb060"),
      emissiveIntensity: 0,
    }),
    water: std({
      color: "#2d5452",
      roughness: 0.06,
      metalness: 0.3,
      envMapIntensity: 1.4,
      normalMap: water,
      normalScale: new THREE.Vector2(0.16, 0.16),
      emissive: new THREE.Color("#1f7470"),
      emissiveIntensity: 0,
    }),
    linen: std({ color: "#ddd5c6", roughness: 0.95, emissive: warm, emissiveIntensity: 0 }),
    rug: std({ color: "#b3a48b", roughness: 1, emissive: warm, emissiveIntensity: 0 }),
    foliage: std({ color: "#6c7854", roughness: 0.9 }),
    foliage_light: std({ color: "#929c7a", roughness: 0.9 }),
    foliage_dark: std({ color: "#44513a", roughness: 0.9 }),
    trunk: std({ color: "#5a4c3e", roughness: 0.95 }),
    ground: std({ map: groundTex, roughness: 1 }),
    gravel: std({ map: gravelTex, roughness: 1 }),
    soil: std({ color: "#6d5b47", roughness: 1 }),
    lamp: std({ color: "#f4e6cc", emissive: new THREE.Color("#ffd29a"), emissiveIntensity: 0, roughness: 0.5 }),
    fabric_dark: std({ color: "#5a524a", roughness: 1 }),
    ceramic: std({ color: "#d9cfbf", roughness: 0.42 }),
  };
  for (const [k, mat] of Object.entries(m)) mat.name = k;
  return m;
}
