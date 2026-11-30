"""
Villa Rawda - procedural model + stills (IYC concept demo, fictional).

Everything is generated from src/data/villa.json; no external meshes or textures.

  blender -b --factory-startup -P blender/build_villa.py -- --out public/models/villa.glb
  blender -b --factory-startup -P blender/build_villa.py -- --render public/renders [--shots hero_day,living] [--scale 0.5] [--samples 64]

Coordinate convention: spec plan coords (x east, y south, metres). Blender is Z-up,
so plan (x, y, z) -> Blender (x, -y, z). The glTF exporter's +Y-up conversion then
maps back to three.js (x, z_height, y), i.e. three.js X/Z == plan x/y.
"""

import json
import math
import os
import random
import sys

import bmesh
import bpy
from mathutils import Matrix, Vector, noise

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)


def parse_args():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    opts = {"spec": os.path.join(ROOT, "src", "data", "villa.json"), "out": None, "render": None,
            "shots": None, "scale": 1.0, "samples": 0}
    i = 0
    while i < len(argv):
        k = argv[i].lstrip("-")
        v = argv[i + 1] if i + 1 < len(argv) else None
        if k in ("spec", "out", "render", "shots"):
            opts[k] = v
        elif k == "scale":
            opts[k] = float(v)
        elif k == "samples":
            opts[k] = int(v)
        i += 2
    return opts


OPTS = parse_args()
SPEC = json.load(open(OPTS["spec"]))
LV = SPEC["levels"]
RENDER_MODE = OPTS["render"] is not None
random.seed(7)

# ---------------------------------------------------------------- materials
# name: (base colour sRGB hex, roughness, metallic)
PALETTE = {
    "stone": ("#d9c8ab", 0.85, 0.0),       # warm limestone
    "stone_dark": ("#8c7e6c", 0.7, 0.0),   # honed basalt-like accent
    "paver": ("#cdbb9c", 0.9, 0.0),        # terrace stone
    "plaster": ("#ece5d8", 0.9, 0.0),      # lime plaster
    "roof": ("#c9c0b1", 0.95, 0.0),        # pale roof gravel
    "timber": ("#8a7559", 0.62, 0.0),      # weathered oak cladding (neutral, not orange)
    "timber_floor": ("#b49b7c", 0.5, 0.0), # pale oiled oak boards
    "bronze": ("#4a3a2b", 0.4, 0.8),       # window frames
    "glass": ("#cfdad6", 0.04, 0.0),
    "water": ("#3f7470", 0.05, 0.0),
    "linen": ("#ddd4c4", 0.95, 0.0),
    "rug": ("#b5a58c", 1.0, 0.0),
    "foliage": ("#6f7a56", 0.9, 0.0),      # olive grey-green
    "foliage_light": ("#97a07e", 0.9, 0.0),# silver olive / rosemary
    "foliage_dark": ("#46523a", 0.9, 0.0), # cypress
    "trunk": ("#5a4a3b", 0.9, 0.0),
    "ground": ("#a89c70", 1.0, 0.0),       # dry meadow
    "gravel": ("#cfc3a8", 1.0, 0.0),
    "soil": ("#6d5b47", 1.0, 0.0),
    "lamp": ("#fff1d6", 0.5, 0.0),
    "fabric_dark": ("#5b534a", 1.0, 0.0),  # charcoal wool cushions, throws
    "ceramic": ("#d8cdbd", 0.45, 0.0),     # glazed stoneware pots, vases
    "hill": ("#b3ad92", 1.0, 0.0),         # render-only distant landform (hazy)
}

# materials that carry no texture at runtime: skip UVs to keep the GLB small
NO_UV = {"foliage", "foliage_light", "foliage_dark", "trunk", "linen", "rug", "bronze", "lamp", "glass",
         "soil", "fabric_dark", "ceramic"}
# organic shapes are exported with smooth normals
SMOOTH = {"foliage", "foliage_light", "foliage_dark", "trunk"}


def srgb_to_linear(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def hex_rgba(h):
    h = h.lstrip("#")
    return tuple(srgb_to_linear(int(h[i:i + 2], 16) / 255) for i in (0, 2, 4)) + (1.0,)


MATS = {}


def get_mat(name):
    if name in MATS:
        return MATS[name]
    col, rough, metal = PALETTE[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = hex_rgba(col)
    bsdf.inputs["Roughness"].default_value = rough
    bsdf.inputs["Metallic"].default_value = metal
    if name == "glass":
        bsdf.inputs["Transmission Weight"].default_value = 1.0
        bsdf.inputs["IOR"].default_value = 1.45
        bsdf.inputs["Alpha"].default_value = 0.22
        if hasattr(m, "surface_render_method"):
            m.surface_render_method = "BLENDED"
    if name == "water":
        bsdf.inputs["Transmission Weight"].default_value = 0.6 if RENDER_MODE else 0.0
        bsdf.inputs["IOR"].default_value = 1.33
    if name == "lamp":
        bsdf.inputs["Emission Color"].default_value = hex_rgba(col)
        bsdf.inputs["Emission Strength"].default_value = 0.0
    MATS[name] = m
    return m


# ---------------------------------------------------------------- mesh buckets
BUCKETS = {}


def bucket(group, mat):
    key = (group, mat)
    if key not in BUCKETS:
        BUCKETS[key] = bmesh.new()
    return BUCKETS[key]


def P(x, y, z):
    return Vector((x, -y, z))


def box(group, mat, x0, y0, x1, y1, z0, z1):
    if x1 < x0:
        x0, x1 = x1, x0
    if y1 < y0:
        y0, y1 = y1, y0
    if z1 < z0:
        z0, z1 = z1, z0
    sx, sy, sz = x1 - x0, y1 - y0, z1 - z0
    if sx <= 1e-4 or sy <= 1e-4 or sz <= 1e-4:
        return
    c = P((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)
    m = Matrix.Translation(c) @ Matrix.Diagonal((sx, sy, sz, 1.0))
    bmesh.ops.create_cube(bucket(group, mat), size=1.0, matrix=m)


def cylinder(group, mat, x, y, z0, z1, r0, r1=None, segs=10, tilt=(0.0, 0.0)):
    r1 = r0 if r1 is None else r1
    depth = z1 - z0
    m = (Matrix.Translation(P(x, y, z0)) @ Matrix.Rotation(tilt[0], 4, "X") @ Matrix.Rotation(tilt[1], 4, "Y")
         @ Matrix.Translation((0, 0, depth / 2)))
    bmesh.ops.create_cone(bucket(group, mat), cap_ends=True, cap_tris=False, segments=segs,
                          radius1=r0, radius2=r1, depth=depth, matrix=m)


def blob(group, mat, x, y, z, rx, ry, rz, subdiv=1, jitter=0.0):
    m = Matrix.Translation(P(x, y, z)) @ Matrix.Diagonal((rx, ry, rz, 1.0))
    res = bmesh.ops.create_icosphere(bucket(group, mat), subdivisions=subdiv, radius=1.0, matrix=m)
    if jitter:
        c = P(x, y, z)
        off = Vector((random.uniform(0, 100), random.uniform(0, 100), random.uniform(0, 100)))
        for v in res["verts"]:
            d = v.co - c
            local = Vector((d.x / rx, d.y / ry, d.z / rz))
            n = noise.noise(local * 1.7 + off) + 0.5 * noise.noise(local * 3.4 + off)
            v.co = c + d * (1.0 + jitter * n)


def limb(group, mat, a, b, r0, r1, segs=7):
    """Tapered cylinder from plan point a=(x,y,z) to b."""
    pa, pb = P(*a), P(*b)
    d = pb - pa
    q = d.to_track_quat("Z", "Y")
    m = Matrix.Translation(pa) @ q.to_matrix().to_4x4() @ Matrix.Translation((0, 0, d.length / 2))
    bmesh.ops.create_cone(bucket(group, mat), cap_ends=True, cap_tris=False, segments=segs,
                          radius1=r0, radius2=r1, depth=d.length, matrix=m)


def rect_minus(r, hole):
    """Axis-aligned rect r minus rect hole -> up to 4 rects (hole is clipped to r)."""
    x0, y0, x1, y1 = r
    hx0, hy0, hx1, hy1 = max(hole[0], x0), max(hole[1], y0), min(hole[2], x1), min(hole[3], y1)
    if hx0 >= hx1 or hy0 >= hy1:
        return [r]
    out = []
    if hy0 > y0:
        out.append((x0, y0, x1, hy0))
    if hy1 < y1:
        out.append((x0, hy1, x1, y1))
    if hx0 > x0:
        out.append((x0, max(y0, hy0), hx0, min(y1, hy1)))
    if hx1 < x1:
        out.append((hx1, max(y0, hy0), x1, min(y1, hy1)))
    return out


# ---------------------------------------------------------------- walls
def wall(w):
    lvl = LV[w["level"]]
    z0, h = lvl["floor"], lvl["height"]
    (ax, ay), (bx, by) = w["a"], w["b"]
    horiz = abs(ay - by) < 1e-6
    length = abs(bx - ax) if horiz else abs(by - ay)
    t = w["t"]
    ext = t / 2 if w["mat"] != "plaster" else 0.0
    grp = w["level"]
    mat = w["mat"]

    def seg(s0, s1, za, zb, material=mat, thick=t, off=0.0):
        if s1 - s0 <= 1e-4 or zb - za <= 1e-4:
            return
        if horiz:
            box(grp, material, ax + s0, ay - thick / 2 + off, ax + s1, ay + thick / 2 + off, z0 + za, z0 + zb)
        else:
            box(grp, material, ax - thick / 2 + off, ay + s0, ax + thick / 2 + off, ay + s1, z0 + za, z0 + zb)

    cursor = -ext
    for o in sorted(w.get("openings", []), key=lambda o: o["at"]):
        s0, s1 = o["at"] - o["w"] / 2, o["at"] + o["w"] / 2
        sill, head = o["sill"], min(o["head"], h)
        seg(cursor, s0, 0, h)
        seg(s0, s1, 0, sill)
        seg(s0, s1, head, h)
        fr, fd = 0.06, 0.1
        if o["type"] == "glass":
            seg(s0, s1, sill, head, "glass", 0.03)
            # bronze frame + mullions
            seg(s0, s1, head - fr, head, "bronze", fd)
            seg(s0, s1, sill, sill + fr, "bronze", fd)
            seg(s0, s0 + fr, sill, head, "bronze", fd)
            seg(s1 - fr, s1, sill, head, "bronze", fd)
            n = o.get("mullions", 0)
            for k in range(1, n + 1):
                c = s0 + (s1 - s0) * k / (n + 1)
                seg(c - fr / 2, c + fr / 2, sill, head, "bronze", fd)
            if sill > 0.05:
                # projecting stone sill with a slim shadow line beneath
                seg(s0 - 0.06, s1 + 0.06, sill - 0.05, sill, "stone" if mat != "timber" else "bronze", t + 0.1)
            else:
                seg(s0, s1, 0.0, 0.02, "bronze", fd + 0.02)  # flush threshold
        elif o["type"] == "door":
            seg(s0, s1, 0, head, "timber", 0.08, off=0.08)
            seg(s0, s1, head - fr, head, "bronze", fd)
        cursor = s1
    seg(cursor, length + ext, 0, h)


# ---------------------------------------------------------------- furniture
class Piece:
    """Local frame for one spec footprint: u runs along the length, v from the back edge
    (or the north/west edge when there is no back) towards the front, z from the floor."""

    def __init__(self, f):
        self.f = f
        self.grp = f["level"]
        x0, y0, x1, y1 = f["rect"]
        self.rect = (x0, y0, x1, y1)
        indoor = f["room"] not in ("terrace", "courtyard")
        self.z = LV[f["level"]]["floor"] + (FINISH_LIFT[f["level"]] + 0.025 if indoor else 0.0)
        back = f.get("back")
        if back is None:
            back = "north" if (x1 - x0) >= (y1 - y0) else "west"
        self.back = back
        along_x = back in ("north", "south")
        self.L = (x1 - x0) if along_x else (y1 - y0)
        self.D = (y1 - y0) if along_x else (x1 - x0)

    def xy(self, u, v):
        x0, y0, x1, y1 = self.rect
        return {"north": (x0 + u, y0 + v), "south": (x1 - u, y1 - v),
                "west": (x0 + v, y1 - u), "east": (x1 - v, y0 + u)}[self.back]

    def box(self, mat, u0, u1, v0, v1, z0, z1):
        xa, ya = self.xy(u0, v0)
        xb, yb = self.xy(u1, v1)
        box(self.grp, mat, xa, ya, xb, yb, self.z + z0, self.z + z1)

    def cyl(self, mat, u, v, z0, z1, r0, r1=None, segs=14):
        x, y = self.xy(u, v)
        cylinder(self.grp, mat, x, y, self.z + z0, self.z + z1, r0, r1, segs=segs)

    def blob(self, mat, u, v, z, rx, rz, jitter=0.0):
        x, y = self.xy(u, v)
        blob(self.grp, mat, x, y, self.z + z, rx, rx, rz, subdiv=2, jitter=jitter)


def table_lamp(p, u, v, z):
    p.cyl("ceramic", u, v, z, z + 0.32, 0.07, 0.05)
    p.cyl("lamp", u, v, z + 0.3, z + 0.52, 0.17, 0.13)


def seat(p, mat, h, back_h, arms=True):
    """Upholstered sofa / armchair: timber plinth, cushions, back cushions, arms, throw pillows."""
    L, D = p.L, p.D
    arm = 0.16 if arms and L > 0.8 else 0.0
    p.box("timber", 0.04, L - 0.04, 0.04, D - 0.02, 0.0, 0.08)
    n = max(1, round((L - 2 * arm) / 0.95))
    w = (L - 2 * arm) / n
    for i in range(n):
        a = arm + i * w
        p.box(mat, a + 0.01, a + w - 0.01, 0.2, D, 0.08, h)               # seat cushion
        p.box(mat, a + 0.02, a + w - 0.02, 0.17, 0.36, h, h + back_h * 0.78)  # back cushion
    p.box(mat, 0.0, L, 0.0, 0.18, 0.08, h + back_h)                         # back frame
    if arm:
        p.box(mat, 0.0, arm, 0.0, D, 0.08, h + 0.2)
        p.box(mat, L - arm, L, 0.0, D, 0.08, h + 0.2)
    if L > 1.6:
        p.box("fabric_dark", arm + 0.06, arm + 0.48, 0.34, 0.48, h, h + 0.38)
        p.box("fabric_dark", L - arm - 0.48, L - arm - 0.06, 0.34, 0.48, h, h + 0.38)


def bed(p):
    L, D = p.L, p.D
    p.box("timber", -0.25, L + 0.25, 0.0, 0.09, 0.0, 1.05)                  # headboard panel
    p.box("timber", 0.06, L - 0.06, 0.12, D - 0.08, 0.0, 0.16)              # recessed plinth
    p.box("linen", 0.0, L, 0.09, D, 0.16, 0.42)                             # mattress
    p.box("linen", -0.01, L + 0.01, 0.75, D + 0.01, 0.42, 0.46)             # duvet
    p.box("fabric_dark", -0.03, L + 0.03, D * 0.72, D * 0.86, 0.43, 0.48)   # folded throw
    for a in (0.12, L / 2 + 0.06):
        p.box("linen", a, a + L / 2 - 0.18, 0.14, 0.6, 0.42, 0.58)          # pillows
    for a, b in ((-0.62, -0.12), (L + 0.12, L + 0.62)):
        p.box("timber", a, b, 0.1, 0.55, 0.0, 0.5)                          # bedside tables
        table_lamp(p, (a + b) / 2, 0.3, 0.5)


def bench(p, mat, h, slab_legs=True):
    L, D = p.L, p.D
    p.box(mat, 0.0, L, 0.0, D, h - 0.06, h)
    if slab_legs:
        p.box(mat, 0.12, 0.2, 0.04, D - 0.04, 0.0, h - 0.06)
        p.box(mat, L - 0.2, L - 0.12, 0.04, D - 0.04, 0.0, h - 0.06)


def stool(grp, x, y, z):
    cylinder(grp, "bronze", x, y, z, z + 0.66, 0.025, segs=8)
    cylinder(grp, "bronze", x, y, z, z + 0.02, 0.2, segs=14)
    cylinder(grp, "timber", x, y, z + 0.66, z + 0.72, 0.19, segs=16)


def potted_tree(grp, x, y, z, h=1.8):
    cylinder(grp, "ceramic", x, y, z, z + 0.5, 0.24, 0.3, segs=16)
    cylinder(grp, "soil", x, y, z + 0.44, z + 0.48, 0.27, segs=12)
    limb(grp, "trunk", (x, y, z + 0.45), (x + 0.05, y - 0.04, z + h * 0.6), 0.035, 0.02, segs=6)
    for _ in range(6):
        a = random.uniform(0, math.tau)
        d = random.uniform(0.05, 0.3)
        r = random.uniform(0.2, 0.32)
        blob(grp, random.choice(("foliage", "foliage_light")), x + d * math.cos(a), y + d * math.sin(a),
             z + h * random.uniform(0.62, 0.92), r, r, r * 0.8, subdiv=2, jitter=0.3)


def books(p, u0, u1, v0, v1, z):
    u = u0
    while u < u1 - 0.05:
        if random.random() < 0.12:
            u += random.uniform(0.08, 0.25)
            continue
        w = random.uniform(0.025, 0.06)
        h = random.uniform(0.2, 0.32)
        p.box(random.choice(("linen", "fabric_dark", "rug", "ceramic", "timber", "linen")), u, min(u + w, u1),
              v0 + random.uniform(0.0, 0.04), v1, z, z + h)
        u += w + 0.004


def furnish(f):
    p = Piece(f)
    fid, mat, h = f["id"], f["mat"], f["h"]
    L, D = p.L, p.D
    if fid.startswith(("sofa", "reading", "lounge_s")):
        seat(p, mat, h, 0.42, arms=True)
        if fid == "reading":
            # floor lamp beside the reading chair
            p.cyl("bronze", L + 0.25, 0.25, 0.0, 1.45, 0.015, segs=8)
            p.cyl("bronze", L + 0.25, 0.25, 0.0, 0.03, 0.16, segs=14)
            p.cyl("lamp", L + 0.25, 0.25, 1.32, 1.6, 0.2, 0.16)
    elif fid.startswith("bed"):
        bed(p)
    elif fid == "rug":
        p.box("rug", 0.0, L, 0.0, D, 0.0, h)
        p.box("fabric_dark", 0.08, L - 0.08, 0.08, 0.14, 0.0, h + 0.002)
        p.box("fabric_dark", 0.08, L - 0.08, D - 0.14, D - 0.08, 0.0, h + 0.002)
    elif fid == "lowtable":
        p.box(mat, 0.0, L, 0.0, D, h - 0.07, h)
        p.box(mat, 0.15, L - 0.15, 0.12, D - 0.12, 0.0, h - 0.07)
        p.cyl("ceramic", L * 0.3, D * 0.5, h, h + 0.08, 0.16, 0.2)            # bowl
        p.box("linen", L * 0.6, L * 0.6 + 0.3, D * 0.3, D * 0.3 + 0.22, h, h + 0.05)  # book stack
        p.box("fabric_dark", L * 0.6 + 0.02, L * 0.6 + 0.26, D * 0.3 + 0.02, D * 0.3 + 0.2, h + 0.05, h + 0.09)
    elif fid == "hearth":
        p.box(mat, 0.0, L, 0.0, D, 0.06, h)
        p.box("fabric_dark", 0.05, L - 0.05, 0.05, D - 0.05, 0.0, 0.06)
        p.box("ceramic", L * 0.7, L * 0.7 + 0.5, D / 2 - 0.12, D / 2 + 0.12, h, h + 0.05)
    elif fid == "island":
        p.box(mat, 0.08, L - 0.08, 0.08, D - 0.08, 0.0, 0.1)
        p.box(mat, 0.03, L - 0.03, 0.03, D - 0.03, 0.1, h - 0.04)
        p.box("stone", 0.0, L, 0.0, D + 0.25, h - 0.04, h)                   # limestone top, overhang
        p.box("stone_dark", 0.7, 1.4, 0.2, 0.62, h - 0.035, h + 0.001)        # sink
        for k in range(3):
            x, y = p.xy(0.8 + k * (L - 1.6) / 2, D + 0.55)
            stool(p.grp, x, y, p.z)
        for k in (1, 2):
            x, y = p.xy(L * k / 3, D / 2)
            cylinder(p.grp, "bronze", x, y, p.z + 2.0, LV["L0"]["height"], 0.006, segs=4)
            cylinder(p.grp, "lamp", x, y, p.z + 1.82, p.z + 2.02, 0.14, 0.05, segs=16)
    elif fid == "counter":
        p.box(mat, 0.0, L, 0.0, D, 0.1, h - 0.04)
        p.box("stone_dark", 0.05, L - 0.05, 0.05, D - 0.05, 0.0, 0.1)
        p.box("stone", 0.0, L, 0.0, D + 0.02, h - 0.04, h)
        p.box("stone", 0.0, L, 0.0, 0.02, h, h + 0.6)                          # backsplash
        p.box("timber", 0.4, L - 0.4, 0.0, 0.3, h + 0.85, h + 0.89)           # open shelf
        for k in range(9):
            p.cyl("ceramic", 0.6 + k * 0.55, 0.15, h + 0.89, h + 0.89 + random.uniform(0.1, 0.26), 0.06, segs=12)
        p.box("bronze", L * 0.55, L * 0.55 + 0.7, 0.12, 0.5, h, h + 0.01)      # hob
    elif fid == "dining":
        top = f["top"]
        p.box(mat, 0.0, L, 0.0, D, h - top, h)
        for u in (0.2, L - 0.28):
            p.box(mat, u, u + 0.08, 0.12, D - 0.12, 0.0, h - top)
        p.box(mat, 0.25, L - 0.25, D / 2 - 0.03, D / 2 + 0.03, 0.18, 0.24)    # stretcher
        for k in range(3):
            p.cyl("ceramic", L * (0.3 + 0.2 * k), D / 2, h, h + random.uniform(0.18, 0.3), 0.05, 0.035, segs=12)
    elif fid.startswith("bench"):
        bench(p, mat, h, slab_legs=mat == "timber")
        if mat != "timber":
            p.box(mat, 0.0, L, 0.0, D, 0.06, h - 0.06)
            p.box("stone_dark", 0.06, L - 0.06, 0.06, D - 0.06, 0.0, 0.06)    # shadow plinth
    elif fid == "shelves":
        # library wall: boards, uprights and books (u along the wall, v out from it)
        bays = max(1, round(L / 1.2))
        for k in range(bays + 1):
            u = k * (L - 0.03) / bays
            p.box(mat, u, u + 0.03, 0.0, D, 0.0, h)
        p.box(mat, 0.0, L, 0.0, 0.02, 0.0, h)
        rows = 6
        for r in range(rows + 1):
            z = r * (h - 0.03) / rows
            p.box(mat, 0.0, L, 0.0, D, z, z + 0.03)
            if r < rows:
                for k in range(bays):
                    u0 = k * (L - 0.03) / bays + 0.04
                    books(p, u0, u0 + (L - 0.03) / bays - 0.05, 0.08, D - 0.06, z + 0.03)
    elif fid == "desk":
        top = f["top"]
        p.box(mat, 0.0, L, 0.0, D, h - top, h)
        p.box(mat, 0.12, 0.18, 0.05, D - 0.05, 0.0, h - top)
        p.box(mat, L - 0.18, L - 0.12, 0.05, D - 0.05, 0.0, h - top)
        p.box("fabric_dark", L * 0.55, L * 0.55 + 0.32, 0.12, 0.36, h, h + 0.04)
        p.box("linen", L * 0.2, L * 0.2 + 0.4, 0.15, 0.45, h, h + 0.012)
        table_lamp(p, L - 0.25, 0.2, h)
        # task chair
        p.box("fabric_dark", L / 2 - 0.25, L / 2 + 0.25, D + 0.25, D + 0.72, 0.42, 0.48)
        p.box("fabric_dark", L / 2 - 0.25, L / 2 + 0.25, D + 0.66, D + 0.72, 0.48, 0.95)
        p.cyl("bronze", L / 2, D + 0.48, 0.0, 0.42, 0.025, segs=8)
        p.cyl("bronze", L / 2, D + 0.48, 0.0, 0.03, 0.28, segs=14)
    elif fid == "console":
        p.box(mat, 0.0, L, 0.0, D, h - 0.05, h)
        p.box(mat, 0.0, L, 0.0, 0.05, 0.0, h - 0.05)
        p.box(mat, 0.0, L, D - 0.05, D, 0.0, h - 0.05)
        p.cyl("ceramic", L * 0.3, D / 2, h, h + 0.42, 0.09, 0.05)
        p.cyl("stone_dark", L * 0.7, D / 2, h, h + 0.08, 0.14, 0.17)
    elif fid == "plinth":
        p.box(mat, 0.0, L, 0.0, D, 0.0, h)
        p.blob("stone_dark", L / 2, D / 2, h + 0.38, 0.22, 0.38, jitter=0.12)
    elif fid == "bath":
        p.box(mat, 0.0, L, 0.0, D, 0.0, 0.12)
        p.box(mat, 0.0, L, 0.0, 0.1, 0.12, h)
        p.box(mat, 0.0, L, D - 0.1, D, 0.12, h)
        p.box(mat, 0.0, 0.1, 0.1, D - 0.1, 0.12, h)
        p.box(mat, L - 0.1, L, 0.1, D - 0.1, 0.12, h)
        p.box("water", 0.1, L - 0.1, 0.1, D - 0.1, 0.12, h - 0.12)
    elif fid == "vanity":
        p.box(mat, 0.0, L, 0.0, D, 0.12, h)
        p.box("ceramic", L * 0.2, L * 0.45, 0.12, D - 0.12, h, h + 0.12)
        p.box("ceramic", L * 0.55, L * 0.8, 0.12, D - 0.12, h, h + 0.12)
        p.box("bronze", L * 0.1, L * 0.9, -0.02, 0.0, h + 0.3, h + 1.35)      # mirror frame on wall
    elif fid.startswith("lounger"):
        # terrace sun lounger: slatted frame, cushion, raised back toward the south
        p.box(mat, 0.05, L - 0.05, 0.05, D - 0.05, 0.08, h - 0.08)
        for u in (0.08, L - 0.14):
            p.box(mat, u, u + 0.06, 0.04, D - 0.04, 0.0, 0.08)
        p.box("linen", 0.02, L - 0.02, 0.02, D - 0.02, h - 0.08, h)
        x0, y0, x1, y1 = f["rect"]
        box(p.grp, "linen", x0 + 0.02, y1 - 0.62, x1 - 0.02, y1 - 0.02, p.z + h, p.z + h + 0.28)
    else:
        box(p.grp, mat, *f["rect"], p.z, p.z + h)


def furnishing_extras():
    """Small loose items not in the spec (they stay inside their rooms)."""
    z0 = LV["L0"]["floor"] + 0.025
    z1 = LV["L1"]["floor"] + FINISH_LIFT["L1"] + 0.025
    potted_tree("L0", 6.3, -10.3, z0, 2.0)
    potted_tree("L0", -6.3, -3.9, z0, 1.7)
    potted_tree("L0", -9.6, 4.3, z0, 2.1)
    potted_tree("L1", 4.3, -11.3, z1, 1.6)
    potted_tree("L0", 14.3, 4.3, z0, 1.5)
    # parasol + side table on the terrace by the loungers
    cylinder("L0", "bronze", 7.5, 7.6, 0.0, 2.35, 0.03, segs=8)
    cylinder("L0", "linen", 7.5, 7.6, 2.2, 2.42, 1.45, 0.12, segs=24)
    cylinder("L0", "ceramic", 7.5, 9.4, 0.0, 0.42, 0.22, 0.2, segs=16)


# ---------------------------------------------------------------- building
# the upper floor finish sits above the lower roof's gravel layer (roof top + 0.03)
FINISH_LIFT = {"L0": 0.0, "L1": 0.035}
_sx0, _sy0, _sx1, _sy1 = next(r for r in SPEC["rooms"] if r["id"] == "suite")["rect"]
UPPER_SLAB = (_sx0 - 0.15, _sy0 - 0.15, _sx1 + 0.15, _sy1 + 0.15)


def build_building():
    pl = SPEC["plinth"]
    pool = SPEC["pool"]["rect"]
    # plinth (terrace stone) with pool cut-out
    for r in rect_minus((pl["x0"], pl["y0"], pl["x1"], pl["y1"]), pool):
        box("site", "paver", r[0], r[1], r[2], r[3], -pl["depth"], 0.0)
    # pool basin, coping, water
    px0, py0, px1, py1 = pool
    d = SPEC["pool"]["depth"] + 0.9
    box("site", "stone_dark", px0, py0, px1, py1, -d, -d + 0.1)
    for r in rect_minus((px0 - 0.25, py0 - 0.25, px1 + 0.25, py1 + 0.25), pool):
        box("site", "stone", r[0], r[1], r[2], r[3], -d, 0.035)
    box("site", "water", px0, py0, px1, py1, -d, -0.1)
    # rill (water channel) from courtyard into pool
    rx0, ry0, rx1, ry1 = SPEC["rill"]["rect"]
    box("site", "stone_dark", rx0 - 0.12, ry0 - 0.12, rx1 + 0.12, ry1, 0.0, 0.04)
    box("site", "water", rx0, ry0, rx1, ry1, 0.0, 0.045)
    # plinth steps at the west entry and down to the meadow on the south
    for i in range(3):
        box("site", "paver", pl["x0"] - 0.45 * (i + 1), -0.6, pl["x0"] - 0.45 * i, 2.6,
            -pl["depth"], -pl["depth"] + 0.15 * (2 - i))
    for i in range(3):
        box("site", "paver", -3, pl["y1"] + 0.45 * i, 3, pl["y1"] + 0.45 * (i + 1),
            -pl["depth"], -pl["depth"] + 0.15 * (2 - i))
    # planting beds
    for b in SPEC["beds"]:
        x0, y0, x1, y1 = b["rect"]
        for r in rect_minus((x0, y0, x1, y1), (x0 + 0.15, y0 + 0.15, x1 - 0.15, y1 - 0.15)):
            box("site", "stone", r[0], r[1], r[2], r[3], 0.0, 0.42)
        box("site", "soil", x0 + 0.15, y0 + 0.15, x1 - 0.15, y1 - 0.15, 0.0, 0.36)
        # clipped mounds with ornamental grass between them (kept clear of tree trunks)
        n = max(3, int((x1 - x0) * (y1 - y0) / 2.6))
        for i in range(n):
            sx = random.uniform(x0 + 0.6, x1 - 0.6)
            sy = random.uniform(y0 + 0.6, y1 - 0.6)
            if any(math.hypot(sx - t["x"], sy - t["y"]) < 0.8 for t in SPEC["trees"]):
                continue
            if i % 3 == 2:
                grass(sx, sy, 0.36, random.uniform(0.55, 0.8))
            else:
                shrub(sx, sy, 0.3, random.uniform(0.4, 0.6), "foliage_light" if i % 2 else "foliage")

    # interior floor finishes
    for room in SPEC["rooms"]:
        if room["kind"] != "interior":
            continue
        x0, y0, x1, y1 = room["rect"]
        f = LV[room["level"]]["floor"]
        mat = {"timber": "timber_floor", "stone": "stone", "paver": "paver"}[room["floor"]]
        z0 = f + FINISH_LIFT[room["level"]]
        box(room["level"], mat, x0, y0, x1, y1, z0, z0 + 0.025)

    # upper-level slab (cantilevers north over the meadow)
    box("L1", "plaster", *UPPER_SLAB, LV["L0"]["height"], LV["L1"]["floor"])

    for w in SPEC["walls"]:
        wall(w)

    # roofs: limestone fascia slab, timber soffit, pale roof finish
    for r in SPEC["roofs"]:
        lvl = LV[r["level"]]
        z0 = lvl["floor"] + lvl["height"]
        z1 = z0 + lvl["roof"]
        x0, y0, x1, y1 = r["rect"]
        g = "roof" + r["level"]
        # fascia slab, recessed shadow reveal, timber soffit
        box(g, "stone", x0, y0, x1, y1, z0 + 0.1, z1)
        box(g, "stone_dark", x0 + 0.05, y0 + 0.05, x1 - 0.05, y1 - 0.05, z0 + 0.04, z0 + 0.1)
        box(g, "timber", x0 + 0.02, y0 + 0.02, x1 - 0.02, y1 - 0.02, z0 - 0.02, z0 + 0.04)
        # pale gravel field inside a crisp limestone coping upstand; the coping stops where the
        # upper-level slab sits on this roof
        box(g, "roof", x0 + 0.28, y0 + 0.28, x1 - 0.28, y1 - 0.28, z1, z1 + 0.03)
        ring = rect_minus((x0, y0, x1, y1), (x0 + 0.28, y0 + 0.28, x1 - 0.28, y1 - 0.28))
        if r["level"] == "L0":
            ring = [q for piece in ring for q in rect_minus(piece, UPPER_SLAB)]
        for q in ring:
            box(g, "stone", q[0], q[1], q[2], q[3], z1, z1 + 0.1)
            box(g, "bronze", q[0], q[1], q[2], q[3], z1 + 0.1, z1 + 0.115)  # metal capping

    # courtyard pergola (timber slats casting striped shade)
    pg = SPEC["pergola"]
    x0, y0, x1, y1 = pg["rect"]
    z = pg["z"]
    x = x0
    while x + pg["slat"] <= x1 + 1e-6:
        box("roofL0", "timber", x, y0, x + pg["slat"], y1, z, z + 0.24)
        x += pg["slat"] + pg["gap"]
    box("roofL0", "timber", x0, y1 - 0.18, x1, y1, z - 0.18, z)

    # louvre screens
    for lv in SPEC["louvres"]:
        f = LV[lv["level"]]["floor"]
        (ax, ay), (bx, _) = lv["a"], lv["b"]
        x = ax
        while x + lv["fin"] <= bx + 1e-6:
            box(lv["level"], "timber", x, ay - lv["depth"] / 2, x + lv["fin"], ay + lv["depth"] / 2, f + lv["z0"], f + lv["z1"])
            x += lv["fin"] + lv["gap"]
        box(lv["level"], "timber", ax, ay - 0.12, bx, ay + 0.12, f + lv["z1"], f + lv["z1"] + 0.1)

    # floating stone stair
    st = SPEC["stair"]
    x0, y0, x1, y1 = st["rect"]
    n = st["steps"]
    run = (y1 - y0) / n
    for i in range(n):
        ztop = st["rise"] * (i + 1) / n
        yy0 = y0 + i * run if st["dir"] == "south" else y1 - (i + 1) * run
        box("L0", "stone", x0, yy0, x1, yy0 + run + 0.02, ztop - 0.09, ztop)

    # furniture: detailed pieces inside each spec footprint (plan + areas unchanged)
    for f in SPEC["furniture"]:
        furnish(f)
    furnishing_extras()

    # night fixtures (emissive; switched on by the site's night mode)
    box("L0", "lamp", 9.9, -5.15, 12.5, -5.05, 2.35, 2.4)              # dining linear pendant
    box("L0", "lamp", -11.4, -7.05, -10.0, -6.95, 2.2, 2.25)           # study desk light
    cylinder("L0", "lamp", -11.2, 2.8, 1.0, 1.06, 0.18, segs=12)        # entry plinth uplight
    for x in (-4.5, 0.0, 4.5):                                          # courtyard soffit downlights
        box("roofL0", "lamp", x - 0.6, -2.7, x + 0.6, -2.62, 3.33, 3.36)
    box("L1", "lamp", 0.5, -10.6, 2.3, -10.5, LV["L1"]["floor"] + 1.3, LV["L1"]["floor"] + 1.34)


# ---------------------------------------------------------------- landscape
def olive(x, y, r, h, z0=0.0):
    """Multi-stemmed olive: gnarled trunk splitting into 3 leaders, each carrying a loose
    cluster of jittered leaf masses (irregular silhouette with sky gaps)."""
    th = h * 0.3
    base = (x, y, z0 - 0.05)
    lean = random.uniform(0, math.tau)
    knot = (x + 0.25 * math.cos(lean), y + 0.25 * math.sin(lean), z0 + th)
    limb("site", "trunk", base, knot, 0.24, 0.17, segs=8)
    blob("site", "trunk", base[0], base[1], z0 + 0.15, 0.32, 0.32, 0.3, subdiv=1, jitter=0.35)
    leaders = 3 if r > 1.6 else 2
    for k in range(leaders):
        a = lean + k * math.tau / leaders + random.uniform(-0.4, 0.4)
        d = r * random.uniform(0.38, 0.55)
        mid = (knot[0] + d * 0.45 * math.cos(a), knot[1] + d * 0.45 * math.sin(a), z0 + th + (h - th) * 0.3)
        tip = (knot[0] + d * math.cos(a), knot[1] + d * math.sin(a), z0 + th + (h - th) * random.uniform(0.5, 0.62))
        limb("site", "trunk", knot, mid, 0.13, 0.09, segs=7)
        limb("site", "trunk", mid, tip, 0.09, 0.04, segs=6)
        # dense core mass + many small leaf clusters for a fine, broken silhouette
        s_ = r * 0.3
        blob("site", "foliage", tip[0], tip[1], tip[2] + 0.2, s_, s_, s_ * 0.6, subdiv=2, jitter=0.3)
        for _ in range(13):
            aa = random.uniform(0, math.tau)
            dd = random.uniform(r * 0.12, r * 0.5)
            s_ = r * random.uniform(0.13, 0.22)
            blob("site", "foliage_light" if random.random() < 0.35 else "foliage",
                 tip[0] + dd * math.cos(aa), tip[1] + dd * math.sin(aa), tip[2] + random.uniform(-0.35, 0.65),
                 s_, s_ * random.uniform(0.85, 1.1), s_ * 0.7, subdiv=1, jitter=0.35)
    # crown top
    for _ in range(4):
        aa = random.uniform(0, math.tau)
        dd = random.uniform(0.0, r * 0.3)
        s_ = r * random.uniform(0.26, 0.34)
        blob("site", "foliage", knot[0] + dd * math.cos(aa), knot[1] + dd * math.sin(aa),
             z0 + h - s_ * 0.6 - random.uniform(0, 0.3), s_, s_, s_ * 0.6, subdiv=2, jitter=0.3)


def cypress(x, y, r, h, z0):
    limb("site", "trunk", (x, y, z0 - 0.05), (x, y, z0 + 1.0), 0.13, 0.1, segs=6)
    n = max(6, int(h / 0.75))
    for i in range(n):
        t = i / (n - 1)
        zz = z0 + 0.7 + t * (h - 1.1)
        rr = r * (0.82 + 0.25 * math.sin(math.pi * min(1.0, t * 1.4))) * (1.0 - 0.78 * t ** 2.2)
        blob("site", "foliage_dark", x + random.uniform(-0.06, 0.06), y + random.uniform(-0.06, 0.06), zz,
             rr, rr, max(0.5, h / n * 1.1), subdiv=2, jitter=0.22)
    cylinder("site", "foliage_dark", x, y, z0 + h - 0.6, z0 + h + 0.25, r * 0.22, 0.02, segs=8)


def shrub(x, y, z, r, mat="foliage", grp="site"):
    """Clipped Mediterranean shrub: 2-3 overlapping smooth masses."""
    for _ in range(random.randint(2, 3)):
        a = random.uniform(0, math.tau)
        d = r * random.uniform(0.1, 0.45)
        rr = r * random.uniform(0.55, 0.8)
        blob(grp, mat, x + d * math.cos(a), y + d * math.sin(a), z + rr * 0.45, rr, rr, rr * 0.72, subdiv=2, jitter=0.25)


def grass(x, y, z, h=0.7):
    """Ornamental grass tuft: a fan of thin blades."""
    for _ in range(7):
        a = random.uniform(0, math.tau)
        lean = random.uniform(0.1, 0.35)
        limb("site", "foliage_light", (x, y, z), (x + lean * math.cos(a), y + lean * math.sin(a), z + h * random.uniform(0.75, 1.0)),
             0.035, 0.004, segs=4)


def build_landscape():
    s = SPEC["site"]
    ground_z = -SPEC["plinth"]["depth"]
    box("site", "ground", s["x0"], s["y0"], s["x1"], s["y1"], ground_z - 0.3, ground_z)
    box("site", "gravel", -19, -15, 19, 18, ground_z, ground_z + 0.015)
    # stepping-stone approach path
    for p in SPEC["path"]:
        x0, y0, x1, y1 = p["rect"]
        x = x0
        while x < x1 - 0.5:
            box("site", "paver", x, y0, x + 1.1, y1, ground_z, ground_z + 0.05)
            x += 1.45
    for t in SPEC["trees"]:
        z0 = 0.0 if abs(t["x"]) < 15.6 and -11.6 < t["y"] < 14.4 else ground_z
        if t["kind"] == "olive":
            olive(t["x"], t["y"], t["r"], t["h"], z0)
        else:
            cypress(t["x"], t["y"], t["r"], t["h"], z0)
    # restrained meadow planting: loose drifts of rosemary/lentisk mounds, kept clear of the house and path
    for _ in range(46):
        x = random.uniform(s["x0"] + 3, s["x1"] - 3)
        y = random.uniform(s["y0"] + 3, s["y1"] - 3)
        if -20 < x < 20 and -16 < y < 19:
            continue
        shrub(x, y, ground_z, random.uniform(0.45, 1.0), "foliage_light" if random.random() < 0.45 else "foliage")
    # a clipped hedge line along the north boundary wall
    x = -29.0
    while x < 29.5:
        shrub(x, -23.0, ground_z, random.uniform(0.7, 0.85), "foliage_dark")
        x += random.uniform(1.0, 1.3)
    # dry-stone boundary wall to the north
    box("site", "stone", -30, -24.4, 30, -23.8, ground_z, ground_z + 0.9)


# ---------------------------------------------------------------- emit objects
def box_uvs(bm):
    uv = bm.loops.layers.uv.new("UVMap")
    for f in bm.faces:
        n = f.normal
        ax = max(range(3), key=lambda i: abs(n[i]))
        for loop in f.loops:
            c = loop.vert.co
            if ax == 0:
                loop[uv].uv = (c.y, c.z)
            elif ax == 1:
                loop[uv].uv = (c.x, c.z)
            else:
                loop[uv].uv = (c.x, c.y)


def emit():
    coll = bpy.context.scene.collection
    objs = []
    skip = set(filter(None, os.environ.get("DBG_SKIP", "").split(",")))
    for (group, mat), bm in sorted(BUCKETS.items()):
        if mat in skip or group in skip:
            continue
        bm.normal_update()
        if mat in SMOOTH and not os.environ.get("DBG_FLAT"):
            for f in bm.faces:
                f.smooth = True
        if mat not in NO_UV or RENDER_MODE:
            box_uvs(bm)
        me = bpy.data.meshes.new(f"{group}__{mat}")
        bm.to_mesh(me)
        bm.free()
        me.materials.append(get_mat(mat))
        ob = bpy.data.objects.new(f"{group}__{mat}", me)
        coll.objects.link(ob)
        objs.append(ob)
    return objs


def reset_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


# ---------------------------------------------------------------- export
def export_glb(path):
    os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
    for ob in bpy.context.scene.objects:
        ob.select_set(ob.type == "MESH")
    bpy.ops.export_scene.gltf(
        filepath=os.path.abspath(path), export_format="GLB", use_selection=True, export_apply=True,
        export_yup=True, export_texcoords=True, export_normals=True, export_materials="EXPORT",
        export_cameras=False, export_lights=False, export_extras=False,
        export_draco_mesh_compression_enable=False,
    )
    print("EXPORTED", path, os.path.getsize(path))


# ---------------------------------------------------------------- render
# name: camera plan pos, target, lens mm, night?, sun (azimuth deg from north clockwise, elevation deg), exposure
SHOTS = {
    "hero_day": ((-21.5, 23.0, 3.2), (0.5, -1.0, 2.0), 29, False, (252, 19), 0.15),
    "hero_night": ((-21.5, 23.0, 3.2), (0.5, -1.0, 2.0), 29, True, None, 0.3),
    "courtyard": ((1.5, 10.5, 1.55), (-1.0, -6.0, 2.2), 22, False, (235, 30), 0.0),
    "living": ((5.6, -3.9, 1.5), (-4.5, -9.0, 1.35), 18, False, (205, 30), 0.1),
    "suite": ((4.3, -4.1, 5.3), (-1.5, -10.5, 4.95), 18, False, (200, 34), -0.35),
    "aerial": ((33, 30, 27), (0, 0.5, 0), 40, False, (240, 32), 0.0),
    # v3 additions (rendered with RENDER_ENGINE=CYCLES): pool edge at eye height, and a raking-light
    # material detail of the pergola, limestone coursing and the suite's timber louvres
    "terrace": ((10.5, 15.5, 1.6), (-6.0, 4.5, 2.0), 24, False, (250, 16), 0.1),
    "detail": ((-19.5, 4.2, 1.6), (-15.0, 0.2, 1.9), 40, False, (250, 13), -0.45),
}


# shots rendered without EEVEE ray tracing (none by default; kept as an escape hatch)
INTERIOR_SHOTS = set(filter(None, os.environ.get("EEVEE_NO_RT_SHOTS", "").split(",")))


def sun_vector(az, el):
    """Unit vector towards the sun in Blender space (plan y points south, Blender y north)."""
    a, e = math.radians(az), math.radians(el)
    return Vector((math.sin(a) * math.cos(e), math.cos(a) * math.cos(e), math.sin(e))).normalized()


def look_at(cam, pos, target):
    cam.location = P(*pos)
    d = P(*target) - P(*pos)
    cam.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()


def build_context(trees=True):
    """Render-only surroundings so the horizon is not an empty plane: wide meadow, distant
    hazy hills and a few olive groves. Not part of the GLB."""
    gz = -SPEC["plinth"]["depth"]
    if not trees:
        # interiors: with the 840 m context ground the sun's shadow clipmap grows until the iGPU
        # gives up and the frame comes back empty; the site meadow is enough through the glazing
        return
    box("ctx", "ground", -420, -420, 420, 420, gz - 0.6, gz - 0.31)
    rnd = random.Random(11)
    for k in range(26):
        a = k / 26 * math.tau + rnd.uniform(-0.08, 0.08)
        d = rnd.uniform(230, 330)
        blob("ctx", "hill", d * math.cos(a), d * math.sin(a), gz - 8, rnd.uniform(60, 110), rnd.uniform(60, 110),
             rnd.uniform(12, 26), subdiv=3, jitter=0.12)
    # distant groves only for exterior shots: in the enclosed interiors they overflow EEVEE's
    # shadow pool on this iGPU and the frame comes back empty
    for _ in range(70 if trees else 0):
        a = rnd.uniform(0, math.tau)
        d = rnd.uniform(55, 150)
        x, y = d * math.cos(a), d * math.sin(a)
        r = rnd.uniform(1.6, 2.6)
        blob("ctx", "foliage", x, y, gz + r * 0.9, r, r, r * 0.65, subdiv=2, jitter=0.3)
        cylinder("ctx", "trunk", x, y, gz, gz + r * 0.8, 0.16, 0.1, segs=6)
    # meadow grass tufts in the hero foreground (outside the gravel apron)
    for _ in range(420 if trees else 0):
        x, y = rnd.uniform(-34, 4), rnd.uniform(18.5, 36)
        if rnd.random() < 0.5:
            grass(x, y, gz, rnd.uniform(0.25, 0.5))
        else:
            r = rnd.uniform(0.12, 0.28)
            blob("ctx", "foliage" if rnd.random() < 0.6 else "foliage_light", x, y, gz + r * 0.2, r, r, r * 0.6,
                 subdiv=1, jitter=0.3)


def _uv(nt):
    n = nt.nodes.new("ShaderNodeUVMap")
    n.uv_map = "UVMap"
    return n


def _mix(nt, a, b, fac, blend="MULTIPLY"):
    m = nt.nodes.new("ShaderNodeMix")
    m.data_type = "RGBA"
    m.blend_type = blend
    m.inputs[0].default_value = fac
    nt.links.new(a, m.inputs[6])
    nt.links.new(b, m.inputs[7])
    return m.outputs[2]


def _noise_ramp(nt, vec, scale, lo, hi, detail=6.0, rough=0.6):
    tex = nt.nodes.new("ShaderNodeTexNoise")
    tex.inputs["Scale"].default_value = scale
    tex.inputs["Detail"].default_value = detail
    tex.inputs["Roughness"].default_value = rough
    nt.links.new(vec, tex.inputs["Vector"])
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.3
    ramp.color_ramp.elements[1].position = 0.7
    ramp.color_ramp.elements[0].color = hex_rgba(lo)
    ramp.color_ramp.elements[1].color = hex_rgba(hi)
    nt.links.new(tex.outputs["Fac"], ramp.inputs["Fac"])
    return ramp.outputs["Color"], tex.outputs["Fac"]


def _bump(nt, bsdf, height, strength, distance=0.02, invert=False):
    bp = nt.nodes.new("ShaderNodeBump")
    bp.inputs["Strength"].default_value = strength
    bp.inputs["Distance"].default_value = distance
    bp.invert = invert
    nt.links.new(height, bp.inputs["Height"])
    nt.links.new(bp.outputs["Normal"], bsdf.inputs["Normal"])
    return bp


def _units(nt, rotate=False):
    """UVs are world-space metres; optional 90 degree turn for vertical boards."""
    uv = _uv(nt)
    if not rotate:
        return uv.outputs["UV"]
    mp = nt.nodes.new("ShaderNodeMapping")
    mp.inputs["Rotation"].default_value = (0, 0, math.pi / 2)
    nt.links.new(uv.outputs["UV"], mp.inputs["Vector"])
    return mp.outputs["Vector"]


def _coursed(name, c1, c2, mortar, width, height, mortar_size, bump, mottle, rotate=False, grain=0.0):
    m = MATS.get(name)
    if not m:
        return
    nt = m.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    vec = _units(nt, rotate)
    br = nt.nodes.new("ShaderNodeTexBrick")
    br.offset = 0.5
    br.offset_frequency = 2
    br.inputs["Scale"].default_value = 1.0
    br.inputs["Brick Width"].default_value = width
    br.inputs["Row Height"].default_value = height
    br.inputs["Mortar Size"].default_value = mortar_size
    br.inputs["Mortar Smooth"].default_value = 0.2
    br.inputs["Bias"].default_value = 0.0
    br.inputs["Color1"].default_value = hex_rgba(c1)
    br.inputs["Color2"].default_value = hex_rgba(c2)
    br.inputs["Mortar"].default_value = hex_rgba(mortar)
    nt.links.new(vec, br.inputs["Vector"])
    col, nfac = _noise_ramp(nt, vec, mottle[0], mottle[1], mottle[2])
    out = _mix(nt, br.outputs["Color"], col, 0.55, "OVERLAY")
    if grain:
        wv = nt.nodes.new("ShaderNodeTexWave")
        wv.wave_type = "BANDS"
        wv.bands_direction = "Y" if rotate else "X"
        wv.inputs["Scale"].default_value = grain
        wv.inputs["Distortion"].default_value = 4.0
        wv.inputs["Detail"].default_value = 3.0
        nt.links.new(vec, wv.inputs["Vector"])
        g = nt.nodes.new("ShaderNodeValToRGB")
        g.color_ramp.elements[0].color = (0.82, 0.82, 0.82, 1)
        g.color_ramp.elements[1].color = (1.0, 1.0, 1.0, 1)
        nt.links.new(wv.outputs["Fac"], g.inputs["Fac"])
        out = _mix(nt, out, g.outputs["Color"], 1.0, "MULTIPLY")
    nt.links.new(out, bsdf.inputs["Base Color"])
    # mortar joints recessed + fine surface texture
    h = nt.nodes.new("ShaderNodeMath")
    h.operation = "MULTIPLY_ADD"
    nt.links.new(nfac, h.inputs[0])
    h.inputs[1].default_value = 0.08
    nt.links.new(br.outputs["Fac"], h.inputs[2])
    _bump(nt, bsdf, h.outputs[0], bump, 0.01, invert=True)


def _organic(name, lo, hi, scale, bump=0.2, sss=0.0, rough=None):
    m = MATS.get(name)
    if not m:
        return
    nt = m.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    tc = nt.nodes.new("ShaderNodeTexCoord")
    col, fac = _noise_ramp(nt, tc.outputs["Object"], scale, lo, hi)
    nt.links.new(col, bsdf.inputs["Base Color"])
    _bump(nt, bsdf, fac, bump, 0.05)
    if sss:
        bsdf.inputs["Subsurface Weight"].default_value = sss
        bsdf.inputs["Subsurface Radius"].default_value = (0.2, 0.3, 0.1)
    if rough is not None:
        bsdf.inputs["Roughness"].default_value = rough


def enrich_materials(night):
    """Render-only procedural detail (the web viewer uses its own canvas textures)."""
    _coursed("stone", "#dccbad", "#d0bd9c", "#e7dccb", 0.92, 0.31, 0.005, 0.35, (2.4, "#c4b08e", "#eadcc2"))
    _coursed("paver", "#d2c1a3", "#c6b493", "#9d8e75", 1.2, 0.6, 0.007, 0.5, (1.6, "#b9a684", "#e0d1b5"))
    _coursed("timber", "#8a7559", "#7b674d", "#3d3326", 3.1, 0.14, 0.006, 0.4, (3.0, "#6f5d47", "#9c8769"),
             rotate=True, grain=14.0)
    _coursed("timber_floor", "#b49b7c", "#a88f70", "#6e5e4b", 2.2, 0.19, 0.0025, 0.25, (2.0, "#9c8466", "#c5ad8d"),
             grain=16.0)
    _organic("stone_dark", "#7c7062", "#958877", 3.0, 0.1)
    _organic("plaster", "#e6dfd2", "#f0eadf", 3.0, 0.04)
    _organic("roof", "#bfb6a6", "#d4ccbd", 22.0, 0.5)
    _organic("gravel", "#b2a283", "#cbbd9e", 26.0, 0.5)
    _organic("ground", "#8f8a5e", "#b6a777", 0.35, 0.35)
    _organic("foliage", "#5f6b49", "#86906a", 2.2, 0.35)
    _organic("foliage_light", "#869071", "#aab294", 2.2, 0.35)
    _organic("foliage_dark", "#38432f", "#56634a", 3.0, 0.45)
    _organic("trunk", "#4f4235", "#76695a", 6.0, 0.6)
    _organic("hill", "#a9a487", "#bdb79e", 0.02, 0.1)
    w = MATS.get("water")
    if w:
        nt = w.node_tree
        b = nt.nodes["Principled BSDF"]
        b.inputs["Base Color"].default_value = hex_rgba("#2a5753")
        b.inputs["Roughness"].default_value = 0.015
        tc = nt.nodes.new("ShaderNodeTexCoord")
        _, fac = _noise_ramp(nt, tc.outputs["Object"], 2.6, "#000000", "#ffffff", detail=4.0)
        _bump(nt, b, fac, 0.12, 0.02)
    g = MATS.get("glass")
    if g:
        b = g.node_tree.nodes["Principled BSDF"]
        b.inputs["Roughness"].default_value = 0.0
        b.inputs["Alpha"].default_value = 0.34
        b.inputs["Base Color"].default_value = hex_rgba("#c4d0cc")


def _sky_gradient(nt, bg, stops):
    tc = nt.nodes.new("ShaderNodeTexCoord")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    nt.links.new(tc.outputs["Generated"], sep.inputs["Vector"])
    nt.links.new(sep.outputs["Z"], ramp.inputs["Fac"])
    el = ramp.color_ramp.elements
    el[0].position, el[0].color = stops[0][0], hex_rgba(stops[0][1])
    el[1].position, el[1].color = stops[-1][0], hex_rgba(stops[-1][1])
    for pos, col in stops[1:-1]:
        e = el.new(pos)
        e.color = hex_rgba(col)
    nt.links.new(ramp.outputs["Color"], bg.inputs["Color"])


def _light(sc, name, kind, energy, color, loc, size=None, shadow=True, rot=None, spot=None):
    L = bpy.data.lights.new(name, kind)
    L.energy = energy
    L.color = color
    L.use_shadow = shadow
    if size is not None:
        L.shape = "RECTANGLE"
        L.size, L.size_y = size
    if spot is not None:
        L.spot_size = spot
        L.spot_blend = 0.6
    o = bpy.data.objects.new(name, L)
    sc.collection.objects.link(o)
    o.location = loc
    if rot is not None:
        o.rotation_euler = rot
    return o


def setup_lighting(night, sun):
    sc = bpy.context.scene
    world = bpy.data.worlds.new("World")
    sc.world = world
    world.use_nodes = True
    nt = world.node_tree
    bg = nt.nodes["Background"]
    if night:
        # blue hour rather than black night: the massing still reads against the sky
        _sky_gradient(nt, bg, [(0.0, "#3a3f55"), (0.07, "#262d45"), (0.5, "#0b1124")])
        bg.inputs["Strength"].default_value = 0.55
        moon = bpy.data.lights.new("moon", "SUN")
        moon.energy = 0.12
        moon.color = (0.62, 0.72, 1.0)
        moon.angle = math.radians(2)
        mo = bpy.data.objects.new("moon", moon)
        sc.collection.objects.link(mo)
        mo.rotation_euler = (-sun_vector(120, 35)).to_track_quat("-Z", "Y").to_euler()
        # warm interior lighting (2700K-ish): soft ceiling washes, kept below the glazing head
        for room in SPEC["rooms"]:
            x0, y0, x1, y1 = room["rect"]
            lvl = LV[room["level"]]
            cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
            if room["kind"] == "interior":
                # unshadowed (shadowed area lights exhaust the iGPU at full size), so they are kept
                # small and central to limit wash through the walls
                _light(sc, "l_" + room["id"], "AREA", 14 * (x1 - x0) * (y1 - y0), (1.0, 0.7, 0.44),
                       P(cx, cy, lvl["floor"] + lvl["height"] - 0.2), size=((x1 - x0) * 0.4, (y1 - y0) * 0.4),
                       shadow=False)
        for x in (-4.5, 0, 4.5):   # courtyard soffit downlights
            _light(sc, "cy", "SPOT", 180, (1.0, 0.74, 0.48), P(x, -2.66, 3.3), shadow=False, spot=1.4)
        for tr in SPEC["trees"][:3]:   # olive uplights
            o = _light(sc, "up", "SPOT", 260, (1.0, 0.8, 0.56), P(tr["x"] + 0.9, tr["y"] + 0.9, 0.25), spot=0.9)
            o.rotation_euler = (P(tr["x"], tr["y"], 3.5) - o.location).to_track_quat("-Z", "Y").to_euler()
        # pool light (underwater glow) and lamp emission
        b = MATS["water"].node_tree.nodes["Principled BSDF"]
        b.inputs["Emission Color"].default_value = hex_rgba("#1f6a66")
        b.inputs["Emission Strength"].default_value = 0.3
        for g in ("glass",):
            gb = MATS[g].node_tree.nodes["Principled BSDF"]
            gb.inputs["Alpha"].default_value = 0.2
        lm = MATS["lamp"].node_tree.nodes["Principled BSDF"]
        lm.inputs["Emission Strength"].default_value = 14.0
    else:
        golden = sun[1] < 22
        _sky_gradient(nt, bg, [(0.0, "#f2dcba" if golden else "#ebe1cd"), (0.04, "#ebe3d4"),
                               (0.2, "#b7c9da"), (0.6, "#7c9fc4")])
        bg.inputs["Strength"].default_value = 0.38 if golden else 0.6
        sv = sun_vector(*sun)
        L = bpy.data.lights.new("sun", "SUN")
        L.energy = 8.5 if golden else 6.0
        L.angle = math.radians(1.2)
        L.color = (1.0, 0.8, 0.6) if golden else (1.0, 0.9, 0.78)
        so = bpy.data.objects.new("sun", L)
        sc.collection.objects.link(so)
        so.rotation_euler = (-sv).to_track_quat("-Z", "Y").to_euler()
        # daylight bounce for interiors (stands in for light reflected off the courtyard paving)
        for room in SPEC["rooms"]:
            if room["kind"] != "interior":
                continue
            x0, y0, x1, y1 = room["rect"]
            lvl = LV[room["level"]]
            _light(sc, "fill_" + room["id"], "AREA", 2.0 * (x1 - x0) * (y1 - y0), (1.0, 0.95, 0.88),
                   P((x0 + x1) / 2, (y0 + y1) / 2, lvl["floor"] + lvl["height"] - 0.1),
                   size=((x1 - x0) * 0.9, (y1 - y0) * 0.9), shadow=False)


def render(outdir, shots, scale, samples):
    import time
    os.makedirs(outdir, exist_ok=True)
    for name in shots:
        pos, tgt, lens, night, sun, exposure = SHOTS[name]
        reset_scene()
        BUCKETS.clear()
        MATS.clear()
        random.seed(7)
        build_building()
        build_landscape()
        build_context(trees=name not in ("living", "suite"))
        emit()
        enrich_materials(night)
        setup_lighting(night, sun)
        sc = bpy.context.scene
        if os.environ.get("RENDER_ENGINE", "").upper() == "CYCLES":
            # CPU path tracing (no GPU needed); denoised so modest sample counts stay clean
            sc.render.engine = "CYCLES"
            cy = sc.cycles
            cy.device = "CPU"
            cy.samples = samples or 96
            cy.use_denoising = True
            cy.max_bounces = 6
            cy.diffuse_bounces = 3
            cy.glossy_bounces = 2
            cy.transmission_bounces = 4
            cy.transparent_max_bounces = 6
            cy.caustics_reflective = False
            cy.caustics_refractive = False
            cy.sample_clamp_indirect = 8.0
        sc.render.engine = sc.render.engine if sc.render.engine == "CYCLES" else "BLENDER_EEVEE"
        ee = sc.eevee
        for attr, val in (("taa_render_samples", samples or 96), ("use_raytracing", os.environ.get("EEVEE_RT", "1") == "1" and name not in INTERIOR_SHOTS),
                          ("use_shadows", True), ("shadow_ray_count", 3), ("shadow_step_count", 12),
                          ("shadow_resolution_scale", 1.0),
                          ("fast_gi_method", "GLOBAL_ILLUMINATION"), ("fast_gi_distance", 6.0),
                          ("ray_tracing_method", "SCREEN")):
            try:
                setattr(ee, attr, val)
            except Exception as e:
                print("EEVEE setting skipped", attr, e)
        sc.render.film_transparent = False
        sc.render.image_settings.file_format = "PNG"
        try:
            sc.view_settings.view_transform = "AgX"
            sc.view_settings.look = "AgX - Medium High Contrast" if night or name in ("living", "suite") else "AgX - High Contrast"
        except Exception as e:
            print("look skipped", e)
        sc.view_settings.exposure = exposure
        cam_data = bpy.data.cameras.new("cam")
        cam_data.lens = lens
        cam_data.clip_end = 1500
        cam = bpy.data.objects.new("cam", cam_data)
        sc.collection.objects.link(cam)
        look_at(cam, pos, tgt)
        sc.camera = cam
        sc.render.filepath = os.path.join(os.path.abspath(outdir), name + ".png")
        # On a shared/low-memory iGPU EEVEE sometimes returns an empty (transparent black) frame at
        # full size. Check the written file and retry smaller; the encoder resizes to 1600 px anyway.
        for k, f in enumerate((1.0, 0.85, 0.72, 0.6)):
            sc.render.resolution_x = int(1920 * scale * f)
            sc.render.resolution_y = int(1200 * scale * f)
            t0 = time.time()
            bpy.ops.render.render(write_still=True)
            img = bpy.data.images.load(sc.render.filepath, check_existing=False)
            px = img.pixels[:]
            alpha = sum(px[3::4 * 997]) / max(1, len(px[3::4 * 997]))
            bpy.data.images.remove(img)
            print("RENDERED", sc.render.filepath, sc.render.resolution_x, f"{time.time() - t0:.0f}s", "alpha", round(alpha, 3))
            if alpha > 0.5:
                break


# ---------------------------------------------------------------- main
if RENDER_MODE:
    shots = OPTS["shots"].split(",") if OPTS["shots"] else list(SHOTS)
    if len(shots) > 1 and os.environ.get("VILLA_CHILD") != "1":
        # one Blender process per shot: EEVEE does not release GPU memory between scene resets,
        # and on an iGPU every shot after the first came back empty at full size
        import subprocess
        for shot in shots:
            subprocess.run([bpy.app.binary_path, "-b", "--factory-startup", "-P", os.path.abspath(__file__), "--",
                            "--spec", OPTS["spec"], "--render", OPTS["render"], "--shots", shot,
                            "--scale", str(OPTS["scale"]), "--samples", str(OPTS["samples"])],
                           env={**os.environ, "VILLA_CHILD": "1"}, check=False)
    else:
        render(OPTS["render"], shots, OPTS["scale"], OPTS["samples"])
else:
    reset_scene()
    build_building()
    build_landscape()
    emit()
    export_glb(OPTS["out"] or os.path.join(ROOT, "public", "models", "villa.glb"))
