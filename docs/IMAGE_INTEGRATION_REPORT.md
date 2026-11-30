# Image integration report — D03 Atelier Nawra, AI-generated editorial images

**Status: ready for owner review.** Not published, not deployed, not merged to `main`, and not
approved for release by this work. No indexing, deployment or production configuration was changed;
every page still carries `noindex` and the fictional-project disclosures.

- Repository: `i-chehab/iyc-demo-architecture`
- Baseline: `7ca142cae42d6a0c808bba59949c1e7ca3ac31d7` (branch `claude/laughing-darwin-cgbu63`, untouched)
- Integration branch: `claude/nawra-editorial-images-c4wurh` (was at `c259e5b`, an ancestor of the
  baseline, so it was fast-forwarded to the baseline before any edit; nothing was overwritten)
- Date: 2026-11-30

## 1. What was integrated, and the rule followed

Four owner-approved, AI-generated editorial concept images (ChatGPT image generation). They are
**impressions, not model-exact views and not evidence of real or built work.** They were placed only
in editorial slots, under separate ids (`*_inspiration`), a separate folder (`public/editorial/`),
a separate encoder and a separate component, each with an on-image label and a caption in English
and Arabic. Every technical view keeps its procedural render.

## 2. Source acquisition and verification

- Input: the owner's upload `D03_NAWRA_Images.zip` (12 261 450 bytes, SHA-256
  `b2e520f4f734494718b5c2edcddb0086980b614bd47dafcfd5189903ac6979b4`), attached to the session.
- Archive inspected before extraction: exactly four entries, flat names, regular files (mode 0644),
  no `..`, no absolute paths, no symlinks, no extra entries. Extracted by name allow-list into an
  isolated scratch directory, then copied to `.editorial-raw/` (git-ignored, not served, excluded
  from Docker builds).
- All four PNGs decoded with Pillow and match the approved inventory exactly:

| Source | Native size | SHA-256 | Match |
|---|---|---|---|
| `hero_day_inspiration.png` | 1586 × 992, 8-bit RGB | `631cc8c100460073a2ced9321c2ccfb8b9e14e11b827b6dac495d4fc96bb0350` | yes |
| `living_inspiration.png` | 1672 × 941, 8-bit RGB | `01920ffc8f66f3c913d7adb707854ac41b88bd38b8d9efe48a0c20d8020986f1` | yes |
| `sahel_hero_inspiration.png` | 1586 × 992, 8-bit RGB | `a3d6d00e7101b8573587892235689d80d884db30e78fcbd33662541dafe34dc8` | yes |
| `bustan_hero_inspiration.png` | 1586 × 992, 8-bit RGB | `05904b10b729e851cfe89d3751fd8327163f6f755da03464bbcdd162c89fb537` | yes |

- Embedded provenance: each PNG has a C2PA manifest store (`caBX` chunk). Its readable fields name
  "ChatGPT" / "gpt-image", IPTC digital source type `trainedAlgorithmicMedia`, an OpenAI signing chain,
  and timestamps of 2026-11-30 (12:18, 12:54, 13:01, 13:07 UTC for hero_day, living, sahel, bustan).
  This agrees with the owner's report, but **the signature was not cryptographically validated**
  (no C2PA tool was available). Web derivatives do not carry the manifest (checked: no `c2pa`/`jumbf`
  bytes, no metadata in the AVIF/WebP files).

## 3. Source → destination → route

| Source | Component / slot | Routes | Derivative served | Loading | Label in context |
|---|---|---|---|---|---|
| `hero_day_inspiration` | `src/app/[locale]/page.tsx` home hero (was the `terrace` render) | `/en/`, `/ar/` | `/editorial/hero_day_inspiration-{800,1586}.{avif,webp}` | eager, `fetchpriority=high` (it is the LCP) | on-image badge + caption "Inspired by Villa Rawda — AI-generated concept image…" |
| `sahel_hero_inspiration` | `Study.tsx` page header; `ProjectCard.tsx` card | `/{en,ar}/projects/dar-sahel/` header; card on home, projects index, related works on the other two project pages | `/editorial/sahel_hero_inspiration-{800,1586}.{avif,webp}` | header eager/high (LCP); cards lazy except where the card was already `priority` | badge on header and on every card; header caption "Inspiration view — AI-generated concept image…" |
| `bustan_hero_inspiration` | same as Dar Sahel | `/{en,ar}/projects/bustan-pavilion/` header; cards as above | `/editorial/bustan_hero_inspiration-{800,1586}.{avif,webp}` | as above | as above |
| `living_inspiration` | `services/page.tsx`, Interiors item (was the `sahel_living` render) | `/en/services/`, `/ar/services/` | `/editorial/living_inspiration-{800,1600}.{avif,webp}` | lazy | badge + figcaption "Illustrative interior — AI-generated concept image. It does not show a room from any of the three projects." |

Alt text is localized and begins with "AI-generated concept image:" / "صورة مفاهيمية مولَّدة بالذكاء الاصطناعي:".
Cards keep `alt=""` (their link is a duplicate of the titled link), but the badge is real, visible text
that is not `aria-hidden`, so the disclosure is also announced.

**Kept as renders (unchanged):** Villa Rawda page hero and card; every gallery (Dar Sahel and Bustan
galleries still open with the `sahel_hero` / `bustan_hero` renders as Fig. 01); the 3D explorer, its
no-WebGL stills (`hero_day`, `living`, `suite`…), hotspots, cutaway, day/night; the floor plan;
`src/data/villa.json`; services Architecture and Landscape images; journal images; all social/OG images
(home stays `og/terrace.jpg`, Dar Sahel `og/sahel_hero.jpg`, Bustan `og/bustan_hero.jpg`, Villa Rawda
`og.jpg`). OG images were deliberately not switched: they travel without the on-page label.

## 4. Fidelity exceptions (why each image is "inspiration", not "model")

Compared side by side with the renders in `public/renders/`:

- **hero_day_inspiration vs Villa Rawda (`villa.json`)** — same vocabulary (limestone wings, a
  timber-louvred upper volume, olives, a pool on a paved terrace) but not the same building: the
  upper volume is stone-clad with louvres on one face, an external stair and planters appear, the
  pool outline and terrace layout differ, and the setting has hills and cypresses the model lacks.
  Therefore it is the *home* hero, captioned "Inspired by Villa Rawda", and the Villa Rawda project
  page keeps the model-exact `hero_day` render.
- **living_inspiration vs Villa Rawda living pavilion** — materially different: beamed timber
  ceiling, rough stone wall, tall steel-framed glazed doors to a flowering pergola, versus the model's flat oak
  soffit, glazing on both sides and floating stone stair. Not presented as any project's room: used
  only as an illustrative Interiors image, captioned as such. (The Interiors text still links to
  Dar Sahel as "See it in"; the caption states the image is not from any project.)
- **sahel_hero_inspiration vs Dar Sahel study** — the study is two white volumes stepped on terraces
  with a roof pergola; the image shows a dry-stone lower storey under one white upper volume, an
  infinity pool and the sea. Same idea, different massing → "Inspiration view", gallery keeps the study
  renders.
- **bustan_hero_inspiration vs Bustan Pavilion study** — closest match (five brick vaults, glazed bays,
  a basin, citrus and cypresses), but vault proportions, piers, furniture and planting are not from
  `build_studies.py` → also "Inspiration view".

No image was found unusable; all four are placed. None of the source brief's minimums for a future
photo-grade set (2400 × 1500, 16-bit) are met by these inputs (1586 × 992 and 1672 × 941, 8-bit); the
brief's model-exact requirements remain unmet and binding for technical images.

## 5. Crops and focal points

Derivatives keep the native aspect ratio (no crop at encode time). Cropping happens only through
`object-fit: cover` in existing containers; the focal points are recorded in `src/lib/editorial.ts`.

| Image | Placement (container ratio) | Focal point | What the crop keeps / loses |
|---|---|---|---|
| hero_day | home hero, desktop ≈ 2.9:1 (`min(56svh,680px)` × 100vw) | `38% 40%` | roofline, louvred volume, glazing and pool all visible; some sky and the lower terrace cut |
| hero_day | home hero, phone ≈ 0.9–1:1 (`46svh`) | `38% 40%` | main stone wing, louvred volume and pool; right-hand pavilion cut |
| sahel | study header, desktop ≈ 2.2:1 | `40% 45%` | house, pool and sea; bottom quarter faded (see below) |
| sahel | study header, phone ≈ 0.8:1 | `40% 45%` | house and pool; sea cut |
| bustan | study header, desktop | `50% 50%` | all five vaults and the basin; basin faded (see below) |
| bustan | study header, phone | `50% 50%` | **about three of the five vaults** (centred); the full five-vault view is in every card |
| sahel, bustan | cards (16:10) | — | 1586/992 ≈ 16:10, effectively uncropped |
| living | services (4:3) | `45% 55%` | sofa, table, pendant and glazed doors; ~25 % of width trimmed from the sides |

Contrast adjustment (study headers only, `.study-hero--editorial`): the existing design overlaps the
kicker and the display title onto the bottom edge of the header image. Over the AI images' detailed
foregrounds the title and the white kicker were hard to read (seen in the first screenshots), so the
bottom of the image fades to the page's paper colour (transparent at 50 %, 0.72 at 78 %, 0.95 at 100 %)
and the kicker is set in ink, as the home hero already does. Trade-off: the pool / basin in the lowest
quarter of those two headers is softened. The home hero needed no change (its copy sits below the image).
Nothing is mirrored in RTL (tested: no negative `scaleX` on any editorial image); the badge moves to
the inline-start corner (right in Arabic). These images contain no wordmarks or text to protect.

## 6. Derivatives

Written by `scripts/encode-editorial.py` (Pillow 13.0.0 with libwebp 1.6.0 and libavif 1.4.2):
Lanczos downscale only, never enlarged; the largest width is `min(1600, native)`, so the 1586-wide
sources stop at 1586 instead of being upscaled to the site's usual 1600. No grading, sharpening or
cropping. Same quality settings as the render pipeline (WebP 82 / 78, AVIF 60 / 56). Re-running the
script produced byte-identical files.

| File | Size (px) | AVIF bytes | WebP bytes |
|---|---|---|---|
| `hero_day_inspiration-800` | 800 × 500 | 47 792 | 75 680 |
| `hero_day_inspiration-1586` | 1586 × 992 | 172 037 | 273 006 |
| `living_inspiration-800` | 800 × 450 | 48 100 | 76 056 |
| `living_inspiration-1600` | 1600 × 900 | 174 247 | 275 802 |
| `sahel_hero_inspiration-800` | 800 × 500 | 64 302 | 102 644 |
| `sahel_hero_inspiration-1586` | 1586 × 992 | 223 382 | 368 154 |
| `bustan_hero_inspiration-800` | 800 × 500 | 66 250 | 111 938 |
| `bustan_hero_inspiration-1586` | 1586 × 992 | 230 169 | 388 382 |

Total 2.7 MB on disk for the 16 files. For comparison the renders they displace are much lighter
(e.g. `terrace-1600.avif` 50 238 B, `sahel_hero-1600.avif` 31 797 B): the AI images carry far more
texture than the flat procedural renders.

`<img>` elements carry `width`/`height` of the largest derivative (true aspect ratio), `srcset` with
real `w` descriptors, the existing `sizes`, an AVIF `<source>` with WebP fallback, `decoding="async"`.
No `<link rel=preload>` is emitted for any image (tested), so hidden locales, other sizes and the 3D
poster are never preloaded.

### Reproduce

```bash
# 1. extract the owner's zip (four PNGs) into .editorial-raw/  — the script checks SHA-256 and size
python3 scripts/encode-editorial.py            # → public/editorial/
```

Guards so the render pipeline cannot overwrite or re-grade editorial files (each verified in-session):
`scripts/encode-renders.mjs` skips any `*_inspiration` PNG; `scripts/make-avif.py` refuses a path
containing `editorial`; `encode-editorial.py` refuses to write into `public/renders`.

## 7. Code and copy changes

- New: `src/lib/editorial.ts` (ids, widths, intrinsic sizes, focal points),
  `src/components/EditorialPicture.tsx` (`EditorialPicture`, `AiBadge`), `scripts/encode-editorial.py`,
  `scripts/measure-transfer.mjs`, `tests/media.spec.ts`, `public/editorial/*`.
- Changed: home hero, `Study.tsx` header and caption, `ProjectCard.tsx`, services Interiors slot,
  `projects.ts` (optional `editorial` id on the two studies), CSS for the badge, services figure and
  the study-header fade; `playwright.config.ts` runs `media.spec.ts` in the desktop and mobile
  projects; `.gitignore`/`.dockerignore` exclude `.editorial-raw/`.
- `Gallery.tsx`: the closed lightbox `<img>` is now `loading="lazy"`. Before, it eagerly fetched the
  first gallery image at 1600 px; that was free when it was the same file as the header, but became an
  extra 26–32 KB on every study page once the header changed. A closed `<dialog>` is not rendered, so
  the lazy image loads only when the lightbox opens (tested).
- Copy (EN + AR), `src/i18n/site.ts`: new `common.aiLabel`, `editorial.{alt,homeCaption,studyCaption,servicesCaption}`.
  Statements that would otherwise have become false were corrected in both languages: the projects
  index intro ("the images are renders"), the process FAQ ("Are the project images photographs?"),
  and About this demo → "How the images were made" (which said no AI-generated images are used).
  The now-unused `home.caption` (described the terrace render) was removed; `home.heroAlt` remains as
  the alt text of the home OG image, which is still the terrace render. Original render labels
  ("Procedural concept renders…") are unchanged and still accurate where they appear.
- Docs: `ASSET_LICENSES.md` (new section with provenance, hashes, derivatives, placements and an
  explicit no-rights-claim note), `README.md` (disclaimer + pipeline), a pointer in `docs/REPORT.md`.

## 8. Tests

Environment: this cloud container (Linux, no GPU), Node 22.23.5, pnpm 10.34.9, Playwright 1.65.1
driving the pre-installed Chrome for Testing 158.0.8127.36 (`channel: "chrome"`), WebGL through
SwiftShader. Frozen install (`pnpm install --frozen-lockfile`), no dependency changes.

| Check | Baseline `7ca142c` | After |
|---|---|---|
| `pnpm lint` | pass | pass |
| `pnpm typecheck` | pass | pass |
| `pnpm build` (static export, 29 pages) | pass | pass |
| `pnpm test:e2e` (full suite) | 52 passed, 9 skipped, 0 failed | 77 passed, 12 skipped, 0 failed (the same 52 + 25 new media tests; skips = the same 9 + 3 by-design) |

Skips are the suite's own project conditions (e.g. mobile-only tests on desktop), not disabled tests.
No existing test was changed or weakened. The suite writes into the tracked `screenshots/*.png`; those
were restored from git after each run so the older review evidence is unchanged.

New `tests/media.spec.ts` (desktop 1440 × 900 and Pixel 7 projects, both locales) checks: placement,
decode (`complete && naturalWidth > 0` plus `decode()` after scrolling the image into view, so lazy
images are not false failures), AVIF selection with only real derivative widths, never wider than
native, intrinsic size/aspect ratio, localized alt and on-image badge (inside the image, on the
inline-start side, not clipped), captions, `eager`/`fetchpriority` only on the visible LCP image,
`lazy` for the services image, no image preloads, a single hero download, CLS < 0.05, OG images
still renders, study galleries still open with their render, Villa Rawda page has no editorial image
outside the related cards and its hero/OG are unchanged, the closed lightbox fetches nothing yet loads
when opened, every derivative is served and decodes at its stated size, no request leaves
127.0.0.1, no console errors or 4xx/5xx, and 320 / 375 / 412 px phones (both locales) get the 800 px
file, one download only, the badge fits and there is no horizontal overflow.

One test-harness issue found and fixed in the test (not the site): contexts created inside the
desktop project inherited the Desktop Chrome preset's 1920 px `screen`; with a 320 px viewport that
made Chrome's preload scanner fetch the 1586 file and then the 800 file. Real phones report a screen
as wide as the viewport, and a fresh context with a matching `screen` fetched only the 800 file for the
home hero in 72 / 72 samples (6 runs × 320/375/412 px × EN/AR × baseline and new build). The phone contexts now set `screen`.

## 9. Screenshots (`screenshots/final/image-integration/`)

All captured after `decode()` with the hero animation finished, Chrome for Testing 158, DPR 1 for
desktop and the 320/375 px phones, DPR 2.625 for the Pixel 7 project. Older evidence in
`screenshots/final/*.png|jpg` and `screenshots/*.png` was not overwritten.
Re-capture: `CAPTURE_EVIDENCE=1 npx playwright test tests/media.spec.ts` (after `pnpm build`).

35 JPEG files (quality 90), 8.8 MB:

- Home hero, EN/AR (desktop 1440, Pixel 7, 375 px and 320 px phones): `desktop-ar-home-hero.jpg`, `desktop-en-home-hero.jpg`, `mobile-ar-home-hero.jpg`, `mobile-en-home-hero.jpg`, `phone320-ar-home-hero.jpg`, `phone320-en-home-hero.jpg`, `phone375-ar-home-hero.jpg`, `phone375-en-home-hero.jpg`
- Project cards on the home page, EN/AR: `desktop-ar-home-cards.jpg`, `desktop-en-home-cards.jpg`, `mobile-ar-home-cards.jpg`, `mobile-en-home-cards.jpg`
- Projects index filtered to concept studies: `desktop-en-projects-filtered-study.jpg`, `mobile-en-projects-filtered-study.jpg`
- Dar Sahel header, EN/AR: `desktop-ar-dar-sahel-hero.jpg`, `desktop-en-dar-sahel-hero.jpg`, `mobile-ar-dar-sahel-hero.jpg`, `mobile-en-dar-sahel-hero.jpg`
- Bustan Pavilion header, EN/AR (incl. 375 px phone): `desktop-ar-bustan-pavilion-hero.jpg`, `desktop-en-bustan-pavilion-hero.jpg`, `mobile-ar-bustan-pavilion-hero.jpg`, `mobile-en-bustan-pavilion-hero.jpg`, `phone375-ar-bustan-hero.jpg`, `phone375-en-bustan-hero.jpg`
- Services, Interiors, EN/AR: `desktop-ar-services-interiors.jpg`, `desktop-en-services-interiors.jpg`, `mobile-ar-services-interiors.jpg`, `mobile-en-services-interiors.jpg`
- Untouched Villa Rawda: model render hero, live 3D explorer (SwiftShader), floor plan, related cards: `desktop-ar-villa-rawda-untouched.jpg`, `desktop-en-villa-rawda-3d-explorer-untouched.jpg`, `desktop-en-villa-rawda-hero-untouched.jpg`, `desktop-en-villa-rawda-plan-untouched.jpg`, `desktop-en-villa-rawda-untouched.jpg`, `mobile-ar-villa-rawda-untouched.jpg`, `mobile-en-villa-rawda-untouched.jpg`

The Villa Rawda "untouched" captures named `*-villa-rawda-untouched` are scrolled to the related cards (the only labelled images on that page); `desktop-en-villa-rawda-{hero,3d-explorer,plan}-untouched` show the page top, the running explorer and the plan.

## 10. Performance (before → after)

Method: `scripts/measure-transfer.mjs`, same script, same Chrome, cold cache per page, against the
baseline export (copied before any change) and the new export, both served by
`scripts/serve-static.mjs` on localhost. Bytes = response body + headers, uncompressed (the local
server does not compress). "On load" = until `load` + 1.5 s without scrolling; "full scroll" = after
scrolling the whole page. Two runs per build gave identical byte counts. Timings are not reported
(localhost, shared CPU), only bytes and the LCP resource. Desktop = 1440 × 900 @1×; mobile = Pixel 7
(412 × 915 @2.625×). KB = 1024 bytes.

| Profile | Page | Images on load | JS on load | Total on load | Total after full scroll | `.glb` after full scroll | LCP resource |
|---|---|---|---|---|---|---|---|
| desktop | `/en/` | 113 → 283 | 554 → 554 | 1161 → 1336 | 1370 → 1602 | 0 → 0 | `/renders/terrace-1600.avif` → `/editorial/hero_day_inspiration-1586.avif` |
| desktop | `/ar/` | 113 → 283 | 554 → 554 | 1187 → 1363 | 1408 → 1642 | 0 → 0 | `/renders/terrace-1600.avif` → `/editorial/hero_day_inspiration-1586.avif` |
| desktop | `/en/projects/` | 73 → 180 | 554 → 554 | 1100 → 1211 | 1213 → 1326 | 0 → 0 | `/renders/hero_day-1600.avif` → `/renders/hero_day-1600.avif` |
| desktop | `/en/projects/dar-sahel/` | 32 → 219 | 501 → 501 | 991 → 1182 | 1230 → 1510 | 0 → 0 | `/renders/sahel_hero-1600.avif` → `/editorial/sahel_hero_inspiration-1586.avif` |
| desktop | `/ar/projects/bustan-pavilion/` | 26 → 226 | 501 → 501 | 1008 → 1212 | 1281 → 1566 | 0 → 0 | `/renders/bustan_hero-1600.avif` → `/editorial/bustan_hero_inspiration-1586.avif` |
| desktop | `/en/services/` | 23 → 61 | 487 → 487 | 961 → 1004 | 1176 → 1221 | 0 → 0 | `H1` → `H1` |
| desktop | `/en/projects/villa-rawda/` | 52 → 52 | 554 → 554 | 1086 → 1090 | 4174 → 4286 | 1597 → 1597 | `/renders/hero_day-1600.avif` → `/renders/hero_day-1600.avif` |
| mobile | `/en/` | 101 → 220 | 540 → 540 | 1047 → 1170 | 1463 → 1975 | 0 → 0 | `/renders/terrace-1600.avif` → `/editorial/hero_day_inspiration-1586.avif` |
| mobile | `/ar/` | 101 → 220 | 540 → 540 | 1062 → 1187 | 1501 → 2015 | 0 → 0 | `/renders/terrace-1600.avif` → `/editorial/hero_day_inspiration-1586.avif` |
| mobile | `/en/projects/` | 109 → 495 | 540 → 540 | 1015 → 1405 | 1249 → 1641 | 0 → 0 | `/renders/hero_day-1600.avif` → `P` |
| mobile | `/en/projects/dar-sahel/` | 32 → 219 | 487 → 487 | 889 → 1080 | 1284 → 1708 | 0 → 0 | `/renders/sahel_hero-1600.avif` → `/editorial/sahel_hero_inspiration-1586.avif` |
| mobile | `/ar/projects/bustan-pavilion/` | 26 → 226 | 487 → 487 | 895 → 1099 | 1338 → 1759 | 0 → 0 | `/renders/bustan_hero-1600.avif` → `/editorial/bustan_hero_inspiration-1586.avif` |
| mobile | `/en/services/` | 73 → 222 | 460 → 460 | 877 → 1029 | 1242 → 1398 | 0 → 0 | `/renders/hero_day-1600.avif` → `/renders/hero_day-1600.avif` |
| mobile | `/en/projects/villa-rawda/` | 52 → 52 | 540 → 540 | 984 → 987 | 4209 → 4601 | 1597 → 1597 | `/renders/hero_day-1600.avif` → `/renders/hero_day-1600.avif` |

Reading the table:
- **Initial JS is unchanged on every page; no 3D (`villa.glb`, 1.6 MB) loads on any marketing route**,
  and on Villa Rawda it still loads only when the explorer is reached.
- Image bytes rise wherever an AI image replaces a render, because the AI images are 3–7× heavier at
  the same width. Largest effect on load: home +170 KB (desktop) / +119 KB (mobile), study pages
  +187–200 KB, mobile projects index +386 KB (two cards at 1586 px).
- On the Pixel 7 profile (412 px × 2.625 DPR ≈ 1081 device px) the browser picks the 1586 file for
  full-width heroes and cards because the existing breakpoints are 800 and 1600; the baseline did the
  same with its 1600 renders. An intermediate ~1200 px derivative would cut those transfers roughly in
  half; it was not added because the brief asked for the existing breakpoints — owner decision.
- `mobile /en/projects/` reports a text element (`P`) as LCP after the change; before it was the Villa
  Rawda card image. Reported as measured, not investigated further.

Limitations: no real devices, no throttled network, no Lighthouse run, no Safari/Firefox.

## 11. Observations outside scope (not changed)

- `scripts/serve-static.mjs` (local preview server only) has no `.avif` content type and serves AVIF
  as `application/octet-stream` with `nosniff`; Chrome still decodes them (tests pass), and production
  uses nginx. Pre-existing; unchanged.

## 12. Unresolved items / release blockers for the owner

1. **Owner review** of the four placements, crops and the EN/AR labelling copy. The Arabic strings were
   written in-session and have not been reviewed by a native editor.
2. **Page weight**: image transfer increases noted in §10; decide whether to accept, add an
   intermediate (~1200 px) derivative, or lower AVIF quality.
3. **Provenance**: the C2PA signature was not cryptographically validated; the generating service's
   terms for this kind of use were not reviewed here (no licensing, trademark or exclusivity claims are
   made).
4. **Crops**: phone headers show about three of Bustan's five vaults; the study-header fade softens the
   pool/basin at the bottom of both study headers.
5. **Fidelity**: none of these images is model-exact; photo-grade, model-exact renders per
   `docs/IMAGE_BRIEFS.md` are still outstanding.
6. Testing limits: Chromium only, SwiftShader WebGL, no real phones or GPU.
