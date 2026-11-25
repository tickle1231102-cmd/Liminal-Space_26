"""궁문 — three-bay palace gate (삼문), 6 m wide x 6 m deep, taller than the wings beside it.
Origin = ground at the gate centre; +Z faces the forecourt (the way in), -Z the court.

Twelve red columns in three rows; the doors hang on the middle row. The two side bays are shut,
the centre leaves stand open towards the court. Above the doors a row of thin 홍살 bars runs up
to the beams. Hip-and-gable roof with lifted, flared corners and a white-plastered ridge.
A blank name board (현판) hangs under the front eave — no characters on it.
Colliders come from the runtime boxes (closed side bays), not from this model."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "lib"))
from common import *  # noqa: E402,F403
from quality import finish, export_pbr_glb  # noqa: E402
from bath_common import tbox, tcyl  # noqa: E402
import hanok as h  # noqa: E402

reset_scene()
red, green = h.wood_red(), h.wood_green()
door = h.flat("GateDoor", (0.2, 0.055, 0.04), 0.7)
iron = h.flat("GateIron", (0.06, 0.06, 0.065), 0.5)

W, D = 6.0, 6.0
TOP = 4.6                      # column tops
XS = (-3.0, -1.2, 1.2, 3.0)
ZS = (-2.7, 0.0, 2.7)
DOOR_H = 3.0
o = []

for i, x in enumerate(XS):
    for j, z in enumerate(ZS):
        o += h.column(f"Col{i}{j}", x, z, TOP, radius=0.2, plinth=0.62)

# beams: 창방 along X on every row, cross beams on every column line, purlins under the eaves
for j, z in enumerate(ZS):
    o.append(tbox(f"Changbang{j}", (W + 0.4, 0.26, 0.18), (0, TOP + 0.13, z), green))
for i, x in enumerate(XS):
    o.append(tbox(f"Beam{i}", (0.2, 0.3, D - 0.4), (x, TOP + 0.3, 0), green))
for z in (-2.7, 2.7):
    o.append(tcyl("Purlin", 0.1, W + 0.6, (0, TOP + 0.38, z), green, axis="x", verts=10))

# doors on the middle row: lintel, shut side bays, open centre leaves
o.append(tbox("Lintel", (W, 0.24, 0.2), (0, DOOR_H + 0.12, 0), red))
o.append(tbox("Sill", (W, 0.1, 0.2), (0, 0.05, 0), red))
for s in (-1, 1):
    for k in (0, 1):
        x = s * (1.2 + 0.45 + k * 0.9)
        o.append(tbox(f"Leaf{s}{k}", (0.88, DOOR_H - 0.1, 0.08), (x, DOOR_H / 2 + 0.05, 0), door))
        for y in (0.6, 1.5, 2.4):
            o.append(tbox(f"Band{s}{k}{y}", (0.88, 0.07, 0.1), (x, y, 0), iron))
    # centre leaves swung open towards the court
    o.append(tbox(f"Open{s}", (0.08, DOOR_H - 0.1, 1.12), (s * 1.12, DOOR_H / 2 + 0.05, -0.62), door))
    for y in (0.6, 1.5, 2.4):
        o.append(tbox(f"OpenBand{s}{y}", (0.1, 0.07, 1.12), (s * 1.12, y, -0.62), iron))

# 홍살 — thin bars between the lintel and the beams
n = 30
for k in range(n):
    x = -W / 2 + (k + 0.5) * W / n
    if min(abs(x - c) for c in XS) < 0.22:
        continue
    o.append(tbox(f"Bar{k}", (0.05, TOP - DOOR_H - 0.24, 0.05), (x, (TOP + DOOR_H + 0.24) / 2, 0), red))

# blank name board under the front eave
o.append(tbox("BoardFrame", (1.9, 0.78, 0.06), (0, TOP - 0.5, 2.92), red))
o.append(tbox("Board", (1.7, 0.58, 0.04), (0, TOP - 0.5, 2.96), h.flat("BoardBlack", (0.02, 0.02, 0.022), 0.5)))

spec = h.roof_spec(W, D, eave_h=TOP + 0.25, ridge_h=TOP + 2.5, kind="hipgable", overhang=1.3, rise=0.5, flare=0.35)
o += h.rafters("Rafter", spec, 2.7, green, ends=3.0, inner=False)
o += h.roof("Roof", spec, ridge=h.ridge_white())

finish(o, name="Gate", bevel_width=0)
export_pbr_glb(out_path())
