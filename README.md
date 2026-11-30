# ILVANE — Three hours, kept in glass

**IYC concept demo · fictional brand · not client work · nothing is sold.**

ILVANE is an invented fragrance house used to demonstrate art-directed 3D
commerce: an original procedurally modelled bottle, cap and coffret; an
interactive WebGL hero with material close-ups and three fragrance variants; an
editorial collection; product detail pages; a simulated bag (no payments); and
an inquiry CTA to <https://iyc.global/>. English and Arabic (RTL) are both
first-class.

## Requirements

- Node 22 (`engines` is `>=22 <23`, enforced via `.npmrc` `engine-strict`)
- pnpm 10.34.9 (pinned in `packageManager`; `corepack enable` provides it)
- Network access to the npm registry for `pnpm install` (no other network
  access at build or run time; fonts and all assets are self-hosted)
- Optional, only to regenerate 3D/photography assets: Blender 5.0+, ffmpeg
  (with `nlmeans` + `libwebp`), ImageMagick 6 or 7, Node (wordmark SVG)
- Optional, for browser tests: Playwright's Chromium (build 1234 for
  `@playwright/test` 1.62.0 → `pnpm exec playwright install chromium` if
  absent); Google Chrome for `PW_GPU=1` runs
- Optional, for the container: Docker (BuildKit)

## Commands

```bash
pnpm install --frozen-lockfile   # install exact locked dependencies
pnpm dev                          # dev server  → http://127.0.0.1:4171/en
pnpm build                        # production build
pnpm start                        # production server → http://127.0.0.1:4171
pnpm lint                         # ESLint (next/core-web-vitals + typescript)
pnpm typecheck                    # tsc --noEmit
pnpm test:e2e                     # all Playwright specs (needs `pnpm build` first; reuses a running `pnpm start`)
pnpm exec playwright test tests/core.spec.ts         # functional flows only
pnpm exec playwright test tests/layout.spec.ts       # 320–430 px overflow, drawer, hero order
pnpm exec playwright test tests/screenshots.spec.ts  # writes ./screenshots/*.png (SHOT_DIR=... to redirect)
PW_GPU=1 pnpm exec playwright test ...               # use installed Google Chrome on the real GPU instead of SwiftShader
```

Routes: `/` → `/en`; `/en`, `/ar`; `/en/fragrance/{basalt-fig|salt-ivory|cinder-rose}`
and the Arabic equivalents. Append `?webgl=0` to any page to force the
non-WebGL fallback.

## Asset pipeline (everything is generated, nothing downloaded)

```bash
node scripts/wordmark-svg.mjs                # wordmark geometry → blender/wordmark.svg
pnpm assets                                  # Blender: GLB + raw Cycles renders (blender/out/*.png)
#   faster preview:  blender -b --factory-startup --python blender/build_assets.py -- --samples 32
#   GLB only:        blender -b --factory-startup --python blender/build_assets.py -- --no-render
#   subset:          ... -- --only glb,basalt-fig,coffret,trio
scripts/finish-renders.sh                    # denoise + encode → public/renders/*.webp, public/og.jpg
```

- `blender/build_assets.py` models the vessel (58 × 36 × 96 mm body, oblique
  shoulder, ground "hour line" groove, 14 mm base, off-centre neck), juice,
  dip tube, collar, 28-flute cap with obsidian inlay, and the coffret, then
  exports `public/models/ilvane.glb` (~153 KiB, ~6.6k triangles, no textures)
  and renders studio photographs (four light-linked area lights plus an
  emissive glow card in the hour's colour) at 96 samples. The juice has
  a concave meniscus; the GLB also carries the inner cavity wall
  (`Bottle_Cavity`) that the viewer draws as a faint fresnel shell.
- The variant posters are framed exactly like the live overview (camera 3.9
  units out, 30° vertical FOV, vessel at the same −0.42 rad resting turn, the
  hour's glow card 1.6 units behind with the viewer's gaussian falloff), so
  the photograph and the canvas line up when the 3D fades in. The ILVANE
  wordmark is screen-printed on the glass base in both.
- `archive/v1/` keeps the previous GLB, posters, social image and script;
  copy them back over `public/` to revert the asset pass. It is not served
  and is excluded from the Docker context.
- The model URL carries a content hash (`/models/ilvane.glb?v=<sha256[:12]>`,
  computed in `next.config.ts` at build time), so browsers never pair a
  regenerated GLB with a cached old one. Rebuild after `pnpm assets`.
- The distro Blender used here has no OpenImageDenoise, so denoising is a
  post-process step (ffmpeg NL-means). Raw renders stay in `blender/out/`
  (git-ignored).
- The web viewer overrides GLB materials at runtime (per-variant glass
  attenuation, juice colour) and builds its lighting from procedural
  Lightformers, so there is no HDRI. The studio wall and floor are opaque
  shaders (the transmission pass only refracts opaque objects) that
  pre-compensate NeutralToneMapping, so the wall seen through the glass and
  beside it match.

See `ASSET_LICENSES.md` for provenance and the OFL font licences.

## Architecture

```
src/
  app/[locale]/layout.tsx          html lang/dir, fonts, header/footer, bag provider
  app/[locale]/page.tsx            home: hero → manifesto → collection → vessel → coffret → inquiry
  app/[locale]/fragrance/[slug]/   product detail (static params for 2 locales × 3 fragrances)
  components/viewer/Viewer.tsx     WebGL detection, lazy mount (IntersectionObserver), poster
                                   first paint, drag/keyboard/button controls, error boundary → fallback
  components/viewer/Scene.tsx      R3F canvas: GLB, physical glass/juice/metal, material-stop
                                   camera choreography + drain/refill variant transition (GSAP)
  components/cart/*                simulated bag: reducer + localStorage, native <dialog> drawer
  lib/products.ts                  fragrance data (palette, prices, posters)
  lib/dictionaries/{en,ar}.ts      all copy; Arabic is written, not machine-labelled
  lib/wordmark.ts                  original ILVANE letterforms (shared by SVG, canvas decal, Blender)
blender/build_assets.py            procedural modelling + Cycles renders
scripts/                           wordmark SVG export, render finishing
tests/                             Playwright specs: core (flows), layout (320–430 px), screenshots
```

Key behaviours:

- **First paint** is server-rendered HTML with the Cycles photograph in the
  stage; the 3D canvas loads lazily and cross-fades in when ready.
- **No WebGL / context failure** → studio photographs with the same variant
  selector, material descriptions and a visible note.
- **Mobile** (coarse pointer or ≤760 px): the same transmission glass with
  the refraction buffer at half resolution, DPR ≤ 1.5, 128 px environment.
  On any device, drei's `PerformanceMonitor` swaps to plain alpha glass if
  the frame rate stays low. Horizontal swipe rotates while vertical swipes
  scroll the page (`touch-action: pan-y`). The hero stacks headline → vessel
  → hour selector → material stops, so the selected 3D state stays on screen
  next to the control that changed it.
- **Reduced motion**: no auto-rotate, instant camera/variant changes, no load
  choreography or scroll reveals.
- **Keyboard**: the stage is focusable — ←/→ rotate, ↑/↓ tilt, Home resets,
  1/2/3 change fragrance; visible rotate/reset buttons for pointer users.
- **RTL**: logical CSS properties throughout, Arabic type pairing (Amiri +
  IBM Plex Sans Arabic), mirrored layout, drawer slides from the left.
- **No backend, trackers, secrets or forms.** The bag lives in
  `localStorage`; checkout is explicitly disabled; the inquiry CTA opens
  iyc.global in a new tab.

## Production deployment (not deployed)

Release candidate: build ID in `.next/BUILD_ID` after `pnpm build`. Nothing
has been deployed, committed or pushed.

`NEXT_PUBLIC_SITE_URL` must be set **at build time**: pages are prerendered,
so Open Graph / canonical URLs are baked into the HTML (default
`http://localhost:4171`, which is wrong for any public host).

### Option A — Node host behind a reverse proxy

```bash
corepack enable
pnpm install --frozen-lockfile
NEXT_PUBLIC_SITE_URL=https://<public-host> pnpm build
pnpm start            # next start on 127.0.0.1:4171 (proxy HTTPS → 127.0.0.1:4171)
```

Run `pnpm start` under a process manager (systemd, pm2, …). The server binds
loopback only; the reverse proxy terminates TLS and should pass
`/_next/static/*` with long-lived caching (file names are hashed).

### Option B — container (Next.js standalone output)

```bash
docker build --build-arg NEXT_PUBLIC_SITE_URL=https://<public-host> -t ilvane-demo .
docker run -d --name ilvane --restart unless-stopped -p 127.0.0.1:4171:4171 ilvane-demo
```

The image runs `node server.js` as a non-root user (uid 1001) on port 4171;
publish it on loopback and front it with the proxy as above. Verified locally:
all routes, the GLB, `/_next/image` (AVIF via sharp), security headers,
`og:image` using the build-arg origin, and the 3D hero loading without errors.

### Resources (measured locally on the release candidate)

- Runtime: Node 22, one process. ~230 MiB RSS for `next start` (Option A);
  ~85 MiB for the standalone container after serving every route. No
  database, persistent storage, secrets or outbound network calls; pages are
  prerendered HTML.
- Disk: Option A needs `node_modules` ~615 MiB + `.next` ~150 MiB. The
  container image (`node:22-bookworm-slim` base) is 268 MB.
- Build: `next build` takes 1–2 min here (peak build memory not measured). The
  container build downloads the base image and all npm packages (needs
  registry access; ~10 min on this connection with a cold cache).
- Client: the 3D hero loads a ~1.1 MiB (≈312 KiB gzipped) three.js / R3F
  chunk and the ~153 KiB GLB, only when the stage is near the viewport; the
  rest of the page does not depend on them.

### Limitations

- Requires the Next.js server (redirect `/` → `/en`, image optimisation via
  `sharp`); a pure static export is not configured.
- No HTTPS, CDN, CSP header or rate limiting in the app itself — expected at
  the proxy/CDN layer.
- 3D performance was measured only on an Intel UHD (CML GT2) laptop GPU and
  in software WebGL; no real phones or low-end GPUs were tested.
- The bag is per-browser `localStorage`; checkout is intentionally disabled
  and the inquiry CTA links out to iyc.global (no forms, no submissions).
- Concept demo: fictional brand, indicative prices, not for sale.
# iyc-demo-architecture
