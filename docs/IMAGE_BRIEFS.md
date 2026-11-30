# Image briefs — photo-grade set (not yet produced)

The site currently ships **procedural concept renders** (Blender, EEVEE for the v2 Villa Rawda set,
Cycles CPU for the v3 additions). They are coherent, original and honestly labelled, but they are
not photo-grade: foliage is low-poly, materials are procedural, there are no people, textiles or
weathering, and the skies are gradients. Visual realism is therefore **not** marked complete.

These briefs describe the set that would replace them. Each image must stay a labelled render of a
fictional concept — never presented as a photograph of a real building, site or client.

## Ground rules for any future set

- **Geometry:** Villa Rawda views must be rendered from `src/data/villa.json` (via
  `blender/build_villa.py` or an export of the same GLB) so walls, openings and the pool match the
  explorable model and the floor plan. Dar Sahel and Bustan Pavilion views must come from
  `blender/build_studies.py` geometry, or be relabelled as "inspiration view" if they diverge.
- **No photos of real places or products**, no stock imagery, no brand catalogues, no identifiable
  people. Any third-party material/vegetation asset needs a verified licence (CC0 preferred), recorded
  in `ASSET_LICENSES.md` with author, source URL and terms.
- **AI image generation** only with the owner's approval of the cost, and only for
  "inspiration / mood" views that are labelled as such; never for model-exact views.
- **Delivery:** 16:10, 2400×1500 PNG (16-bit preferred), graded to a warm, low-contrast daylight
  look; the encoder writes 800/1600 px AVIF + WebP and the OG crop. Keep file names below.

## Villa Rawda (model-exact)

| File (`.renders-raw/`) | Subject | Camera | Light | Notes |
|---|---|---|---|---|
| `hero_day.png` | South-west three-quarter view across the pool terrace | Eye height 1.6 m, 28–32 mm, from plan (−21.5, 23) toward the courtyard | Late afternoon sun, az ≈ 250°, el ≈ 18°, long shadows across paving | Scanned-quality limestone with coursing, real olive trees (photo-scanned or high-poly), dry meadow grass in foreground, soft haze on hills |
| `terrace.png` | Pool edge looking back to the courtyard and timber volume | 1.6 m, 24 mm, pool's east end | Same afternoon light; water with ripples and reflections | Linen loungers with fabric creases, a few personal objects (book, glass) — no people |
| `living.png` | Living pavilion, oak floor, glazing both sides, floating stone stair | 1.5 m, 18–20 mm, from the kitchen end | Morning light through the courtyard glazing, louvre shadow bands | Real furniture detail: linen sofa, wool rug, ceramics; plaster with subtle trowel texture |
| `suite.png` | Principal suite behind the louvres | 1.5 m, 20 mm | Midday, louvre shadows on floor and bed | Bed linen, stone bath glimpsed beyond |
| `detail.png` | Material detail: coursed limestone, oak door, bronze frame | 1.5 m, 50–70 mm, close | Raking sun (el ≈ 12–18°) to bring out stone texture | Weathering at the base, oil sheen on oak |
| `courtyard.png`, `aerial.png`, `hero_night.png` | As the current set | Unchanged cameras | Unchanged | Same upgrades to vegetation and materials |

## Dar Sahel (study)

| File | Subject | Camera | Light | Notes |
|---|---|---|---|---|
| `sahel_hero.png` | The two white volumes on stone terraces, sea visible | From the lower slope or a boat-level viewpoint, 35–50 mm | Late afternoon, warm, long shadows down the slope | Real dry-stone retaining walls, olive rows, umbrella pines; visible sea and horizon |
| `sahel_pool.png` | Vanishing-edge pool meeting the horizon | 1.6 m at the pool's east end, 24 mm | Golden hour | Water with sky reflection; loungers |
| `sahel_living.png` | Lower living room looking out to sea | 1.5 m, 20–24 mm | Soft morning light | Furnished (linen, oak, ceramics), sheer curtains |
| `sahel_dusk.png` | Evening, both levels lit | Same as hero | Blue hour | Warm interiors, pergola glowing |

## Bustan Pavilion (study)

| File | Subject | Camera | Light | Notes |
|---|---|---|---|---|
| `bustan_hero.png` | Five vaults across the orchard lawn | 1.7 m, 28–35 mm on the axis | Afternoon | Citrus trees with fruit (high-poly), gravel forecourt, basin reflection |
| `bustan_interior.png` | Under the vaults, long table | 1.5 m, 18 mm | Dappled light from the orchard | Handmade brick texture, rammed-earth strata, table set for a meal (no people) |
| `bustan_detail.png` | Rammed-earth wall, brick pier, vault springing | 1.5 m, 50 mm | Raking light | Strata with aggregate, brick bond detail |
| `bustan_dusk.png` | Evening on the axis | 1.4 m, 30 mm | Blue hour | Lit vaults reflected in the basin |

## How to produce with the tools in this repository

```bash
# model-exact Villa Rawda stills (Cycles on CPU; EEVEE if a GPU is available)
RENDER_ENGINE=CYCLES blender -b --factory-startup -P blender/build_villa.py -- --render .renders-raw --shots terrace,detail --samples 128
# concept studies
blender -b --factory-startup -P blender/build_studies.py -- --render .renders-raw --samples 128
# grade + encode (ImageMagick 7: omit MAGICK) then AVIF
MAGICK=convert node scripts/encode-renders.mjs && python3 scripts/make-avif.py
```
