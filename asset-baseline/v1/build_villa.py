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
from mathutils import Matrix, Vector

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
    "timber": ("#94623f", 0.6, 0.0),       # oiled oak / cedar
    "timber_floor": ("#b8875c", 0.55, 0.0),
    "bronze": ("#4a3a2b", 0.4, 0.8),       # window frames
    "glass": ("#cfdad6", 0.04, 0.0),
    "water": ("#3f7470", 0.05, 0.0),
    "linen": ("#ddd4c4", 0.95, 0.0),
    "rug": ("#b5a58c", 1.0, 0.0),
    "foliage": ("#76805c", 0.9, 0.0),      # olive grey-green
    "foliage_dark": ("#4f5a3d", 0.9, 0.0), # cypress
    "trunk": ("#5a4a3b", 0.9, 0.0),
    "ground": ("#a89c70", 1.0, 0.0),       # dry meadow
    "gravel": ("#cfc3a8", 1.0, 0.0),
    "soil": ("#6d5b47", 1.0, 0.0),
    "lamp": ("#fff1d6", 0.5, 0.0),
}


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


def blob(group, mat, x, y, z, rx, ry, rz, subdiv=1):
    m = Matrix.Translation(P(x, y, z)) @ Matrix.Diagonal((rx, ry, rz, 1.0))
    bmesh.ops.create_icosphere(bucket(group, mat), subdivisions=subdiv, radius=1.0, matrix=m)


def rect_minus(r, hole):
    """Axis-aligned rect r minus rect hole -> up to 4 rects."""
    x0, y0, x1, y1 = r
    hx0, hy0, hx1, hy1 = hole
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
        elif o["type"] == "door":
            seg(s0, s1, 0, head, "timber", 0.08, off=0.08)
            seg(s0, s1, head - fr, head, "bronze", fd)
        cursor = s1
    seg(cursor, length + ext, 0, h)


# ---------------------------------------------------------------- building
# the upper floor finish sits above the lower roof's gravel layer (roof top + 0.03)
FINISH_LIFT = {"L0": 0.0, "L1": 0.035}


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
        # low clipped shrubs
        n = max(3, int((x1 - x0) * (y1 - y0) / 2.2))
        for _ in range(n):
            sx = random.uniform(x0 + 0.6, x1 - 0.6)
            sy = random.uniform(y0 + 0.6, y1 - 0.6)
            s = random.uniform(0.35, 0.6)
            blob("site", "foliage", sx, sy, 0.45, s, s, s * 0.7)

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
    sx0, sy0, sx1, sy1 = next(r for r in SPEC["rooms"] if r["id"] == "suite")["rect"]
    box("L1", "plaster", sx0 - 0.15, sy0 - 0.15, sx1 + 0.15, sy1 + 0.15, LV["L0"]["height"], LV["L1"]["floor"])

    for w in SPEC["walls"]:
        wall(w)

    # roofs: limestone fascia slab, timber soffit, pale roof finish
    for r in SPEC["roofs"]:
        lvl = LV[r["level"]]
        z0 = lvl["floor"] + lvl["height"]
        z1 = z0 + lvl["roof"]
        x0, y0, x1, y1 = r["rect"]
        g = "roof" + r["level"]
        box(g, "stone", x0, y0, x1, y1, z0 + 0.04, z1)
        box(g, "timber", x0 + 0.02, y0 + 0.02, x1 - 0.02, y1 - 0.02, z0 - 0.02, z0 + 0.04)
        box(g, "roof", x0 + 0.3, y0 + 0.3, x1 - 0.3, y1 - 0.3, z1, z1 + 0.03)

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

    # furniture
    for f in SPEC["furniture"]:
        x0, y0, x1, y1 = f["rect"]
        lvl = LV[f["level"]]["floor"] + (FINISH_LIFT[f["level"]] + 0.025 if f["room"] not in ("terrace", "courtyard") else 0.0)
        grp = f["level"]
        h = f["h"]
        if "top" in f:
            box(grp, f["mat"], x0, y0, x1, y1, lvl + h - f["top"], lvl + h)
            box(grp, f["mat"], x0 + 0.15, y0 + 0.1, x0 + 0.23, y1 - 0.1, lvl, lvl + h - f["top"])
            box(grp, f["mat"], x1 - 0.23, y0 + 0.1, x1 - 0.15, y1 - 0.1, lvl, lvl + h - f["top"])
        else:
            box(grp, f["mat"], x0, y0, x1, y1, lvl, lvl + h)
        back = f.get("back")
        if back:
            bh = 0.42 if f["id"].startswith(("sofa", "reading", "lounge")) else 0.55
            bm = "linen" if f["id"].startswith(("sofa", "reading", "lounge")) else "timber"
            th = 0.2
            if back == "north":
                box(grp, bm, x0, y0, x1, y0 + th, lvl + h, lvl + h + bh)
            elif back == "south":
                box(grp, bm, x0, y1 - th, x1, y1, lvl + h, lvl + h + bh)
            elif back == "west":
                box(grp, bm, x0, y0, x0 + th, y1, lvl + h, lvl + h + bh)
            elif back == "east":
                box(grp, bm, x1 - th, y0, x1, y1, lvl + h, lvl + h + bh)

    # night fixtures (emissive; switched on by the site's night mode)
    box("L0", "lamp", 9.9, -5.15, 12.5, -5.05, 2.35, 2.4)              # dining linear pendant
    box("L0", "lamp", -11.4, -7.05, -10.0, -6.95, 2.2, 2.25)           # study desk light
    cylinder("L0", "lamp", -11.2, 2.8, 1.0, 1.06, 0.18, segs=12)        # entry plinth uplight
    for x in (-4.5, 0.0, 4.5):                                          # courtyard soffit downlights
        box("roofL0", "lamp", x - 0.6, -2.7, x + 0.6, -2.62, 3.33, 3.36)
    box("L1", "lamp", 0.5, -10.6, 2.3, -10.5, LV["L1"]["floor"] + 1.3, LV["L1"]["floor"] + 1.34)


# ---------------------------------------------------------------- landscape
def olive(x, y, r, h):
    trunk_h = h * 0.42
    for k in range(3):
        a = k * 2.1 + random.uniform(-0.3, 0.3)
        cylinder("site", "trunk", x + 0.1 * math.cos(a), y + 0.1 * math.sin(a), -0.02, trunk_h,
                 0.16, 0.08, segs=7, tilt=(0.18 * math.sin(a), 0.18 * math.cos(a)))
    for _ in range(9):
        a = random.uniform(0, math.tau)
        d = random.uniform(0.2, r * 0.75)
        s = random.uniform(r * 0.38, r * 0.6)
        blob("site", "foliage", x + d * math.cos(a), y + d * math.sin(a),
             trunk_h + random.uniform(0.3, h - trunk_h - 0.6), s, s, s * 0.62, subdiv=2)


def cypress(x, y, r, h):
    cylinder("site", "trunk", x, y, -0.45, 0.6, 0.12, 0.1, segs=6)
    blob("site", "foliage_dark", x, y, h * 0.48, r, r, h * 0.5, subdiv=2)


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
            olive(t["x"], t["y"], t["r"], t["h"] + z0)
        else:
            cypress(t["x"], t["y"], t["r"], t["h"])
    # scattered meadow shrubs, kept clear of the house and path
    for _ in range(70):
        x = random.uniform(s["x0"] + 3, s["x1"] - 3)
        y = random.uniform(s["y0"] + 3, s["y1"] - 3)
        if -20 < x < 20 and -16 < y < 19:
            continue
        r = random.uniform(0.4, 1.1)
        blob("site", "foliage" if random.random() < 0.7 else "foliage_dark", x, y, ground_z + r * 0.3, r, r, r * 0.6)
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
    for (group, mat), bm in sorted(BUCKETS.items()):
        bm.normal_update()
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
SHOTS = {
    # name: (camera plan pos x,y,z ; target x,y,z ; lens mm ; night?)
    "hero_day": ((-23, 27, 2.4), (-0.5, -1.5, 3.4), 33, False),
    "hero_night": ((-23, 27, 2.4), (-0.5, -1.5, 3.4), 33, True),
    "courtyard": ((1.5, 10.5, 1.55), (-1.0, -6.0, 2.2), 22, False),
    "living": ((5.6, -3.9, 1.55), (-4.5, -9.5, 1.5), 18, False),
    "suite": ((4.3, -4.1, 5.3), (-1.5, -10.5, 4.95), 18, False),
    "aerial": ((33, 30, 27), (0, 0.5, 0), 40, False),
}


def look_at(cam, pos, target):
    cam.location = P(*pos)
    d = P(*target) - P(*pos)
    cam.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()


def enrich_materials():
    """Render-only procedural detail (not exported to the GLB)."""
    def add_noise(mat_name, scale, contrast, detail=6.0, bump=0.15, wave=False):
        m = MATS.get(mat_name)
        if not m:
            return
        nt = m.node_tree
        bsdf = nt.nodes["Principled BSDF"]
        base = bsdf.inputs["Base Color"].default_value[:]
        tc = nt.nodes.new("ShaderNodeTexCoord")
        if wave:
            tex = nt.nodes.new("ShaderNodeTexWave")
            tex.wave_type = "BANDS"
            tex.bands_direction = "X"
            tex.inputs["Scale"].default_value = scale
            tex.inputs["Distortion"].default_value = 1.5
            tex.inputs["Detail"].default_value = 2.0
        else:
            tex = nt.nodes.new("ShaderNodeTexNoise")
            tex.inputs["Scale"].default_value = scale
            tex.inputs["Detail"].default_value = detail
        nt.links.new(tc.outputs["Object"], tex.inputs["Vector"])
        ramp = nt.nodes.new("ShaderNodeValToRGB")
        lo = tuple(c * (1 - contrast) for c in base[:3]) + (1,)
        hi = tuple(min(1, c * (1 + contrast * 0.6)) for c in base[:3]) + (1,)
        ramp.color_ramp.elements[0].color = lo
        ramp.color_ramp.elements[1].color = hi
        nt.links.new(tex.outputs["Fac"], ramp.inputs["Fac"])
        nt.links.new(ramp.outputs["Color"], bsdf.inputs["Base Color"])
        bp = nt.nodes.new("ShaderNodeBump")
        bp.inputs["Strength"].default_value = bump
        nt.links.new(tex.outputs["Fac"], bp.inputs["Height"])
        nt.links.new(bp.outputs["Normal"], bsdf.inputs["Normal"])

    add_noise("stone", 2.2, 0.16)
    add_noise("paver", 1.4, 0.14)
    add_noise("stone_dark", 3.0, 0.2)
    add_noise("timber", 9.0, 0.16, wave=True, bump=0.03)
    add_noise("timber_floor", 7.0, 0.14, wave=True, bump=0.02)
    add_noise("ground", 0.9, 0.22, bump=0.3)
    add_noise("gravel", 18.0, 0.18, bump=0.4)
    add_noise("plaster", 4.0, 0.04, bump=0.05)
    add_noise("foliage", 4.0, 0.3, bump=0.4)


def setup_lighting(night):
    sc = bpy.context.scene
    world = bpy.data.worlds.new("World")
    sc.world = world
    world.use_nodes = True
    nt = world.node_tree
    bg = nt.nodes["Background"]
    if night:
        bg.inputs["Color"].default_value = (0.012, 0.018, 0.04, 1)
        bg.inputs["Strength"].default_value = 0.6
        moon = bpy.data.lights.new("moon", "SUN")
        moon.energy = 0.08
        moon.color = (0.6, 0.7, 1.0)
        mo = bpy.data.objects.new("moon", moon)
        sc.collection.objects.link(mo)
        mo.rotation_euler = Vector((0.4, 0.6, -0.7)).to_track_quat("-Z", "Y").to_euler()
        # warm interior lights, one per interior room + courtyard/pool washes
        for room in SPEC["rooms"]:
            x0, y0, x1, y1 = room["rect"]
            lvl = LV[room["level"]]
            cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
            if room["kind"] == "interior":
                L = bpy.data.lights.new("l_" + room["id"], "AREA")
                L.shape = "RECTANGLE"
                L.size, L.size_y = (x1 - x0) * 0.6, (y1 - y0) * 0.6
                L.energy = 38 * (x1 - x0) * (y1 - y0)
                L.color = (1.0, 0.72, 0.45)
                L.use_shadow = False
                o = bpy.data.objects.new("l_" + room["id"], L)
                sc.collection.objects.link(o)
                o.location = P(cx, cy, lvl["floor"] + lvl["height"] - 0.15)
        for x in (-4.5, 0, 4.5):
            L = bpy.data.lights.new("cy", "SPOT")
            L.energy = 260
            L.spot_size = 1.4
            L.color = (1.0, 0.75, 0.5)
            L.use_shadow = False
            o = bpy.data.objects.new("cy", L)
            sc.collection.objects.link(o)
            o.location = P(x, -2.66, 3.3)
        for tr in SPEC["trees"][:3]:
            L = bpy.data.lights.new("up", "SPOT")
            L.energy = 420
            L.spot_size = 0.9
            L.color = (1.0, 0.8, 0.55)
            o = bpy.data.objects.new("up", L)
            sc.collection.objects.link(o)
            o.location = P(tr["x"] + 0.8, tr["y"] + 0.8, 0.2)
            o.rotation_euler = (P(tr["x"], tr["y"], 3.5) - o.location).to_track_quat("-Z", "Y").to_euler()
        m = MATS["water"]
        b = m.node_tree.nodes["Principled BSDF"]
        b.inputs["Emission Color"].default_value = (0.15, 0.5, 0.55, 1)
        b.inputs["Emission Strength"].default_value = 1.2
        lm = MATS["lamp"].node_tree.nodes["Principled BSDF"]
        lm.inputs["Emission Strength"].default_value = 18.0
    else:
        # controlled gradient sky: warm haze at the horizon, soft blue overhead
        tc = nt.nodes.new("ShaderNodeTexCoord")
        sep = nt.nodes.new("ShaderNodeSeparateXYZ")
        ramp = nt.nodes.new("ShaderNodeValToRGB")
        nt.links.new(tc.outputs["Generated"], sep.inputs["Vector"])
        nt.links.new(sep.outputs["Z"], ramp.inputs["Fac"])
        el = ramp.color_ramp.elements
        el[0].position, el[0].color = 0.0, hex_rgba("#e9dcc6")
        el[1].position, el[1].color = 0.55, hex_rgba("#8fb0cc")
        mid = el.new(0.08)
        mid.color = hex_rgba("#dfe2df")
        nt.links.new(ramp.outputs["Color"], bg.inputs["Color"])
        bg.inputs["Strength"].default_value = 0.75
        sun_dir = Vector((-0.55, -0.62, 0.5)).normalized()   # light arriving from the south-west
        sun = bpy.data.lights.new("sun", "SUN")
        sun.energy = 6.0
        sun.angle = math.radians(1.5)
        sun.color = (1.0, 0.9, 0.78)
        so = bpy.data.objects.new("sun", sun)
        sc.collection.objects.link(so)
        so.rotation_euler = (-sun_dir).to_track_quat("-Z", "Y").to_euler()
        # daylight fill for interiors (stands in for bounced light through the glazing)
        for room in SPEC["rooms"]:
            if room["kind"] != "interior":
                continue
            x0, y0, x1, y1 = room["rect"]
            lvl = LV[room["level"]]
            L = bpy.data.lights.new("fill_" + room["id"], "AREA")
            L.shape = "RECTANGLE"
            L.size, L.size_y = (x1 - x0) * 0.9, (y1 - y0) * 0.9
            L.energy = 2.5 * (x1 - x0) * (y1 - y0)
            L.color = (1.0, 0.95, 0.88)
            L.use_shadow = False
            o = bpy.data.objects.new("fill_" + room["id"], L)
            sc.collection.objects.link(o)
            o.location = P((x0 + x1) / 2, (y0 + y1) / 2, lvl["floor"] + lvl["height"] - 0.1)


def render(outdir, shots, scale, samples):
    os.makedirs(outdir, exist_ok=True)
    for name in shots:
        pos, tgt, lens, night = SHOTS[name]
        reset_scene()
        BUCKETS.clear()
        MATS.clear()
        build_building()
        build_landscape()
        emit()
        enrich_materials()
        setup_lighting(night)
        sc = bpy.context.scene
        interior = name in ("living", "suite")
        sc.render.engine = "BLENDER_EEVEE"
        ee = sc.eevee
        for attr, val in (("taa_render_samples", samples or 96), ("use_raytracing", os.environ.get("EEVEE_RT", "1") == "1"),
                          ("use_shadows", True), ("shadow_ray_count", 2), ("shadow_step_count", 8),
                          ("fast_gi_method", "GLOBAL_ILLUMINATION"),
                          ("ray_tracing_method", "SCREEN")):
            try:
                setattr(ee, attr, val)
            except Exception as e:
                print("EEVEE setting skipped", attr, e)
        sc.render.film_transparent = False
        sc.render.resolution_x = int(1920 * scale)
        sc.render.resolution_y = int(1200 * scale)
        sc.render.image_settings.file_format = "PNG"
        try:
            sc.view_settings.view_transform = "AgX"
            sc.view_settings.look = "AgX - Medium High Contrast"
        except Exception as e:
            print("look skipped", e)
        sc.view_settings.exposure = {"suite": -0.7, "living": -0.2}.get(name, 0.4 if night else 0.0)
        cam_data = bpy.data.cameras.new("cam")
        cam_data.lens = lens
        cam = bpy.data.objects.new("cam", cam_data)
        sc.collection.objects.link(cam)
        look_at(cam, pos, tgt)
        sc.camera = cam
        sc.render.filepath = os.path.join(os.path.abspath(outdir), name + ".png")
        import time
        t0 = time.time()
        bpy.ops.render.render(write_still=True)
        print("RENDERED", sc.render.filepath, f"{time.time() - t0:.0f}s")


# ---------------------------------------------------------------- main
if RENDER_MODE:
    shots = OPTS["shots"].split(",") if OPTS["shots"] else list(SHOTS)
    render(OPTS["render"], shots, OPTS["scale"], OPTS["samples"])
else:
    reset_scene()
    build_building()
    build_landscape()
    emit()
    export_glb(OPTS["out"] or os.path.join(ROOT, "public", "models", "villa.glb"))
