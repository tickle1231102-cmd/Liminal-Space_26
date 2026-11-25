"""대청 채 — the living quarters behind the court: numaru, open daecheong and ondol room under one
long hip-and-gable roof. 36 m x 10 m on a 0.6 m platform (the runtime box); origin = ground at the
centre of the range, +Z faces the court.

Unpainted pine (백골): columns on plinth stones, 창방 and purlins, a five-purlin frame over every
column line (cross beam, queen posts, collar beam, king post), rafters visible from below
(연등천장), and the roof whose eaves lift and flare towards the corners. The ondol room's paper
walls are runtime boxes; this adds the door-frame grid (문틀) on their outer faces.
Colliders come from the runtime boxes, not from this model."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "lib"))
from common import *  # noqa: E402,F403
from quality import finish, export_pbr_glb  # noqa: E402
from bath_common import tbox, tcyl  # noqa: E402
import hanok as h  # noqa: E402

reset_scene()
wood = h.wood_bare()

W, D = 36.0, 10.0
MARU = 0.6
TOP = 3.6                       # column tops
ROW = 4.85                      # column rows at z = ±ROW
XS = (-18.0, -12.5, -7.0, -2.4, 2.4, 7.0, 12.5, 18.0)
RIDGE = 6.6
o = []

spec = h.roof_spec(W, D, eave_h=3.75, ridge_h=RIDGE, kind="hipgable", overhang=1.5, rise=0.65, flare=0.45)
ridge_y = RIDGE - 0.34

for i, x in enumerate(XS):
    cx = max(-17.85, min(17.85, x))
    for s in (-1, 1):
        o += h.column(f"Col{i}{s}", cx, s * ROW, TOP, base=MARU, radius=0.17, wood=wood)
    # five-purlin frame over this column line
    o.append(tbox(f"Beam{i}", (0.24, 0.32, 2 * ROW + 0.3), (cx, TOP + 0.3, 0), wood))
    for s in (-1, 1):
        o.append(tbox(f"Queen{i}{s}", (0.16, 1.0, 0.16), (cx, TOP + 0.96, s * 2.4), wood))
    o.append(tbox(f"Collar{i}", (0.2, 0.26, 5.2), (cx, TOP + 1.59, 0), wood))
    o.append(tbox(f"King{i}", (0.16, ridge_y - TOP - 1.72, 0.22), (cx, (ridge_y + TOP + 1.72) / 2, 0), wood))

for s in (-1, 1):
    o.append(tbox("Changbang", (W, 0.25, 0.18), (0, TOP + 0.125, s * ROW), wood))
    o.append(tcyl("EavePurlin", 0.1, W, (0, TOP + 0.35, s * ROW), wood, axis="x", verts=10))
    o.append(tcyl("MidPurlin", 0.1, W - 3.0, (0, TOP + 1.82, s * 2.4), wood, axis="x", verts=10))
o.append(tcyl("RidgePurlin", 0.1, W - 6.0, (0, ridge_y, 0), wood, axis="x", verts=10))
for s in (-1, 1):
    o.append(tbox(f"EndChangbang{s}", (0.18, 0.25, 2 * ROW), (s * 17.85, TOP + 0.125, 0), wood))

# ondol room (x 7..18): door-frame grid on the three outer paper walls
FRAME = h.flat("FrameDark", (0.2, 0.12, 0.07), 0.7)
Y0, Y1 = MARU, TOP
RAILS = (MARU + 0.06, MARU + 0.45, MARU + 2.0, TOP - 0.06)


def frame_x(z, x0, x1, skip=None):
    """Stiles every metre and four rails along a wall face at depth z."""
    out = []
    x = x0
    while x <= x1 + 1e-6:
        out.append(tbox("Stile", (0.07, Y1 - Y0, 0.05), (x, (Y0 + Y1) / 2, z), FRAME))
        x += 1.0
    spans = [(x0, x1)] if not skip else [(x0, skip[0]), (skip[1], x1)]
    for a, b in spans:
        for y in RAILS:
            out.append(tbox("Rail", (b - a, 0.07, 0.05), ((a + b) / 2, y, z), FRAME))
    if skip:  # head rail over the doorway
        out.append(tbox("Head", (skip[1] - skip[0], 0.07, 0.05), ((skip[0] + skip[1]) / 2, MARU + 2.0, z), FRAME))
        out.append(tbox("HeadTop", (skip[1] - skip[0], 0.07, 0.05), ((skip[0] + skip[1]) / 2, TOP - 0.06, z), FRAME))
    return out


o += frame_x(5.03, 7.0, 18.0, skip=(10.0, 12.0))     # court side, with the doorway
o += frame_x(-5.03, 7.0, 18.0)                        # backyard side
z = -5.0
while z <= 5.0 + 1e-6:                                # east end wall
    o.append(tbox("StileE", (0.05, Y1 - Y0, 0.07), (18.03, (Y0 + Y1) / 2, z), FRAME))
    z += 1.0
for y in RAILS:
    o.append(tbox("RailE", (0.05, 0.07, 10.0), (18.03, y, 0), FRAME))

o += h.rafters("Rafter", spec, ROW, wood, spacing=0.36, radius=0.06, ends=17.85)
o += h.roof("Roof", spec, ridge=h.ridge_white())

finish(o, name="Hall", bevel_width=0)
export_pbr_glb(out_path())
