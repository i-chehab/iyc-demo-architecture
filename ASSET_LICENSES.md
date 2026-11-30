# Asset licenses & provenance

IYC concept demo D03. Every asset shipped in this project is listed here.

## Original assets (created for this demo)

| Asset | Path | How it was made | License |
|---|---|---|---|
| Villa 3D model | `public/models/villa.glb` | Generated procedurally by `blender/build_villa.py` (Blender 5.0.1, headless) from `src/data/villa.json`: walls, openings, sills, roof copings, furniture detail, olives, cypresses and planting are all built from primitives in the script. No imported meshes. | Original work for IYC |
| Gallery / fallback renders | `public/renders/*.webp` | Rendered by `blender/build_villa.py --render` (EEVEE) with procedural node materials (Brick/Noise/Wave textures) and a render-only distant landscape; graded, bloomed and vignetted by `scripts/encode-renders.mjs` (ImageMagick). | Original work for IYC |
| Social preview | `public/og.jpg` | Crop of `hero_day` render. | Original work for IYC |
| Runtime material textures | (generated in the browser) | `src/components/three/materials.ts` paints canvas textures at runtime; nothing downloaded. | Original work for IYC |
| Floor plan | (SVG generated at build time) | `src/components/FloorPlan.tsx` from `src/data/villa.json`. | Original work for IYC |
| Wordmark glyph / favicon | `public/favicon.svg`, `Header.tsx` | Hand-written SVG. | Original work for IYC |

The previous asset generation (v1 model, renders, social image and their source scripts) is kept
unchanged in `asset-baseline/v1/` so the replacement is reversible: copy `asset-baseline/v1/renders`,
`models` and `og.jpg` back into `public/`. That folder is not served and is excluded from Docker builds.

Brand names "Atelier Nawra" and "Villa Rawda" are fictional, invented for this demo.
No logos, trademarks, client data, photographs, stock imagery or third-party 3D assets are used.

## Third-party fonts (self-hosted, `src/fonts/`)

All under the SIL Open Font License 1.1, which permits bundling and redistribution with software.
License texts are stored alongside the font files.

| Family | Files | Source | License file |
|---|---|---|---|
| Instrument Serif (400, 400 italic, Latin) | `instrument-serif-*.woff2` | Fontsource build via cdn.jsdelivr.net (`@fontsource/instrument-serif`) | `src/fonts/OFL-instrument-serif.txt` |
| IBM Plex Sans (400, 500, Latin) | `ibm-plex-sans-latin-*.woff2` | Fontsource (`@fontsource/ibm-plex-sans`) | `src/fonts/OFL-ibm-plex.txt` |
| IBM Plex Sans Arabic (400, 500, Arabic) | `ibm-plex-sans-arabic-*.woff2` | Fontsource (`@fontsource/ibm-plex-sans-arabic`) | `src/fonts/OFL-ibm-plex.txt` |
| Noto Naskh Arabic (500, Arabic) | `noto-naskh-arabic-*.woff2` | Fontsource (`@fontsource/noto-naskh-arabic`) | `src/fonts/OFL-noto-naskh-arabic.txt` |

## npm dependencies

Runtime: `next`, `react`, `react-dom` (MIT), `three` (MIT), `@react-three/fiber`, `@react-three/drei` (MIT), `gsap` (GreenSock "Standard No Charge" license, free for this use since v3.13).
Exact versions are pinned in `package.json` / `pnpm-lock.yaml`.
