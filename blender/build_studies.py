"""
Atelier Nawra concept studies (IYC concept demo, fictional): Dar Sahel and Bustan Pavilion.

Procedural massing + Cycles stills. No external meshes, textures or HDRIs: every surface is a
Principled BSDF driven by Blender's built-in Noise/Wave/Brick nodes. These are concept studies
(no plan data, no GLB): the images are illustrative, not drawings of a buildable design.

  blender -b --factory-startup -P blender/build_studies.py -- --render .renders-raw --shots sahel_hero
  (or with the pip "bpy" module, see README "Assets")

Blender coordinates are used directly: x east, y north, z up (metres).
"""

import math
import os
import random
import sys

import bmesh
import bpy
from mathutils import Vector


def parse_args():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    o = {"render": ".renders-raw", "shots": None, "scale": 1.0, "samples": 0}
    for k, v in zip(argv[::2], argv[1::2]):
        k = k.lstrip("-")
        o[k] = float(v) if k == "scale" else int(v) if k == "samples" else v
    return o


OPTS = parse_args()

# ---------------------------------------------------------------- materials
MATS = {}


def srgb(h):
    h = h.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c) + (1.0,)


def _nodes(m):
    nt = m.node_tree
    return nt, nt.nodes["Principled BSDF"]


def _tex_coord(nt):
    return nt.nodes.new("ShaderNodeTexCoord").outputs["Object"]


def _ramp(nt, fac, a, b):
    r = nt.nodes.new("ShaderNodeValToRGB")
    r.color_ramp.elements[0].color = srgb(a)
    r.color_ramp.elements[1].color = srgb(b)
    nt.links.new(fac, r.inputs["Fac"])
    return r.outputs["Color"]


def _bump(nt, bsdf, height, strength):
    b = nt.nodes.new("ShaderNodeBump")
    b.inputs["Strength"].default_value = strength
    b.inputs["Distance"].default_value = 0.02
    nt.links.new(height, b.inputs["Height"])
    nt.links.new(b.outputs["Normal"], bsdf.inputs["Normal"])


def mat(name, color, rough=0.6, kind="noise", scale=6.0, bump=0.15, c2=None, metal=0.0, transmission=0.0,
        emission=None, alpha=1.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt, b = _nodes(m)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if transmission:
        b.inputs["Transmission Weight"].default_value = transmission
        b.inputs["IOR"].default_value = 1.45
    if emission:
        b.inputs["Emission Color"].default_value = srgb(emission[0])
        b.inputs["Emission Strength"].default_value = emission[1]
    if alpha < 1:
        b.inputs["Alpha"].default_value = alpha
    co = _tex_coord(nt)
    if kind == "flat":
        b.inputs["Base Color"].default_value = srgb(color)
    elif kind == "noise":
        n = nt.nodes.new("ShaderNodeTexNoise")
        n.inputs["Scale"].default_value = scale
        n.inputs["Detail"].default_value = 8
        nt.links.new(co, n.inputs["Vector"])
        nt.links.new(_ramp(nt, n.outputs["Fac"], color, c2 or color), b.inputs["Base Color"])
        _bump(nt, b, n.outputs["Fac"], bump)
    elif kind == "strata":   # rammed earth: horizontal bands + grain
        w = nt.nodes.new("ShaderNodeTexWave")
        w.bands_direction = "Z"
        w.inputs["Scale"].default_value = scale
        w.inputs["Distortion"].default_value = 3.0
        w.inputs["Detail"].default_value = 4.0
        nt.links.new(co, w.inputs["Vector"])
        nt.links.new(_ramp(nt, w.outputs["Fac"], color, c2), b.inputs["Base Color"])
        _bump(nt, b, w.outputs["Fac"], bump)
    elif kind in ("brick", "brick_v"):
        br = nt.nodes.new("ShaderNodeTexBrick")
        if kind == "brick_v":   # vertical faces: courses follow z, bond runs along x + y
            sp = nt.nodes.new("ShaderNodeSeparateXYZ")
            nt.links.new(co, sp.inputs["Vector"])
            ad = nt.nodes.new("ShaderNodeMath")
            nt.links.new(sp.outputs["X"], ad.inputs[0])
            nt.links.new(sp.outputs["Y"], ad.inputs[1])
            cb = nt.nodes.new("ShaderNodeCombineXYZ")
            nt.links.new(ad.outputs["Value"], cb.inputs["X"])
            nt.links.new(sp.outputs["Z"], cb.inputs["Y"])
            co = cb.outputs["Vector"]
        br.inputs["Color1"].default_value = srgb(color)
        br.inputs["Color2"].default_value = srgb(c2)
        br.inputs["Mortar"].default_value = srgb("#cdbfa8")
        br.inputs["Scale"].default_value = scale
        br.inputs["Mortar Size"].default_value = 0.012
        br.inputs["Brick Width"].default_value = 0.5
        br.inputs["Row Height"].default_value = 0.25
        nt.links.new(co, br.inputs["Vector"])
        nt.links.new(br.outputs["Color"], b.inputs["Base Color"])
        _bump(nt, b, br.outputs["Fac"], bump)
    elif kind == "grain":   # timber
        w = nt.nodes.new("ShaderNodeTexWave")
        w.wave_type = "BANDS"
        w.bands_direction = "X"
        w.inputs["Scale"].default_value = scale
        w.inputs["Distortion"].default_value = 6.0
        w.inputs["Detail"].default_value = 3.0
        nt.links.new(co, w.inputs["Vector"])
        nt.links.new(_ramp(nt, w.outputs["Fac"], color, c2), b.inputs["Base Color"])
        _bump(nt, b, w.outputs["Fac"], bump)
    elif kind == "sea":
        b.inputs["Base Color"].default_value = srgb(color)
        n = nt.nodes.new("ShaderNodeTexNoise")
        n.inputs["Scale"].default_value = scale
        n.inputs["Detail"].default_value = 10
        mp = nt.nodes.new("ShaderNodeMapping")
        mp.inputs["Scale"].default_value = (1.0, 5.0, 1.0)
        nt.links.new(co, mp.inputs["Vector"])
        nt.links.new(mp.outputs["Vector"], n.inputs["Vector"])
        _bump(nt, b, n.outputs["Fac"], bump)
    MATS[name] = m
    return m


def build_materials():
    MATS.clear()
    mat("render", "#efe9df", 0.85, "noise", 3.0, 0.08, c2="#e2d9ca")
    mat("limestone", "#d8c6a6", 0.7, "noise", 4.0, 0.25, c2="#c4ad88")
    mat("rubble", "#c9b590", 0.85, "noise", 1.6, 0.9, c2="#9e8763")
    mat("paving", "#e0d2b8", 0.6, "noise", 2.0, 0.1, c2="#d2c09f")
    mat("oak", "#8a6a48", 0.55, "grain", 3.0, 0.05, c2="#6e5236")
    mat("oak_light", "#b48f66", 0.5, "grain", 3.0, 0.05, c2="#9c7a55")
    mat("bronze", "#3b2f25", 0.35, "flat", metal=0.8)
    mat("glass", "#9fb3b6", 0.03, "flat", transmission=1.0)
    mat("glass_dark", "#1c2326", 0.06, "flat")
    mat("water", "#1d6c74", 0.03, "flat", transmission=0.55)
    mat("pool_lining", "#5f9e9a", 0.4, "flat")
    mat("sea", "#1e5a74", 0.06, "sea", 0.6, 0.35)
    mat("earth", "#c3a17e", 0.9, "strata", 2.6, 0.3, c2="#a98763")
    mat("brick", "#b9866a", 0.8, "brick", 4.5, 0.3, c2="#a57358")
    mat("brick_v", "#b9866a", 0.8, "brick_v", 4.5, 0.3, c2="#a57358")
    mat("terracotta", "#c1825d", 0.75, "noise", 8.0, 0.2, c2="#ad6e4c")
    mat("ground", "#a9a072", 0.95, "noise", 0.4, 0.3, c2="#8d8a5c")
    mat("soil", "#9c7f5f", 0.95, "noise", 2.0, 0.4, c2="#836446")
    mat("gravel", "#d7cbb2", 0.95, "noise", 30.0, 0.5, c2="#bfb196")
    mat("foliage", "#5d6b3c", 0.8, "noise", 2.5, 0.6, c2="#4a5631")
    mat("foliage_silver", "#8a9468", 0.8, "noise", 3.0, 0.6, c2="#6f7a50")
    mat("citrus", "#405a2c", 0.6, "noise", 4.0, 0.6, c2="#34492a")
    mat("fruit", "#e08a2a", 0.4, "flat")
    mat("trunk", "#5a4a3a", 0.9, "noise", 8.0, 0.5, c2="#463a2e")
    mat("linen", "#e7dfd2", 0.9, "noise", 20.0, 0.1, c2="#ddd3c3")
    mat("dark_stone", "#4d4741", 0.35, "noise", 6.0, 0.05, c2="#3f3a35")
    mat("hill", "#b6ab84", 0.95, "noise", 0.08, 0.2, c2="#9a9468")
    mat("lamp", "#fff1d6", 0.5, "flat", emission=("#ffd9a0", 0.0))


# ---------------------------------------------------------------- geometry buckets
BUCKETS = {}


def bm_for(mname):
    if mname not in BUCKETS:
        BUCKETS[mname] = bmesh.new()
    return BUCKETS[mname]


def box(m, x0, y0, z0, x1, y1, z1):
    bm = bm_for(m)
    x0, x1 = sorted((x0, x1))
    y0, y1 = sorted((y0, y1))
    z0, z1 = sorted((z0, z1))
    v = [bm.verts.new(p) for p in ((x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0),
                                    (x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1))]
    for f in ((0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)):
        bm.faces.new([v[i] for i in f])


def box_ring(m, outer, hole, z0, z1):
    """Rectangle (x0, y0, x1, y1) minus a rectangular hole, as four boxes."""
    x0, y0, x1, y1 = outer
    hx0, hy0, hx1, hy1 = hole
    box(m, x0, y0, z0, x1, hy0, z1)
    box(m, x0, hy1, z0, x1, y1, z1)
    box(m, x0, hy0, z0, hx0, hy1, z1)
    box(m, hx1, hy0, z0, x1, hy1, z1)


def cyl(m, x, y, z0, z1, r0, r1=None, segs=12):
    bm = bm_for(m)
    r1 = r0 if r1 is None else r1
    lo = [bm.verts.new((x + r0 * math.cos(a), y + r0 * math.sin(a), z0)) for a in
          (i / segs * math.tau for i in range(segs))]
    hi = [bm.verts.new((x + r1 * math.cos(a), y + r1 * math.sin(a), z1)) for a in
          (i / segs * math.tau for i in range(segs))]
    for i in range(segs):
        j = (i + 1) % segs
        bm.faces.new((lo[i], lo[j], hi[j], hi[i]))
    bm.faces.new(list(reversed(lo)))
    bm.faces.new(hi)


def blob(m, x, y, z, rx, ry, rz, subdiv=2, jitter=0.18, seed=0):
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=subdiv, radius=1.0)
    rnd = random.Random(seed)
    for v in bm.verts:
        k = 1 + rnd.uniform(-jitter, jitter)
        v.co = Vector((x + v.co.x * rx * k, y + v.co.y * ry * k, z + v.co.z * rz * k))
    tgt = bm_for(m)
    mp = {v: tgt.verts.new(v.co) for v in bm.verts}
    for f in bm.faces:
        tgt.faces.new([mp[v] for v in f.verts])
    bm.free()


def wall_x(m, x0, x1, y, t, z0, z1, openings=(), glass="glass", frame=True):
    """Wall running along x at plane y (thickness t, centred) with rectangular openings
    [(ox0, ox1, oz0, oz1)], each filled with an inset glass pane and a thin bronze frame."""
    ops = sorted(openings)
    cur = x0
    for ox0, ox1, oz0, oz1 in ops:
        if ox0 > cur:
            box(m, cur, y - t / 2, z0, ox0, y + t / 2, z1)
        if oz0 > z0:
            box(m, ox0, y - t / 2, z0, ox1, y + t / 2, oz0)
        if oz1 < z1:
            box(m, ox0, y - t / 2, oz1, ox1, y + t / 2, z1)
        if glass:
            box(glass, ox0, y - 0.01, oz0, ox1, y + 0.01, oz1)
        if frame:
            f = 0.05
            box("bronze", ox0, y - 0.04, oz0, ox1, y + 0.04, oz0 + f)
            box("bronze", ox0, y - 0.04, oz1 - f, ox1, y + 0.04, oz1)
            box("bronze", ox0, y - 0.04, oz0, ox0 + f, y + 0.04, oz1)
            box("bronze", ox1 - f, y - 0.04, oz0, ox1, y + 0.04, oz1)
            n = max(1, round((ox1 - ox0) / 2.4))
            for k in range(1, n):
                xm = ox0 + (ox1 - ox0) * k / n
                box("bronze", xm - f / 2, y - 0.04, oz0, xm + f / 2, y + 0.04, oz1)
        cur = ox1
    if cur < x1:
        box(m, cur, y - t / 2, z0, x1, y + t / 2, z1)


def wall_y(m, y0, y1, x, t, z0, z1, openings=(), glass="glass"):
    """Same as wall_x for a wall running along y at plane x (built by swapping axes)."""
    ops = sorted(openings)
    cur = y0
    for oy0, oy1, oz0, oz1 in ops:
        if oy0 > cur:
            box(m, x - t / 2, cur, z0, x + t / 2, oy0, z1)
        if oz0 > z0:
            box(m, x - t / 2, oy0, z0, x + t / 2, oy1, oz0)
        if oz1 < z1:
            box(m, x - t / 2, oy0, oz1, x + t / 2, oy1, z1)
        if glass:
            box(glass, x - 0.01, oy0, oz0, x + 0.01, oy1, oz1)
            f = 0.05
            box("bronze", x - 0.04, oy0, oz0, x + 0.04, oy1, oz0 + f)
            box("bronze", x - 0.04, oy0, oz1 - f, x + 0.04, oy1, oz1)
            box("bronze", x - 0.04, oy0, oz0, x + 0.04, oy0 + f, oz1)
            box("bronze", x - 0.04, oy1 - f, oz0, x + 0.04, oy1, oz1)
        cur = oy1
    if cur < y1:
        box(m, x - t / 2, cur, z0, x + t / 2, y1, z1)


def pine(x, y, z, h, seed):
    """Umbrella (stone) pine: leaning trunk + a flattened, lumpy crown."""
    rnd = random.Random(seed)
    lean = rnd.uniform(-0.8, 0.8)
    cyl("trunk", x, y, z, z + h * 0.82, 0.22, 0.14, segs=8)
    for k in range(5):
        a = rnd.uniform(0, math.tau)
        d = rnd.uniform(0.4, 2.2)
        blob("foliage", x + lean + d * math.cos(a), y + d * math.sin(a), z + h + rnd.uniform(-0.3, 0.4),
             rnd.uniform(2.0, 3.0), rnd.uniform(2.0, 3.0), rnd.uniform(0.7, 1.0), subdiv=2, jitter=0.25,
             seed=seed * 10 + k)


def cypress(x, y, z, h, seed):
    cyl("trunk", x, y, z, z + 0.6, 0.12, 0.1, segs=6)
    blob("foliage", x, y, z + h * 0.55, 0.55, 0.55, h * 0.5, subdiv=2, jitter=0.12, seed=seed)


def shrub(x, y, z, r, seed, m="foliage_silver"):
    blob(m, x, y, z + r * 0.4, r, r, r * 0.7, subdiv=2, jitter=0.3, seed=seed)


def citrus(x, y, z, seed):
    rnd = random.Random(seed)
    cyl("trunk", x, y, z, z + 0.9, 0.08, 0.06, segs=6)
    r = rnd.uniform(1.0, 1.3)
    blob("citrus", x, y, z + 0.9 + r * 0.8, r, r, r * 0.9, subdiv=2, jitter=0.2, seed=seed)
    for k in range(9):
        a, e = rnd.uniform(0, math.tau), rnd.uniform(-0.6, 0.9)
        blob("fruit", x + r * 0.98 * math.cos(a) * math.cos(e), y + r * 0.98 * math.sin(a) * math.cos(e),
             z + 0.9 + r * 0.8 + r * 0.88 * math.sin(e), 0.07, 0.07, 0.07, subdiv=1, jitter=0.0)


def olive(x, y, z, h, seed):
    rnd = random.Random(seed)
    cyl("trunk", x, y, z, z + h * 0.45, 0.2, 0.12, segs=7)
    for k in range(4):
        a = rnd.uniform(0, math.tau)
        d = rnd.uniform(0.3, 1.1)
        blob("foliage_silver", x + d * math.cos(a), y + d * math.sin(a), z + h * rnd.uniform(0.6, 0.85),
             rnd.uniform(1.0, 1.5), rnd.uniform(1.0, 1.5), rnd.uniform(0.7, 0.9), subdiv=2, jitter=0.3,
             seed=seed * 7 + k)


def sofa(x, y, z, w, d, rot=False):
    if rot:
        box("linen", x, y, z, x + d, y + w, z + 0.42)
        box("linen", x, y, z, x + 0.22, y + w, z + 0.78)
    else:
        box("linen", x, y, z, x + w, y + d, z + 0.42)
        box("linen", x, y + d - 0.22, z, x + w, y + d, z + 0.78)
    box("oak", x + 0.05, y + 0.05, z - 0.0, x + (d if rot else w) - 0.05, y + (w if rot else d) - 0.05, z + 0.12)


# ---------------------------------------------------------------- Dar Sahel
SAHEL_LEVELS = (0.0, -3.4, -6.8)   # upper house, lower house, pool terrace


def build_sahel():
    A, B, C = SAHEL_LEVELS
    # terraced hillside: three stone-walled platforms (the house sits on the middle ones), then a
    # meadow falling to the shoreline and the sea
    box("hill", -220, 6.0, A - 30, 220, 220, A - 0.02)
    box("hill", -220, -2.0, A - 30, -16.2, 6.0, A - 0.02)
    box("hill", 10.2, -2.0, A - 30, 220, 6.0, A - 0.02)
    box_ring("hill", (-220, -14.3, 220, -2.0), (-14.3, -12.9, 8.3, -7.6), C - 30, C - 0.05)
    box("rubble", -220, -2.35, C - 0.1, -16.2, -1.95, A + 0.15)
    box("rubble", 10.2, -2.35, C - 0.1, 220, -1.95, A + 0.15)
    box("rubble", -220, -14.6, C - 3.6, 220, -14.25, C + 0.1)
    bm = bm_for("hill")
    prof = [(-14.6, C - 3.5), (-30, C - 9), (-55, C - 18), (-85, C - 29), (-120, C - 37), (-170, C - 40.5)]
    rows = [[bm.verts.new((x, y, z + (0 if y > -15 else 1.2 * math.sin(x / 23.0 + y / 17.0))))
             for x in range(-220, 221, 10)] for y, z in prof]
    for r0, r1 in zip(rows, rows[1:]):
        for i in range(len(r0) - 1):
            bm.faces.new((r0[i], r0[i + 1], r1[i + 1], r1[i]))
    box("sea", -3000, -3000, C - 40.6, 3000, -165, C - 40.5)
    # agricultural terraces continuing along the slope beside the house (olive rows)
    for k, x in enumerate(range(-60, 61, 7)):
        if -26 < x < 20:
            continue
        olive(x, -8 + (k % 2) * 2.0, C, 4.2, 60 + k)
        olive(x + 3, 2.0, A, 4.0, 160 + k)

    # upper house (A): long white volume, glazed south, deep roof overhang, entrance court behind
    wall_x("render", -12, 8, 6.0, 0.35, A, A + 3.3,
           openings=[(-10.6, -3.4, A + 0.05, A + 2.85), (-1.8, 6.4, A + 0.05, A + 2.85)])
    wall_x("render", -12, 8, 13.0, 0.35, A, A + 3.3, openings=[(-2.0, 0.0, A, A + 2.6)], glass="glass_dark")
    wall_y("render", 6.0, 13.0, -12.0, 0.35, A, A + 3.3, openings=[(8.0, 11.0, A + 0.9, A + 2.4)])
    wall_y("render", 6.0, 13.0, 8.0, 0.35, A, A + 3.3)
    box("render", -12.8, 4.4, A + 3.3, 8.8, 13.4, A + 3.62)          # roof slab, 1.6 m overhang south
    box("paving", -12, 6, A - 0.02, 8, 13, A + 0.03)                    # floor
    box("oak", -11.6, 4.5, A + 3.18, 8.6, 6.0, A + 3.3)                # oak soffit band under overhang
    # upper terrace = roof of the lower house, with a timber pergola
    box("paving", -16, -2.0, A - 0.05, 10, 6.0, A + 0.02)
    for x in (-15.6, -9.6, -3.6, 2.4, 8.4):
        box("oak", x - 0.12, -1.4, A, x + 0.12, -1.16, A + 2.9)          # posts
    box("oak", -15.8, -1.45, A + 2.9, 8.6, -1.1, A + 3.12)              # beam
    for k in range(52):
        x = -15.6 + k * 0.47
        box("oak_light", x, -1.5, A + 3.12, x + 0.09, 6.0, A + 3.26)    # slats
    box("render", -16, -2.2, A, 10, -1.95, A + 1.05)                    # parapet
    # lower house (B): tucked under the upper terrace, glazed to the pool
    wall_x("render", -16, 10, -2.0, 0.35, B, B + 3.3,
           openings=[(-14.6, -6.2, B + 0.05, B + 2.9), (-5.0, 3.4, B + 0.05, B + 2.9), (4.6, 8.6, B + 0.9, B + 2.6)])
    box("rubble", -16.2, 5.6, B - 0.3, 10.2, 6.4, A)                    # retaining wall (back)
    wall_y("rubble", -2.0, 6.0, -16.0, 0.45, B, A)
    wall_y("rubble", -2.0, 6.0, 10.0, 0.45, B, A)
    box("render", -16.3, -2.25, B + 3.3, 10.3, 6.0, A - 0.05)           # slab
    box("paving", -16, -2, B - 0.02, 10, 6, B + 0.03)
    # lower interior: a living room seen through the glazing
    box("linen", -12.5, 0.4, B + 0.03, -6.5, 3.8, B + 0.05)            # rug
    sofa(-12.0, 2.6, B + 0.05, 4.6, 1.0)
    sofa(-12.6, 0.3, B + 0.05, 2.2, 0.9, rot=True)
    box("dark_stone", -9.8, 0.9, B + 0.05, -8.2, 2.0, B + 0.4)          # low table
    box("oak", -2.6, 1.0, B + 0.70, 0.4, 2.0, B + 0.76)                  # dining table
    for lx in (-2.45, 0.15):
        box("oak", lx, 1.1, B + 0.05, lx + 0.1, 1.9, B + 0.70)
    box("dark_stone", -15.6, 3.0, B + 0.05, -15.2, 5.4, B + 2.2)        # shelf wall
    for k in range(3):
        cyl("lamp", -2.1 + k * 1.0, 1.5, B + 2.35, B + 2.45, 0.16, segs=16)
        cyl("bronze", -2.1 + k * 1.0, 1.5, B + 2.45, B + 3.3, 0.006, segs=6)
    box("render", -16, -2.0, B + 0.0, 10, 5.6, B - 0.3)
    box("render", -16.0, 5.5, B, 10, 5.65, A - 0.1)                    # inner plaster face of back wall

    # pool terrace (C): long infinity-edge pool facing the sea
    box("rubble", -20, -2.6, C - 0.4, 14, -1.9, B)                       # retaining wall under lower house
    box_ring("paving", (-20, -14, 14, -2.0), (-14.3, -12.9, 8.3, -7.6), C - 0.3, C)
    box("pool_lining", -14, -12.4, C - 1.4, 8, -8.0, C - 0.3)
    box("water", -14, -12.4, C - 1.4, 8, -8.0, C - 0.04)
    box("paving", -14.3, -8.0, C - 0.3, 8.3, -7.6, C + 0.02)             # coping (house side)
    box("limestone", -14.3, -12.9, C - 2.2, 8.3, -12.4, C - 0.06)        # vanishing edge wall
    box("render", -20, -14.3, C - 4, 14, -13.9, C)                      # terrace edge
    box("dark_stone", -17.5, -11.5, C, -15.2, -9.0, C + 0.42)           # stone bench
    for k, x in enumerate((-12.0, -10.2)):
        box("oak", x, -6.8, C, x + 0.8, -4.8, C + 0.32)                 # loungers
        box("linen", x + 0.05, -6.75, C + 0.32, x + 0.75, -5.0, C + 0.38)
    # planting
    rnd = random.Random(5)
    pine(-26, -6, C, 9.0, 1)
    pine(17, 9, A, 10.0, 2)
    pine(-24, 18, A, 9.5, 3)
    for k, (x, y) in enumerate(((13, 12), (15.5, 16), (-18, 13.5), (11.5, 18))):
        cypress(x, y, A, rnd.uniform(6, 8), 40 + k)
    for k in range(70):
        x, y = rnd.uniform(-60, 60), rnd.uniform(-70, -17)
        z = C - 3.5 - (-14.6 - y) * (5.5 / 15.4) if y > -30 else C - 9 - (-30 - y) * (9 / 25)
        shrub(x, y, z - 0.25, rnd.uniform(0.6, 1.5), 100 + k, "foliage" if k % 3 else "foliage_silver")
    for k in range(10):
        shrub(-15 + k * 2.6, -1.6, A + 0.02, 0.35, 300 + k)             # planter on parapet
    box("soil", -15.8, -1.9, A, 9.8, -1.3, A + 0.25)


# ---------------------------------------------------------------- Bustan Pavilion
BAYS = 5
BAY = 4.2
DEPTH = 11.0
SPRING = 3.0
RISE = 1.05


def vault(x0, x1, y0, y1, z, rise, thick=0.18, segs=18, m="brick"):
    """Segmental barrel vault spanning x0..x1, running y0..y1, springing at z (plus thickness)."""
    bm = bm_for(m)
    span = x1 - x0
    R = (span ** 2 / 4 + rise ** 2) / (2 * rise)
    cx = (x0 + x1) / 2
    cz = z + rise - R
    a0 = math.asin((span / 2) / R)
    ring = []
    for i in range(segs + 1):
        a = -a0 + 2 * a0 * i / segs
        ring.append((math.sin(a), math.cos(a)))
    def loop(y, r):
        return [bm.verts.new((cx + r * s, y, cz + r * c)) for s, c in ring]
    ia, oa = loop(y0, R), loop(y0, R + thick)
    ib, ob = loop(y1, R), loop(y1, R + thick)
    for i in range(segs):
        bm.faces.new((ia[i], ib[i], ib[i + 1], ia[i + 1]))           # intrados
        bm.faces.new((oa[i], oa[i + 1], ob[i + 1], ob[i]))           # extrados
        bm.faces.new((ia[i], ia[i + 1], oa[i + 1], oa[i]))           # south edge
        bm.faces.new((ib[i], ob[i], ob[i + 1], ib[i + 1]))           # north edge
    bm.faces.new((ia[0], oa[0], ob[0], ib[0]))
    bm.faces.new((ia[-1], ib[-1], ob[-1], oa[-1]))


def build_bustan():
    W = BAYS * BAY
    x0 = -W / 2
    # orchard ground and gravel forecourt
    box("ground", -300, -300, -0.6, 300, 300, -0.02)
    box("gravel", x0 - 6, -13, -0.04, -x0 + 6, -0.5, 0.0)
    box("limestone", x0 - 0.6, -0.6, -0.02, -x0 + 0.6, DEPTH + 0.6, 0.18)   # plinth
    box("paving", x0, 0, 0.17, -x0, DEPTH, 0.2)
    # rammed-earth north wall and two end walls; brick piers carrying the vaults on the south
    box("earth", x0 - 0.5, DEPTH, 0.18, -x0 + 0.5, DEPTH + 0.55, SPRING + 0.2)
    box("earth", x0 - 0.5, 2.6, 0.18, x0, DEPTH, SPRING + 0.2)
    box("earth", -x0, 2.6, 0.18, -x0 + 0.5, DEPTH, SPRING + 0.2)
    for i in range(BAYS + 1):
        x = x0 + i * BAY
        box("brick_v", x - 0.22, -0.3, 0.18, x + 0.22, 0.25, SPRING + 0.2)   # south piers
        box("oak", x - 0.12, DEPTH * 0.5 - 0.12, 0.18, x + 0.12, DEPTH * 0.5 + 0.12, SPRING + 0.2)  # mid posts
        box("oak", x - 0.12, 0.25, SPRING, x + 0.12, DEPTH, SPRING + 0.22)  # tie beams under vault joints
    for i in range(BAYS):
        a, b = x0 + i * BAY, x0 + (i + 1) * BAY
        vault(a, b, -0.3, DEPTH + 0.55, SPRING + 0.2, RISE)
        # south glazing set back under each arch, a pivot door in the middle bay
        box("glass", a + 0.22, 0.6, 0.2, b - 0.22, 0.62, SPRING + 0.2)
        for k in (1, 2):
            xm = a + (b - a) * k / 3
            box("bronze", xm - 0.03, 0.57, 0.2, xm + 0.03, 0.65, SPRING + 0.2)
        box("bronze", a + 0.22, 0.57, SPRING + 0.12, b - 0.22, 0.65, SPRING + 0.2)
        # arched clerestory glass in the vault end (south) — a lunette
        bm = bm_for("glass")
        span = b - a
        R = (span ** 2 / 4 + RISE ** 2) / (2 * RISE)
        cx, cz = (a + b) / 2, SPRING + 0.2 + RISE - R
        a0 = math.asin((span / 2) / R)
        pts = [bm.verts.new((cx + R * math.sin(t), 0.6, cz + R * math.cos(t)))
               for t in (-a0 + 2 * a0 * j / 16 for j in range(17))]
        bm.faces.new(pts)
    # roof edge parapet + spouts
    box("limestone", x0 - 0.5, -0.4, SPRING + 0.2, -x0 + 0.5, -0.3, SPRING + 0.35)
    # interior: long table, benches, a low daybed and a tall cabinet in the rammed earth
    box("oak", -3.6, 5.0, 0.2, 3.6, 6.1, 0.95)
    box("oak", -3.4, 4.3, 0.2, 3.4, 4.65, 0.65)
    box("oak", -3.4, 6.45, 0.2, 3.4, 6.8, 0.65)
    box("linen", x0 + 0.8, 7.6, 0.2, x0 + 3.2, 9.6, 0.62)
    box("oak", -x0 - 3.6, DEPTH - 0.45, 0.2, -x0 - 0.8, DEPTH, 2.6)
    for k in range(5):
        box("lamp", -2.8 + k * 1.4, 5.45, 2.7, -2.6 + k * 1.4, 5.65, 2.8)
        box("bronze", -2.72 + k * 1.4, 5.53, 2.8, -2.68 + k * 1.4, 5.57, SPRING + RISE + 0.1)
    # water basin on the axis, flush with the forecourt, stone rim
    box("limestone", -2.6, -16.5, -0.3, 2.6, -1.6, 0.05)
    box("pool_lining", -2.2, -16.1, -0.5, 2.2, -2.0, -0.02)
    box("water", -2.2, -16.1, -0.5, 2.2, -2.0, 0.02)
    # orchard: citrus rows east and west, olives beyond
    rnd = random.Random(9)
    k = 0
    for gx in range(-6, 7):
        for gy in range(-5, 6):
            x, y = gx * 5.0 + rnd.uniform(-0.4, 0.4), gy * 5.0 + 4 + rnd.uniform(-0.4, 0.4)
            if abs(x) < W / 2 + 8 and -40 < y < DEPTH + 4:
                continue   # pavilion, forecourt and the approach lawn on the axis
            citrus(x, y, 0.0, 500 + k)
            k += 1
    for j in range(40):
        a = rnd.uniform(0, math.tau)
        d = rnd.uniform(40, 110)
        olive(d * math.cos(a), d * math.sin(a) + 20, -0.05, rnd.uniform(4, 6), 700 + j)
    for j, x in enumerate((-15.5, -12.5, 12.5, 15.5)):
        cypress(x, DEPTH + 3.0, 0.0, 8.5, 900 + j)
    for j in range(16):
        shrub(-3.0 + (j % 2) * 6.0, -16 + (j // 2) * 1.8, 0.0, 0.45, 950 + j)


# ---------------------------------------------------------------- scene, light, render
def emit():
    for name, bm in BUCKETS.items():
        me = bpy.data.meshes.new(name)
        bm.to_mesh(me)
        bm.free()
        for p in me.polygons:
            p.use_smooth = name in ("foliage", "foliage_silver", "citrus", "fruit", "hill", "trunk")
        ob = bpy.data.objects.new(name, me)
        ob.data.materials.append(MATS[name])
        bpy.context.scene.collection.objects.link(ob)
    BUCKETS.clear()


def sun_vec(az, el):
    a, e = math.radians(az), math.radians(el)
    return Vector((math.sin(a) * math.cos(e), math.cos(a) * math.cos(e), math.sin(e))).normalized()


def world(night, sun, haze=0.0):
    sc = bpy.context.scene
    w = bpy.data.worlds.new("W")
    sc.world = w
    w.use_nodes = True
    nt = w.node_tree
    bg = nt.nodes["Background"]
    tc = nt.nodes.new("ShaderNodeTexCoord")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    nt.links.new(tc.outputs["Generated"], sep.inputs["Vector"])
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    stops = ([(0.0, "#3b4057"), (0.06, "#2a3149"), (0.5, "#0d1428")] if night else
             [(0.0, "#f4dcb8"), (0.05, "#efe3d0"), (0.2, "#c0d0de"), (0.6, "#7fa1c6")])
    els = ramp.color_ramp.elements
    els[0].position, els[0].color = stops[0][0], srgb(stops[0][1])
    els[1].position, els[1].color = stops[-1][0], srgb(stops[-1][1])
    for p, c in stops[1:-1]:
        e = els.new(p)
        e.color = srgb(c)
    nt.links.new(sep.outputs["Z"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], bg.inputs["Color"])
    bg.inputs["Strength"].default_value = 0.5 if night else 0.85
    L = bpy.data.lights.new("sun", "SUN")
    if night:
        L.energy, L.color, L.angle = 0.15, (0.62, 0.72, 1.0), math.radians(2)
        sv = sun_vec(120, 35)
    else:
        golden = sun[1] < 20
        L.energy = 5.0 if golden else 4.2
        L.color = (1.0, 0.78, 0.58) if golden else (1.0, 0.9, 0.78)
        L.angle = math.radians(1.0)
        sv = sun_vec(*sun)
    o = bpy.data.objects.new("sun", L)
    sc.collection.objects.link(o)
    o.rotation_euler = (-sv).to_track_quat("-Z", "Y").to_euler()


def area(name, energy, loc, size, color=(1.0, 0.74, 0.5), rot=(0, 0, 0)):
    L = bpy.data.lights.new(name, "AREA")
    L.energy = energy
    L.size = size
    L.color = color
    o = bpy.data.objects.new(name, L)
    o.location = loc
    o.rotation_euler = rot
    bpy.context.scene.collection.objects.link(o)


# name: builder, camera pos, target, lens, night, sun (az from north clockwise, elevation), exposure
SHOTS = {
    "sahel_hero": ("sahel", (30, -40, 1.5), (-3, -3, -3.2), 32, False, (250, 14), 0.0),
    "sahel_pool": ("sahel", (11.5, -5.0, -5.1), (-10, -12.5, -6.4), 22, False, (248, 18), 0.05),
    "sahel_living": ("sahel", (2.0, 5.1, -1.85), (-9, -6, -2.7), 22, False, (215, 30), 0.35),
    "sahel_dusk": ("sahel", (-32, -42, 1.0), (-2, -3, -3.0), 32, True, None, 1.0),
    "bustan_hero": ("bustan", (12, -27, 1.7), (-1.0, 4, 2.2), 30, False, (245, 18), 0.0),
    "bustan_interior": ("bustan", (8.8, 1.5, 1.55), (-6, 9.5, 2.5), 18, False, (210, 30), 0.45),
    "bustan_detail": ("bustan", (-17.5, -4.0, 1.6), (-11.0, 3.5, 2.5), 35, False, (240, 22), 0.15),
    "bustan_dusk": ("bustan", (0, -22, 1.4), (0, 4, 2.2), 30, True, None, 0.6),
}


def lights_for(name, night):
    if not night:
        if name == "sahel_living":
            area("bounce", 800, (-3, 1.5, -0.25), 9.0, (1.0, 0.95, 0.88))
        if name == "bustan_interior":
            area("bounce", 1400, (0, 5.5, 3.0), 8.0, (1.0, 0.95, 0.88))
        return
    MATS["lamp"].node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = 30.0
    MATS["water"].node_tree.nodes["Principled BSDF"].inputs["Emission Color"].default_value = srgb("#2a8c86")
    MATS["water"].node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = 0.8
    if name.startswith("sahel"):
        A, B, C = SAHEL_LEVELS
        area("up_in", 2600, (-2, 9.5, A + 3.0), 6.0)
        area("low_in", 3000, (-3, 2.0, B + 3.0), 7.0)
        area("pergola", 900, (-3, 2.0, A + 2.8), 6.0)
    else:
        area("vault", 5200, (0, 5.5, SPRING - 0.1), 10.0)
        area("vault_e", 1800, (8, 5.5, SPRING - 0.1), 4.0)
        area("vault_w", 1800, (-8, 5.5, SPRING - 0.1), 4.0)


def look_at(cam, pos, tgt):
    cam.location = pos
    cam.rotation_euler = (Vector(tgt) - Vector(pos)).to_track_quat("-Z", "Y").to_euler()


def render_shot(name, outdir, scale, samples):
    import time
    builder, pos, tgt, lens, night, sun, exposure = SHOTS[name]
    bpy.ops.wm.read_factory_settings(use_empty=True)
    build_materials()
    random.seed(3)
    (build_sahel if builder == "sahel" else build_bustan)()
    emit()
    world(night, sun)
    lights_for(name, night)
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    cy = sc.cycles
    cy.device = "CPU"
    cy.samples = samples or 128
    cy.use_denoising = True
    cy.max_bounces, cy.diffuse_bounces, cy.glossy_bounces = 6, 3, 2
    cy.transmission_bounces, cy.transparent_max_bounces = 4, 6
    cy.caustics_reflective = cy.caustics_refractive = False
    cy.sample_clamp_indirect = 8.0
    sc.view_settings.view_transform = "AgX"
    sc.view_settings.look = "AgX - Medium High Contrast" if night or "interior" in name or "living" in name else "AgX - High Contrast"
    sc.view_settings.exposure = exposure
    sc.render.resolution_x = int(1920 * scale)
    sc.render.resolution_y = int(1200 * scale)
    sc.render.image_settings.file_format = "PNG"
    cd = bpy.data.cameras.new("cam")
    cd.lens = lens
    cd.clip_end = 5000
    cam = bpy.data.objects.new("cam", cd)
    sc.collection.objects.link(cam)
    look_at(cam, pos, tgt)
    sc.camera = cam
    os.makedirs(outdir, exist_ok=True)
    sc.render.filepath = os.path.join(os.path.abspath(outdir), name + ".png")
    t0 = time.time()
    bpy.ops.render.render(write_still=True)
    print("RENDERED", sc.render.filepath, sc.render.resolution_x, f"{time.time() - t0:.0f}s")


for shot in (OPTS["shots"].split(",") if OPTS["shots"] else list(SHOTS)):
    render_shot(shot, OPTS["render"], OPTS["scale"], OPTS["samples"])
