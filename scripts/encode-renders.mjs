// Encode Blender PNG stills (.renders-raw/) into web-sized WebP + the social preview image.
// Requires ImageMagick 7 (`magick`) on PATH.
import { execFileSync } from "node:child_process";
import { mkdirSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";

const src = process.argv[2] ?? ".renders-raw";
const out = process.env.RENDERS_OUT ?? "public/renders";
mkdirSync(out, { recursive: true });

// Subtle "lens" finishing, all deterministic: mild tone curve (the raw AgX output is flat),
// a soft highlight bloom and a gentle vignette. Night shots get a stronger bloom on the glazing.
function post(file, id) {
  const [w, h] = execFileSync("magick", ["identify", "-format", "%w %h", file]).toString().trim().split(" ").map(Number);
  const night = id.includes("night");
  const interior = id === "living" || id === "suite";
  const bloom = night ? ["60%,100%", "0x14", "0.55"] : ["78%,100%", "0x22", interior ? "0.18" : "0.28"];
  // vignette strength at the corners (centre untouched)
  const k = night ? 0.42 : interior ? 0.16 : 0.26;
  const tmp = join(tmpdir(), `post-${id}.png`);
  execFileSync("magick", [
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

for (const f of readdirSync(src).filter((f) => f.endsWith(".png"))) {
  const id = basename(f, ".png");
  const graded = post(join(src, f), id);
  for (const w of [1600, 800]) {
    const dest = join(out, `${id}-${w}.webp`);
    execFileSync("magick", [graded, "-resize", `${w}x`, "-quality", w === 1600 ? "82" : "78", "-strip", dest]);
    console.log("wrote", dest);
  }
  if (id === "hero_day") {
    execFileSync("magick", [graded, "-resize", "1200x", "-gravity", "center", "-crop", "1200x630+0+30", "+repage", "-quality", "84", "-strip", join(out, "..", "og.jpg")]);
    console.log("wrote", join(out, "..", "og.jpg"));
  }
}
