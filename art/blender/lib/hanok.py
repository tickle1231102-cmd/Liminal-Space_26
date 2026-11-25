"""Shared hanok (Korean timber architecture) helpers for the palace space.

A hanok is built bay by bay (칸): the same column / beam / rafter unit repeats, so corridors,
gate wings and halls all come from one set of functions. Blender Z-up metres.

Phase 0 skeleton (docs/space-palace-plan.md 7절): bay spacing, the eave curve, and columns on
plinth stones. Beams, rafters, the tiled roof surface and brackets are added in phase 2.
"""
from common import box, cylinder


def bay_centers(count, width):
    """Centre of each bay along the run, symmetric about 0."""
    return [(i - (count - 1) / 2) * width for i in range(count)]


def column_lines(count, width):
    """Column positions bounding `count` bays (count + 1 values), symmetric about 0."""
    return [(i - count / 2) * width for i in range(count + 1)]


def eave_lift(t, rise=0.35, power=2.5):
    """앙곡 — how far the eave edge rises at t in [-1, 1] (0 = mid-span, ±1 = corners)."""
    return rise * abs(t) ** power


def eave_flare(t, depth=0.25, power=2.0):
    """안허리곡 — extra outward reach of the eave edge towards the corners, t in [-1, 1]."""
    return depth * abs(t) ** power


def eave_curve(length, overhang, height, rise=0.35, flare=0.25, segments=16):
    """Points of one eave edge as (along, out, z): `along` runs the facade, `out` is distance
    from the column line, `z` is height. Flat and closest in at mid-span, lifted and flared
    at both corners."""
    points = []
    for i in range(segments + 1):
        t = -1 + 2 * i / segments
        points.append((t * length / 2, overhang + eave_flare(t, flare), height + eave_lift(t, rise)))
    return points


def column(name, height, location=(0, 0, 0), radius=0.17, wood=None, stone=None,
           plinth=0.46, plinth_height=0.18):
    """Round column on a square plinth stone (주춧돌). `location` is the ground point under the
    column; `height` is ground to column top. Returns (plinth, shaft)."""
    x, y, z = location
    base = box(f"{name}_Plinth", (plinth, plinth, plinth_height), (x, y, z + plinth_height / 2), stone)
    shaft_len = height - plinth_height
    shaft = cylinder(f"{name}_Shaft", radius, shaft_len, (x, y, z + plinth_height + shaft_len / 2), wood)
    return base, shaft


def colonnade(name, count, width, height, origin=(0, 0, 0), along="x", **column_kw):
    """One row of columns bounding `count` bays, centred on `origin`. Returns the column pairs."""
    ox, oy, oz = origin
    out = []
    for i, p in enumerate(column_lines(count, width)):
        loc = (ox + p, oy, oz) if along == "x" else (ox, oy + p, oz)
        out.append(column(f"{name}_{i:02d}", height, loc, **column_kw))
    return out
