# IYC Creative Demo D03 — Atelier Nawra (architecture studio website)

> **v3: multi-page website** built on the frozen v2 Villa Rawda experience (still intact at
> `/en/projects/villa-rawda/`). See `docs/REPORT.md` for what changed, test results and open gaps.
>
> **IYC concept demo.** "Atelier Nawra", "Villa Rawda", "Dar Sahel" and "Bustan Pavilion" are
> fictional. This is not client work, not a property listing, not a certified floor plan and not a
> buildable engineering design. No image is a photograph: the project images are procedural renders,
> and four editorial images (home hero, Dar Sahel and Bustan Pavilion headers/cards, Interiors service
> image) are owner-supplied AI-generated concept images, labelled as such where they appear
> (see `docs/IMAGE_INTEGRATION_REPORT.md`).

A static, bilingual (English / Arabic RTL) website for a fictional architecture, interiors and
landscape studio: home, projects index with filters, three project pages (one with the explorable
3D villa, room hotspots, cutaway, day/night and a synchronised floor plan), studio, services,
process, journal with two essays, contact with a local brief planner, and an "about this demo"
disclosure page. Inquiry CTAs go to https://iyc.global/. No backend, no database, no forms that
submit, no cookies, no trackers.

## Routes

All pages exist under `/en/` and `/ar/` (static HTML, trailing slash, deep-linkable):

| Path | Page |
|---|---|
| `/` | language gate → `/en/` |
| `/{locale}/` | home: hero, selected works, the 3D model as signature feature, approach, services, materials, journal, inquiry |
| `/{locale}/projects/` | projects index; `?type=house\|pavilion` and `?status=model\|study` filters are kept in the URL |
| `/{locale}/projects/villa-rawda/` | flagship: hero, `#project`, `#explore` (3D), `#plan`, `#materials`, `#gallery`, related works |
| `/{locale}/projects/dar-sahel/`, `/{locale}/projects/bustan-pavilion/` | concept studies: context, design intent, indicative figures, gallery, related |
| `/{locale}/studio/`, `/services/`, `/process/` | studio, services (`#architecture`, `#interiors`, `#landscape`), process + FAQ |
| `/{locale}/journal/`, `/journal/courtyard-climate/`, `/journal/five-materials/` | essays |
| `/{locale}/contact/` | brief planner (runs locally, copy-to-clipboard, nothing sent) + IYC CTA |
| `/{locale}/about-this-demo/` | disclosure: fiction, image provenance, privacy, licences |
| any other path | bilingual `404.html` |

The language switch keeps the current page and `#section`.

## Requirements

- Node 22 (`engines` `>=22 <23`, enforced by `.npmrc` `engine-strict=true`) and pnpm 10.34.9
  (pinned via `packageManager`; `corepack enable` picks it up). Verified with Node 22.22.1.
- For regenerating assets only (not needed to build or deploy; generated assets are in `public/`):
  Blender 5.0 (`blender` on PATH, verified 5.0.1) and ImageMagick 7 (`magick`, verified 7.1.2)
- For browser tests: Google Chrome installed (Playwright uses `channel: "chrome"`), or set
  `PW_CHANNEL=""` after `pnpm exec playwright install chromium`

## Commands

```bash
pnpm install            # install pinned dependencies from pnpm-lock.yaml
pnpm dev                # dev server on http://127.0.0.1:4173
pnpm lint               # ESLint (next core-web-vitals + typescript)
pnpm typecheck          # tsc --noEmit
pnpm build              # static export to ./out
pnpm start              # serve ./out on http://127.0.0.1:4173 (dependency-free Node server)

pnpm test:e2e           # Playwright, headless (software WebGL via SwiftShader: slow but GPU-free)
pnpm exec playwright test tests/site.spec.ts   # website journeys only (routes, nav, filters, planner…)
PW_HEADED=1 pnpm test:e2e   # same suite in a visible Chrome on the real GPU (much faster)
```

Tests build nothing themselves: run `pnpm build` first. They start their own server on port 4174
and write screenshots to `./screenshots/`.

Projects: `desktop` (1440×900), `mobile` (Pixel 7 emulation, touch), `reduced-motion`,
`no-webgl` (Chrome launched with `--disable-webgl --disable-3d-apis`). `tests/core.spec.ts` covers the
3D explorer/plan/gallery (v2, now on the Villa Rawda page); `tests/site.spec.ts` covers every route
in both locales, navigation, language switching, filters, galleries, the brief planner, 320/375/412 px
overflow and writes representative screenshots to `screenshots/v3/`.

## Assets

All 3D and render imagery is generated from code — see `ASSET_LICENSES.md` and `docs/IMAGE_BRIEFS.md`.
The four AI-generated editorial images are the exception: they are owner-supplied PNGs with their own
pipeline, kept apart from the renders (`public/editorial/`, never `public/renders/`):

```bash
# put the four approved PNGs in .editorial-raw/ (git-ignored); the script checks their SHA-256 first
python3 scripts/encode-editorial.py   # → public/editorial/<id>-{800,<min(1600,native)>}.{avif,webp}, no grading
```

`encode-renders.mjs` skips `*_inspiration` files and `make-avif.py` refuses `public/editorial`, so the
render pipeline cannot overwrite or re-grade them. Details: `docs/IMAGE_INTEGRATION_REPORT.md`.

v3 additions (no GPU needed; Cycles on CPU). Without a Blender install, the pip `bpy` wheel works:
`python3 -m venv .bpy && .bpy/bin/pip install bpy==5.1.2`, then replace
`blender -b --factory-startup -P <script> --` with `.bpy/bin/python scripts/bpy-run.py <script> --`
(for `build_villa.py` also set `VILLA_CHILD=1`, which renders all shots in one process).

```bash
RENDER_ENGINE=CYCLES blender -b --factory-startup -P blender/build_villa.py -- --render .renders-raw --shots terrace,detail --samples 96
blender -b --factory-startup -P blender/build_studies.py -- --render .renders-raw --samples 96   # Dar Sahel + Bustan Pavilion
MAGICK=convert node scripts/encode-renders.mjs      # grade → 800/1600 WebP + OG crops (omit MAGICK with ImageMagick 7)
python3 scripts/make-avif.py                        # AVIF next to every WebP (Pillow ≥ 11.2)
```

About 2.5–4 min per 1920×1200 shot at 96 samples on 4 CPU cores (measured in the build session).

```bash
pnpm assets:model       # Blender → public/models/villa.glb   (~6 s, 1.6 MB)
pnpm assets:renders     # Blender EEVEE stills → .renders-raw/*.png → public/renders/*.webp + public/og.jpg
                        # one Blender process per shot; 3–11 min per shot measured on an Intel iGPU
pnpm assets             # both
```

`blender/build_villa.py` options: `--render <dir>`, `--shots hero_day,living,...`, `--scale 0.5`,
`--samples 64`. The first EEVEE render in a process compiles shaders (~1–2 min on an Intel iGPU);
later shots take seconds. Set `EEVEE_RT=0` to disable screen-space ray tracing (or
`EEVEE_NO_RT_SHOTS=living,suite` for specific shots). If EEVEE returns an empty frame (seen on a
busy/shared iGPU at full size), the script retries the shot at 85 / 72 / 60 % size and logs it; the
encoder resizes to 1600 px either way. Shots are defined in `SHOTS` (camera, lens, sun azimuth and
elevation, exposure). Render-only additions (distant hills and groves, foreground grass) live in
`build_context()` and are not part of the GLB.

The previous generation of assets is kept in `asset-baseline/v1/` (see `ASSET_LICENSES.md`).

## Architecture

```
src/data/villa.json          single source of truth: rooms, walls+openings, roofs, furniture,
                             trees, pool, stair, camera views (plan metres; x east, y south)
blender/build_villa.py       reads villa.json → merged meshes per (group, material) → GLB / renders
src/lib/villa.ts             typed spec, areas, hotspot anchors, cutaway rules
src/components/three/        React Three Fiber scene (lazy chunk, client only)
  Scene.tsx                  model loading, cutaway fades, day/night rig, camera transitions (GSAP),
                             orbit controls, DOM hotspots
  materials.ts               runtime canvas textures (stone coursing, timber, pavers…)
src/components/Explorer.tsx  3D stage + room panel, keyboard controls, WebGL detection, fallback
src/components/FloorPlan.tsx SVG plan rendered from villa.json, synced with the 3D selection
src/components/Gallery.tsx   render grid + <dialog> lightbox
src/i18n/content.ts          EN/AR copy (Arabic is written, not machine labels), number formatting
src/app/[locale]/            /en/ and /ar/ (lang + dir on <html>); src/app/(root)/ → language gate
```

Mesh names in the GLB follow `<group>__<material>`; groups `roofL0`, `L1`, `roofL1` are faded out
when a room beneath them is selected (dollhouse cutaway). Because the plan and the model come from
the same JSON, they cannot drift apart.

Behaviour notes:
- First paint shows a pre-rendered still; the 3D chunk and the 1.6 MB GLB load only when the explore
  section approaches the viewport, then cross-fade in. Rendering pauses when the stage is off-screen.
- No WebGL (or `?no3d` in the URL): the stage shows renders of the selected space; rooms, text and the
  plan stay fully interactive.
- Touch devices start in preview mode (page scroll is never trapped); "Interact with the model"
  enables orbit/pinch. Hotspots and room buttons work in both modes.
- Keyboard: focus the model, then arrows orbit, `+`/`-` zoom, `1`–`8` jump, `N` night, `0`/`Esc` exterior
  (physical-key based, so it works on Arabic layouts). On-screen zoom buttons do the same.
- The stage label (top corner) states what is shown: level, whether the roof is lifted, day/night.
- Night: rooms glow through emissive floors/plaster/glazing plus a few short-range lamps (no
  shadow-casting point lights, kept tight so light does not leak through walls); in a cutaway the
  glow is reduced so the section does not blow out.
- Portrait stages (phones) widen the lens and pull the camera back so every view keeps its
  composition.
- `prefers-reduced-motion`: no auto-rotation, instant camera/lighting changes, no reveal or hero motion.

## Deployment (not performed)

The site is a fully static export: no server runtime, backend, database, secrets or environment
variables at request time. Nothing has been deployed, and no DNS has been changed.

### Build the production artefact

```bash
corepack enable
pnpm install --frozen-lockfile
SITE_URL=https://<your-domain> pnpm build      # writes ./out (about 9.1 MB)
```

`SITE_URL` is only read at build time. It becomes the absolute base for the Open Graph image,
canonical and hreflang URLs. Without it they point at `http://127.0.0.1:4173`, which is what the
local preview build in `out/` currently contains. Rebuild with the real origin before publishing.

Optional checks before publishing: `pnpm lint && pnpm typecheck`, then `pnpm test:e2e`
(`PW_HEADED=1` on a machine with a display and GPU).

### Publish `out/` to a static host

Upload the contents of `out/` to the web root of any static host: S3 + CloudFront, nginx, Netlify,
Cloudflare Pages, etc. For example, with nginx:

```bash
rsync -a --delete out/ <user>@<host>:/var/www/<site>/
```

The host must:

- serve `out/` at the **domain root**. A sub-path needs `basePath` in `next.config.ts` plus prefixed
  absolute `/renders/`, `/models/` and `/og.jpg` URLs, and has not been tested;
- resolve directory URLs to `index.html`. Routes are `/` (language gate) and the `/en/…` and `/ar/…`
  pages listed under Routes, with trailing slashes;
- send `.glb` as `model/gltf-binary`;
- compress text and the GLB with gzip or brotli. The GLB is 1.6 MB raw and about 0.7 MB gzipped;
- cache `/_next/static/*` as `public, max-age=31536000, immutable` (hashed names). `/renders/*`,
  `/models/*` and `/og.jpg` are not content-hashed, so give them a normal cache with revalidation;
- optionally return `404.html` for unknown paths.

### Optional container (nginx)

```bash
docker build --build-arg SITE_URL=https://<your-domain> -t iyc-d03-villa .
docker run --rm -p 127.0.0.1:4173:80 iyc-d03-villa
```

The container uses `docker/nginx.conf`, which sets the GLB MIME type, immutable caching for
`/_next/static/` and the 404 page. It does not enable gzip. This build path has **not been run**.
It needs network access to pull `node:22-alpine` and `nginx:1.27-alpine` and to install from npm.

### Required resources

- **Build machine:** Node 22, pnpm 10.34.9, and network access to the npm registry. The first
  install took ~18 min on this machine's slow link. No Blender, GPU or ImageMagick is needed, because
  the generated assets are in `public/`.
- **Hosting:** static file hosting with HTTPS for about 9.1 MB of files, with no server-side compute.
- **Visitors:** WebGL for the 3D explorer. Without it the page falls back to still renders, and the
  plan, text and gallery keep working.

### Remaining limitations

- Pages ship `robots: noindex, nofollow` on purpose (concept demo). To allow indexing, change this
  in `pageMeta()` in `src/lib/site.ts`. There is deliberately no sitemap while pages are noindex.
- There is no analytics or contact form by design. The inquiry CTA links to https://iyc.global/.
- Performance has only been observed on one Intel UHD iGPU: 3D ready in under 6 s and roughly
  55–60 fps at desktop size, both before the v2 polish. There are no Lighthouse or real mobile-device
  measurements.
- The sub-path deployment and the Docker image are untested.
- A local build verifies only the GLB MIME type and caching. Compression has to come from the host or CDN.
- Regenerating renders is slow and GPU-sensitive (see Assets); deploying does not require it.
# iyc-demo-architecture
