# D03 v3 — Atelier Nawra website: implementation report

Branch `claude/laughing-darwin-cgbu63` (from `main` @ `c259e5b`, the frozen v2 Villa Rawda site).
Preview: `pnpm install --frozen-lockfile && pnpm build && pnpm start` → http://127.0.0.1:4173/
Nothing was merged, deployed or published. Pages remain `noindex, nofollow`.

## What was delivered

A multi-page, bilingual (EN / AR-RTL) website for the fictional studio Atelier Nawra, built around
the existing v2 Villa Rawda experience rather than replacing it.

| Route (both `/en/` and `/ar/`) | Content |
|---|---|
| `/` | Studio hero (new terrace render), disclosure, studio statement, selected works (3 cards), **signature block for the 3D model**, approach, services, materials (with detail render + swatches), journal, inquiry band |
| `/projects/` | Index with typology (house / pavilion) and status (explorable model / concept study) filters; state in `?type=&status=`, deep-linkable, empty state with reset, cards server-rendered so they work without JS |
| `/projects/villa-rawda/` | The complete v2 page: hero, project + facts, 3D explorer (8 hotspots, cutaway, day/night, keyboard, touch opt-in, no-WebGL fallback), synchronised floor plan from `villa.json`, materials, gallery (now 8 images), related works |
| `/projects/dar-sahel/`, `/projects/bustan-pavilion/` | New concept studies: context, design intent, indicative figures read from the study models (with "no plan published" note), 4-image gallery with lightbox, related works |
| `/studio/` | Imagined practice, four principles, the name, an explicit "what this site does not claim" list |
| `/services/` | Architecture, interiors, landscape & site — scope, deliverables, linked project; anchors `#architecture` `#interiors` `#landscape` |
| `/process/` | Five stages with outputs, FAQ (honest answers about the fiction) |
| `/journal/` + 2 essays | "The courtyard as a climate device", "Five materials, no more" — general principles, no statistics or citations invented |
| `/contact/` | Local **brief planner** (radio/checkbox questions → summary → copy to clipboard; nothing sent or stored), preparation checklist, IYC CTA |
| `/about-this-demo/` | Disclosure: fiction, image provenance, privacy, licences |
| unknown paths | Bilingual branded `404.html` (`global-not-found`) |

Navigation: sticky header with active state (`aria-current`), mobile menu (Esc closes, closes on
navigation), breadcrumbs on all inner pages, 4-column footer sitemap, language switch that keeps
the current page **and hash** (`/en/projects/villa-rawda/#plan` ⇄ `/ar/projects/villa-rawda/#plan`).
Every page has its own title, description, canonical, `hreflang` (en, ar, x-default), OG image
(1200×630 crop of its lead render) and `noindex`. No sitemap on purpose while noindex. All external
links resolve to `https://iyc.global/` (asserted on every route by the tests).

## Preserved from v2

`src/data/villa.json` is untouched and still the single geometry source for the GLB, the plan and
the new terrace/detail renders. Explorer, Scene, FloorPlan, ExperienceProvider and materials code are
unchanged; the v2 test assertions were kept and pointed at the new URL (`/en/` → `/en/projects/villa-rawda/`).
Changes to v2 tests, all due to the new structure: gallery count 6 → 8 (two new images), the IYC
CTA now appears twice per page so the check uses `.first()`, the mobile menu button is now named
"Menu" and the mobile test navigates via the hero "Explore the model" link.

## Images

| Set | Status |
|---|---|
| Villa Rawda v2 (hero day/night, courtyard, living, suite, aerial) | Kept as approved |
| Villa Rawda `terrace`, `detail` | **New**, model-exact, Cycles CPU from `villa.json` |
| Dar Sahel ×4, Bustan Pavilion ×4 | **New**, `blender/build_studies.py`, procedural |
| AVIF for all, per-page OG crops | **New** |

> **Superseded in part (2026-11-30):** four owner-supplied AI-generated editorial images were later
> integrated as separately labelled placements; the renders described here are unchanged. See
> `docs/IMAGE_INTEGRATION_REPORT.md`.

No photographs, stock, AI-generated or third-party assets. An image-generation connector (credit
based) was available in the session; it was not used — paid assets are out of scope, and it could
not keep Villa Rawda consistent with the model. **Visual realism is not complete:** the renders are
coherent concept renders (low-poly vegetation, procedural materials, gradient skies, sparse
interiors), not photo-grade. `docs/IMAGE_BRIEFS.md` specifies the replacement set (subject, camera,
framing, light, file path) and the rules for producing it.

## Quality gates (results)

Run in this cloud session (Linux, 4 vCPU, no GPU; Node 22.23.5, pnpm 10.34.9; system Chrome via
Playwright 1.65.1; WebGL through SwiftShader).

| Gate | Result |
|---|---|
| `pnpm install --frozen-lockfile` | OK, lockfile unchanged, no dependency added or upgraded |
| `pnpm lint` | 0 problems |
| `pnpm typecheck` | 0 errors |
| `pnpm build` | OK — 26 locale pages + language gate + bilingual 404, static export to `out/` (9.1 MB, was 4.7 MB) |
| `pnpm test:e2e` (all 4 projects) | **61 tests: 52 passed, 0 failed, 9 skipped** (4.3 min) |

The 9 skips are by design, not disabled checks: desktop-only tests skipped on `mobile` (route
sweep, 404, nav sweep, keyboard 3D), mobile-only tests skipped on `desktop`/`reduced-motion`, and the
reduced-motion test outside its project. An earlier full run had 5 failures: 4 were my own planner
tests clicking label text that the native input covers (fixed by using the real radio/checkbox
roles); 1 was genuine — mobile menu links were 41.6 px tall, under the 44 px minimum — fixed in CSS.

What the suites verify: every route in both locales loads directly (200, one `h1`, unique title,
canonical, hreflang, noindex, OG image, no 4xx/console errors, all images decode after scrolling,
every external link = iyc.global); every primary nav link with `aria-current` and breadcrumbs in EN
and AR; wordmark → home; language switch keeps page and `#hash`; filters (click, keyboard arrows,
URL state, deep link `?status=study` in Arabic, empty state + reset); study gallery lightbox with
arrow keys / Esc / focus return; related-works and journal navigation; brief planner (summary, copy,
reset, Arabic separators, **zero outbound requests**, no `form[action]`); mobile menu in both locales
(6 links, ≥ 44 px targets, closes on navigation); **no horizontal overflow on all 26 routes at 320,
375 and 412 px** (plus the open menu at 320 px); and all v2 3D checks on the new URL — rooms,
cutaway, plan sync both ways, day/night, keyboard (1–8, N, arrows, Esc), touch opt-in, layout,
north arrow, reduced motion, no-WebGL fallback.

### Budgets

Initial JavaScript (gzip of the `<script src>` files each exported page references):

| Page | v2 baseline | v3 |
|---|---|---|
| Home `/en/` | 190 KiB (home contained the 3D explorer) | **176 KiB** |
| Villa Rawda (explorer page) | 190 KiB (was `/en/`) | 194 KiB (+4 KiB: client router `Link`, header state) |
| Projects / study / journal / contact | — | 176–177 KiB (no 3D code; the explorer is split into its own route) |

The 3D chunk and the 1.6 MB GLB still load only when the explorer nears the viewport (unchanged).

First-load transfer without scrolling, measured with Chrome DevTools protocol against the local
static server (**uncompressed** — that server does not gzip, so JS/CSS/HTML are larger than a real
host would send):

| Page | Images @1440 px | Images @390 px |
|---|---|---|
| Home | 179 KiB | 72 KiB |
| Projects | 73 KiB | 35 KiB |
| Villa Rawda | 131 KiB | 85 KiB |
| Dar Sahel | 56 KiB | 61 KiB |
| Journal article | 75 KiB | 53 KiB |
| Contact | 0 | 0 |

Fonts: 231 KiB (same four self-hosted families as v2). Next.js also prefetches the RSC payloads of
links in view (30–180 KiB uncompressed per page); `prefetch={false}` would trade that for slower
navigation and was left at the default. Images are AVIF with WebP fallback, 800/1600 w, intrinsic
dimensions, lazy except the page's hero (`fetchpriority=high`).

### Visual review

One consolidated pass over desktop and mobile captures in both locales. Fixed from it: home H1 fell
below the fold at 1440×900 (hero image shortened); Arabic home title overlapped the kicker (home
title moved onto paper); mobile menu touch targets; small-text contrast (`--ink-3` #8a7e70 → #6b6052,
3.4:1 → 5.3:1; `--accent` #a45a2a → #954f22, 4.5:1 → 5.3:1 on paper); material detail render was
washed out (re-rendered with lower, raking light).

Final representative captures: `screenshots/final/` (16 images: home, projects, Arabic filtered
index, both studies, the 3D cutaway at night, plan sync, Arabic Villa Rawda, services, an essay,
contact planner, mobile Arabic home, mobile menu, mobile Arabic study, no-WebGL fallback). Test runs
also write a fuller set to `screenshots/v3/` (git-ignored). The older root-level `screenshots/*.png`
are the committed v2 captures and were left unchanged.

## Remaining gaps (genuine)

- **Photo-grade imagery** (see above). Functional readiness ≠ visual/publication readiness.
- Arabic copy was written in-session by the implementer; it reads naturally to me but has **not been
  reviewed by a native editor**.
- Real-GPU performance, real phones, Safari/Firefox and Lighthouse were **not measured**; all browser
  testing is Chromium (system Chrome) with SwiftShader WebGL.
- Six v2 AVIFs are re-encoded from WebP (their lossless sources were not kept).
- The Docker/nginx path and sub-path hosting remain untested (as in v2).
- Before publication: set `SITE_URL`, decide on indexing (then add a sitemap), have the owner approve
  the fiction disclosure wording.
