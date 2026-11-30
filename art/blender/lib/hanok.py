"""Shared hanok (Korean timber architecture) helpers for the palace space.

A hanok is built bay by bay (칸): the same column / beam / rafter unit repeats, so corridors,
gate wings and halls all come from one set of functions (docs/space-palace-plan.md 7절).

Everything here takes Three coordinates (x right, y up, z towards the viewer) and converts with
bath_common.P/S, like the other space libraries. A building's long axis runs along X.

  roof_spec / roof_height   the curved roof as a height field: concave pitch, eave lift at the
                            corners (앙곡), eave flare (안허리곡); gable (맞배), hip (우진각) or
                            hip-and-gable (팔작)
  roof(...)                 tiled roof surface with thickness, ridge and hip ridges
  rafters(...)              round rafters under the eaves, following the same height field
  column(...)               round column on a plinth stone with a capital block
  bay(...)                  one corridor / gate-wing bay: timber frame, rafters, gable roof
  lantern(...)              silk lantern (청사초롱 / 홍사초롱)
"""
import math

import bpy
import numpy as np

from common import material
from quality import _image, pbr_material, plaster_textures, tile_textures, wood_textures
from bath_common import P, tbox, tcyl, tcyl_between, wedge

_cache = {}


def _once(key, make):
    if key not in _cache or _cache[key].name not in bpy.data.materials:
        _cache[key] = make()
    return _cache[key]


# ---------------------------------------------------------------- spacing

def bay_centers(count, width):
    """Centre of each bay along the run, symmetric about 0."""
    return [(i - (count - 1) / 2) * width for i in range(count)]


def column_lines(count, width):
    """Column positions bounding `count` bays (count + 1 values), symmetric about 0."""
    return [(i - count / 2) * width for i in range(count + 1)]


# ---------------------------------------------------------------- materials

def wood_red():
    """석간주 — the red-brown of painted palace columns and doors."""
    return _once("wood_red", lambda: pbr_material("WoodRed", wood_textures(
        "WoodRed", size=512, plank=1.0, gap=0.0, color=(0.33, 0.1, 0.07), jitter=0.0, gloss=0.62, seed=71, grain=0.6)))


def wood_green():
    """뇌록 — the grey-green ground of 긋기단청 on beams, purlins and rafters."""
    return _once("wood_green", lambda: pbr_material("WoodGreen", wood_textures(
        "WoodGreen", size=512, plank=1.0, gap=0.0, color=(0.2, 0.3, 0.25), jitter=0.0, gloss=0.66, seed=73, grain=0.5)))


def wood_bare():
    """백골 — unpainted pine of the living quarters."""
    return _once("wood_bare", lambda: pbr_material("WoodBare", wood_textures(
        "WoodBare", size=512, plank=1.0, gap=0.0, color=(0.5, 0.34, 0.19), jitter=0.0, gloss=0.55, seed=79, grain=1.0)))


def granite():
    return _once("granite", lambda: pbr_material("Granite", plaster_textures(
        "Granite", size=512, color=(0.5, 0.49, 0.46), grain=3.0, rough=0.9, seed=83, pits=0.6)))


def plaster():
    return _once("plaster", lambda: pbr_material("Plaster", plaster_textures(
        "Plaster", size=512, color=(0.78, 0.75, 0.68), seed=89)))


def ridge_white():
    """양성바름 — lime-plastered ridge of palace roofs."""
    return _once("ridge_white", lambda: pbr_material("RidgeWhite", plaster_textures(
        "RidgeWhite", size=256, color=(0.74, 0.73, 0.7), rough=0.9, seed=97)))


def bakseok():
    """박석 — big rough-cut paving slabs of the court, 1 x 0.5 m on a 2 m sheet."""
    return _once("bakseok", lambda: pbr_material("Bakseok", tile_textures(
        "Bakseok", period=2.0, tile=(1.0, 0.5), colors=((0.4, 0.39, 0.37), (0.42, 0.41, 0.385), (0.385, 0.38, 0.36)),
        grout_color=(0.2, 0.2, 0.19), jitter=0.04, gloss=0.9, grout=0.02, grout_rough=0.98, edge=0.03, seed=103)))


def wall_stone():
    """사괴석 담장 — squared granite blocks in pale lime joints."""
    return _once("wall_stone", lambda: pbr_material("WallStone", tile_textures(
        "WallStone", size=512, tile=(0.25, 0.2), colors=((0.47, 0.45, 0.41), (0.52, 0.5, 0.45), (0.43, 0.41, 0.38)),
        grout_color=(0.7, 0.68, 0.62), jitter=0.1, gloss=0.88, grout=0.024, grout_rough=0.95, edge=0.012, seed=107)))


def maru():
    """우물마루 boards."""
    return _once("maru", lambda: pbr_material("Maru", wood_textures(
        "Maru", size=512, plank=0.25, color=(0.4, 0.27, 0.15), jitter=0.1, gloss=0.45, seed=109)))


def earth():
    return _once("earth", lambda: pbr_material("Earth", plaster_textures(
        "Earth", size=512, color=(0.27, 0.24, 0.19), grain=4.0, rough=0.98, seed=113)))


def asphalt():
    return _once("asphalt", lambda: pbr_material("Asphalt", plaster_textures(
        "Asphalt", size=512, color=(0.085, 0.085, 0.09), grain=5.0, rough=0.93, seed=127, pits=2.0)))


def hanji():
    return _once("hanji", lambda: pbr_material("Hanji", plaster_textures(
        "Hanji", size=512, color=(0.84, 0.8, 0.68), grain=0.6, rough=0.95, seed=131)))


def flat(name, color, rough=0.8, emission=None, strength=1.0):
    return _once(name, lambda: material(name, color, roughness=rough, emission=emission, strength=strength))


def giwa_textures(name="Giwa", size=512, period=1.0, pitch=0.25, course=0.25, seed=101):
    """Grey roof tiles on a seamless sheet: tile rows run along V (down the slope), so U must be
    mapped across the slope. Round cover tiles (수키와) over shallow pan tiles (암키와), with a
    faint step at every course."""
    rng = np.random.RandomState(seed)
    px = period / size
    u = (np.arange(size) + 0.5) * px
    X, Y = np.meshgrid(u, u)
    f = (X / pitch) % 1.0 - 0.5                      # -0.5..0.5 across one tile row
    cover = np.abs(f) < 0.22
    round_h = np.sqrt(np.clip(1 - (f / 0.22) ** 2, 0, 1))
    pan_h = -0.35 * np.sin(np.clip((np.abs(f) - 0.22) / 0.28, 0, 1) * np.pi / 2)
    height = np.where(cover, round_h, pan_h)
    g = (Y / course) % 1.0
    height = height + 0.12 * g                       # each course laps over the one below
    n_row, n_course = round(period / pitch), round(period / course)
    tone = 1 + rng.uniform(-0.12, 0.12, (n_course, n_row))
    cell = tone[np.floor(Y / course).astype(int) % n_course, np.floor(X / pitch + 0.5).astype(int) % n_row]
    shade = (0.7 + 0.3 * np.clip(height, 0, 1)) * cell
    rgb = np.clip(np.array((0.105, 0.11, 0.12)) * shade[..., None], 0, 1)
    hz = height * 0.02
    gx = (np.roll(hz, -1, 1) - np.roll(hz, 1, 1)) / (2 * px)
    gy = (np.roll(hz, -1, 0) - np.roll(hz, 1, 0)) / (2 * px)
    gy = np.clip(gy, -0.4, 0.4)                       # soften the course step
    n = np.dstack([-gx, -gy, np.ones_like(gx)])
    n /= np.linalg.norm(n, axis=2, keepdims=True)
    rough = np.clip(0.78 + 0.08 * (1 - np.clip(height, 0, 1)), 0, 1)

    def rgba(c):
        c = c if c.ndim == 3 else np.dstack([c, c, c])
        return np.dstack([c, np.ones(c.shape[:2])])

    return {
        "color": _image(f"{name}_Color", rgba(rgb)),
        "normal": _image(f"{name}_Normal", rgba(n * 0.5 + 0.5), srgb=False),
        "rough": _image(f"{name}_Rough", rgba(rough), srgb=False),
    }


def giwa():
    return _once("giwa", lambda: pbr_material("Giwa", giwa_textures()))


# ---------------------------------------------------------------- roof

def roof_spec(length, depth, eave_h, ridge_h, kind="gable", overhang=1.0, end_overhang=None,
              rise=0.0, flare=0.0, power=1.5, gable_at=0.5):
    """kind: "gable" (맞배), "hip" (우진각) or "hipgable" (팔작).
    `eave_h` is the eave edge at mid-span, `ridge_h` the ridge line; `overhang` is how far the
    eaves reach past the column lines on the long sides, `end_overhang` past the ends (gables
    default to 0 so bays tile). `rise` lifts the corners (앙곡), `flare` pushes them out
    (안허리곡). `gable_at` is where a hip-and-gable roof switches from skirt to gable (0..1)."""
    if end_overhang is None:
        end_overhang = 0.0 if kind == "gable" else overhang
    return {
        "kind": kind, "A": length / 2 + end_overhang, "B": depth / 2 + overhang,
        "eave": eave_h, "ridge": ridge_h, "rise": rise, "flare": flare, "power": power, "G": gable_at,
    }


def gable_x(s):
    """|x| where the ridge ends."""
    if s["kind"] == "gable":
        return s["A"]
    if s["kind"] == "hip":
        return s["A"] - s["B"]
    return s["A"] - s["G"] * s["B"]


def _profile(s, q):
    """Height at pitch parameter q (0 = eave, 1 = ridge): gentle at the eaves, steep at the ridge."""
    return s["eave"] + (s["ridge"] - s["eave"]) * q ** s["power"]


def _region(s, x, z):
    """(q, on_end_slope) for an unflared plan point."""
    qz = 1 - abs(z) / s["B"]
    if s["kind"] == "gable":
        return qz, False
    qe = (s["A"] - abs(x)) / s["B"]
    if s["kind"] == "hip" or qe < s["G"]:
        return (qe, True) if qe < qz else (qz, False)
    return qz, False


def roof_height(s, x, z):
    """Top surface height at an unflared plan point."""
    q, _ = _region(s, x, z)
    q = max(0.0, min(1.0, q))
    corner = abs(x) / s["A"]
    if s["kind"] != "gable":
        corner *= abs(z) / s["B"]
    return _profile(s, q) + s["rise"] * corner ** 2.5 * (1 - q) ** 2


def _flared(s, x, z):
    """Plan point after the eave flare: corners reach further out than mid-span."""
    if not s["flare"] or s["kind"] == "gable":
        return x, z
    a, b = abs(x) / s["A"], abs(z) / s["B"]
    return (x + math.copysign(s["flare"] * b ** 2 * a ** 3, x),
            z + math.copysign(s["flare"] * a ** 2 * b ** 3, z))


def roof(name, s, tile=None, ridge=None, thickness=0.14, step=0.4, period=1.0, ridge_ends=True):
    """Tiled roof for `s`: the surface mesh (thickened downward), the main ridge (with end blocks
    unless `ridge_ends` is off — bays that tile into a run), and for hipped kinds the descending
    and corner ridges. Returns the objects."""
    tile = tile or giwa()
    ridge = ridge or flat("RidgeDark", (0.09, 0.095, 0.1), 0.85)
    A, B = s["A"], s["B"]
    nx = max(2, round(2 * A / step)) + 1
    nz = (max(2, round(2 * B / step)) // 2) * 2 + 1          # odd: a row on the ridge line
    xs = list(np.linspace(-A, A, nx))
    if s["kind"] == "hipgable":                               # a sharp step where the gable stands
        xg = gable_x(s)
        xs = sorted([x for x in xs if abs(abs(x) - xg) > 0.05] + [-xg - 0.002, -xg + 0.002, xg - 0.002, xg + 0.002])
    zs = list(np.linspace(-B, B, nz))

    verts, plan = [], []
    for x in xs:
        for z in zs:
            fx, fz = _flared(s, x, z)
            verts.append(P(fx, roof_height(s, x, z), fz))
            plan.append((x, z))
    cols = len(zs)
    faces = [(i * cols + j, i * cols + j + 1, (i + 1) * cols + j + 1, (i + 1) * cols + j)
             for i in range(len(xs) - 1) for j in range(cols - 1)]
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    me.update()
    uv = me.uv_layers.new(name="UVMap")
    for poly in me.polygons:
        cx = sum(plan[v][0] for v in poly.vertices) / 4
        cz = sum(plan[v][1] for v in poly.vertices) / 4
        _, on_end = _region(s, cx, cz)
        for li in poly.loop_indices:
            x, z = plan[me.loops[li].vertex_index]
            uv.data[li].uv = (z / period, x / period) if on_end else (x / period, z / period)
    obj = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(obj)
    me.materials.append(tile)
    # face normals up, then give the sheet a visible eave edge
    if sum(p.normal.z for p in me.polygons) < 0:
        me.flip_normals()
    bpy.context.view_layer.objects.active = obj
    mod = obj.modifiers.new("Thick", "SOLIDIFY")
    mod.thickness = thickness
    mod.offset = -1
    bpy.ops.object.modifier_apply(modifier=mod.name)
    obj["keep_uv"] = True

    out = [obj]
    xr = gable_x(s)
    top = s["ridge"]
    out.append(tbox(f"{name}_Ridge", (2 * xr + (0.3 if ridge_ends else 0.0), 0.3, 0.3), (0, top + 0.08, 0), ridge))
    if ridge_ends:
        for sx in (-1, 1):
            out.append(tbox(f"{name}_RidgeEnd{sx}", (0.24, 0.5, 0.34), (sx * xr, top + 0.2, 0), ridge))
    if s["kind"] != "gable":
        zg = B * (1 - s["G"]) if s["kind"] == "hipgable" else 0.0
        yg = _profile(s, s["G"]) if s["kind"] == "hipgable" else top
        corner_y = s["eave"] + s["rise"]
        for sx in (-1, 1):
            for sz in (-1, 1):
                if s["kind"] == "hipgable":
                    out.append(tcyl_between(f"{name}_Descent{sx}{sz}", 0.13, (sx * xr, top, 0), (sx * xr, yg + 0.06, sz * zg), ridge, verts=8))
                cx, cz = _flared(s, sx * A, sz * B)
                out.append(tcyl_between(f"{name}_Hip{sx}{sz}", 0.13, (sx * xr, yg + 0.06, sz * zg),
                                        (cx * 0.985, corner_y + 0.1, cz * 0.985), ridge, verts=8))
            if s["kind"] == "hipgable":
                # 합각 — the plastered gable triangle
                out.append(wedge(f"{name}_Gable{sx}", [(-zg, yg), (zg, yg), (0, top)], sx * (xr - 0.09), sx * (xr - 0.03), plaster()))
    return out


def rafters(name, s, from_z, mat, x_range=None, spacing=0.34, radius=0.055, drop=0.2, ends=None, inner=True):
    """Round rafters from the purlin line (|z| = from_z) out to just short of the eave edge on both
    long sides, and (`inner`) from the ridge down to the purlin line in two lengths so they follow
    the concave pitch. `ends` (|x| of the end purlin) adds eave rafters on both end slopes of
    hipped roofs."""
    out = []
    A, B = s["A"], s["B"]
    x0, x1 = x_range or (-gable_x(s) if s["kind"] != "gable" else -A, gable_x(s) if s["kind"] != "gable" else A)
    n = max(1, round((x1 - x0) / spacing))
    for i in range(n):
        x = x0 + (i + 0.5) * (x1 - x0) / n
        for sz in (-1, 1):
            a = (x, roof_height(s, x, sz * from_z) - drop, sz * from_z)
            b = (x, roof_height(s, x, sz * (B - 0.12)) - drop, sz * (B - 0.12))
            out.append(tcyl_between(f"{name}_{i}_{sz}", radius, a, b, mat, verts=6))
            if inner:
                zs = (0.06, from_z / 2, from_z)
                for k in range(2):
                    p = (x, roof_height(s, x, sz * zs[k]) - drop, sz * zs[k])
                    q = (x, roof_height(s, x, sz * zs[k + 1]) - drop, sz * zs[k + 1])
                    out.append(tcyl_between(f"{name}_{i}_{sz}_in{k}", radius, p, q, mat, verts=6))
    if ends is not None and s["kind"] != "gable":
        m = max(1, round(2 * from_z / spacing))
        for i in range(m):
            z = -from_z + (i + 0.5) * 2 * from_z / m
            for sx in (-1, 1):
                a = (sx * ends, roof_height(s, sx * ends, z) - drop, z)
                b = (sx * (A - 0.12), roof_height(s, sx * (A - 0.12), z) - drop, z)
                out.append(tcyl_between(f"{name}_E{i}_{sx}", radius, a, b, mat, verts=6))
    return out


# ---------------------------------------------------------------- timber

def column(name, x, z, top, base=0.0, radius=0.16, wood=None, stone=None, plinth=0.5, plinth_h=0.18):
    """Round column on a square plinth stone (주춧돌) with a capital block (주두).
    Stands at (x, z) from `base` up to `top`. Returns the parts."""
    wood = wood or wood_red()
    stone = stone or granite()
    shaft = top - base - plinth_h - 0.14
    return [
        tbox(f"{name}_Plinth", (plinth, plinth_h, plinth), (x, base + plinth_h / 2, z), stone),
        tcyl(f"{name}_Shaft", radius, shaft, (x, base + plinth_h + shaft / 2, z), wood, verts=14),
        tbox(f"{name}_Capital", (radius * 2.4, 0.14, radius * 2.4), (x, top - 0.07, z), wood),
    ]


COLUMN_TOP = 2.85


def bay(length, depth, walls, eave_h=3.05, ridge_h=4.3, overhang=0.9):
    """One bay of a corridor or gate wing, without columns (they are a separate model so runs can
    share them). Run along X, depth along Z. `walls` lists the z of every wall face that gets
    half-timbering; the plaster itself comes from the runtime boxes. Returns the objects."""
    beam, post = wood_green(), wood_red()
    hz = depth / 2
    s = roof_spec(length, depth, eave_h, ridge_h, "gable", overhang=overhang)
    o = []
    for z in (-hz, hz):
        o.append(tbox("Changbang", (length, 0.22, 0.16), (0, COLUMN_TOP + 0.11, z), beam))
        o.append(tcyl("EavePurlin", 0.09, length, (0, COLUMN_TOP + 0.31, z), beam, axis="x", verts=10))
    ridge_y = roof_height(s, 0, 0) - 0.3
    o.append(tcyl("RidgePurlin", 0.09, length, (0, ridge_y, 0), beam, axis="x", verts=10))
    # cross beams: half-width at both ends so neighbouring bays make one beam
    for sx in (-1, 1):
        x = sx * (length / 2 - 0.05)
        o.append(tbox(f"Beam{sx}", (0.1, 0.26, depth), (x, COLUMN_TOP + 0.13, 0), beam))
        o.append(tbox(f"KingPost{sx}", (0.1, ridge_y - COLUMN_TOP - 0.3, 0.16), (x, (ridge_y + COLUMN_TOP + 0.2) / 2, 0), beam))
    for i, z in enumerate(walls):
        for sx in (-1, 1):
            o.append(tbox(f"Post{i}{sx}", (0.09, COLUMN_TOP, 0.07), (sx * (length / 2 - 0.045), COLUMN_TOP / 2, z), post))
        for k, y in enumerate((0.55, 1.65, 2.72)):
            o.append(tbox(f"Rail{i}{k}", (length, 0.12, 0.07), (0, y, z), post))
    o += rafters("Rafter", s, hz, beam)
    o += roof("Roof", s, ridge_ends=False)
    return o


# ---------------------------------------------------------------- lantern

def lantern(top_color, bottom_color, glow):
    """Silk lantern hung from a short rod: two-tone shade (청사초롱 is red over blue), dark caps.
    Origin at the hanging point; the shade hangs below it."""
    cap = flat("LanternCap", (0.05, 0.035, 0.03), 0.6)
    o = [tcyl("Rod", 0.008, 0.16, (0, -0.08, 0), cap, verts=6)]
    o.append(tcyl("CapTop", 0.085, 0.03, (0, -0.175, 0), cap, verts=8))
    half = 0.17
    o.append(tcyl("ShadeTop", 0.11, half, (0, -0.19 - half / 2, 0),
                  flat("ShadeTop", top_color, 0.7, emission=tuple(c * g for c, g in zip(top_color, glow)), strength=2.2), verts=8))
    o.append(tcyl("ShadeBottom", 0.11, half, (0, -0.19 - half * 1.5, 0),
                  flat("ShadeBottom", bottom_color, 0.7, emission=tuple(c * g for c, g in zip(bottom_color, glow)), strength=2.2), verts=8))
    o.append(tcyl("CapBottom", 0.085, 0.03, (0, -0.19 - half * 2 - 0.015, 0), cap, verts=8))
    for k in range(3):
        o.append(tcyl(f"Tassel{k}", 0.006, 0.14, (0.03 * (k - 1), -0.19 - half * 2 - 0.1, 0), cap, verts=5))
    return o
