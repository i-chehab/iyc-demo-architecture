// Encode Blender PNG stills (.renders-raw/) into web-sized WebP, plus per-page social images.
// Uses ImageMagick 7 (`magick`) by default; set MAGICK=convert to use ImageMagick 6.
// AVIF variants are written afterwards by scripts/make-avif.py (Pillow).
import { execFileSync } from "node:child_process";
import { mkdirSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";

const src = process.argv[2] ?? ".renders-raw";
const out = process.env.RENDERS_OUT ?? "public/renders";
const only = process.env.ONLY ? new Set(process.env.ONLY.split(",")) : null;
const IM = process.env.MAGICK ?? "magick";
const im = (args) => execFileSync(IM, args);
const identify = (f) =>
  (IM === "magick" ? execFileSync("magick", ["identify", "-format", "%w %h", f]) : execFileSync("identify", ["-format", "%w %h", f]))
    .toString()
    .trim()
    .split(" ")
    .map(Number);
mkdirSync(out, { recursive: true });
mkdirSync(join(out, "..", "og"), { recursive: true });

// Subtle "lens" finishing, all deterministic: mild tone curve (the raw AgX output is flat),
// a soft highlight bloom and a gentle vignette. Night/dusk shots get a stronger bloom on the glazing.
function post(file, id) {
  const [w, h] = identify(file);
  const night = id.includes("night") || id.includes("dusk");
  const interior = ["living", "suite", "sahel_living", "bustan_interior"].includes(id);
  const bloom = night ? ["60%,100%", "0x14", "0.55"] : ["78%,100%", "0x22", interior ? "0.18" : "0.28"];
  // vignette strength at the corners (centre untouched)
  const k = night ? 0.42 : interior ? 0.16 : 0.26;
  const tmp = join(tmpdir(), `post-${id}.png`);
  im([
    file,
    "-sigmoidal-contrast", night ? "2.2,40%" : "2.6,48%",
    "-modulate", night ? "100,104" : "100,106",
    "(", "+clone", "-level", bloom[0], "-blur", bloom[1], "-evaluate", "multiply", bloom[2], ")",
    "-compose", "screen", "-composite",
    "(", "-size", `${w}x${h}`, "xc:white", "-fx", `1-${k}*pow(hypot((i/w-0.5)*2,(j/h-0.5)*2)/1.4142,2.2)`, ")",
    "-compose", "multiply", "-composite",
    tmp,
  ]);
  return tmp;
}

// lead images that get their own 1200×630 Open Graph crop
const OG = new Set(["hero_day", "terrace", "detail", "courtyard", "sahel_hero", "bustan_hero"]);

for (const f of readdirSync(src).filter((f) => f.endsWith(".png"))) {
  const id = basename(f, ".png");
  if (only && !only.has(id)) continue;
  // AI-generated editorial images are not renders: never grade them or write them into public/renders
  // (they have their own pipeline, scripts/encode-editorial.py -> public/editorial/).
  if (id.endsWith("_inspiration")) {
    console.warn("skipped", f, "(editorial image; use scripts/encode-editorial.py)");
    continue;
  }
  const graded = post(join(src, f), id);
  for (const w of [1600, 800]) {
    const dest = join(out, `${id}-${w}.webp`);
    im([graded, "-resize", `${w}x`, "-quality", w === 1600 ? "82" : "78", "-strip", dest]);
    console.log("wrote", dest);
  }
  if (OG.has(id)) {
    const dest = id === "hero_day" ? join(out, "..", "og.jpg") : join(out, "..", "og", `${id}.jpg`);
    im([graded, "-resize", "1200x", "-gravity", "center", "-crop", "1200x630+0+30", "+repage", "-quality", "84", "-strip", dest]);
    console.log("wrote", dest);
  }
}
