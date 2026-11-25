"""Shared surface materials for the floors and walls the runtime builds from boxes.
One small plane per material; runtime (PalaceKit useSurface) clones the material by name and tiles
it per box size. Names here are the runtime contract."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "lib"))
from common import *  # noqa: E402,F403
from quality import box_uv, finish, export_pbr_glb  # noqa: E402
from bath_common import tbox, tcyl, tcyl_between  # noqa: E402
import hanok as h  # noqa: E402

reset_scene()
mats = {
    "Surf_Bakseok": h.bakseok(),
    "Surf_WallStone": h.wall_stone(),
    "Surf_Plaster": h.plaster(),
    "Surf_Granite": h.granite(),
    "Surf_Maru": h.maru(),
    "Surf_Earth": h.earth(),
    "Surf_Asphalt": h.asphalt(),
    "Surf_Hanji": h.hanji(),
    "Surf_WoodBare": h.wood_bare(),
}
for i, (name, mat) in enumerate(mats.items()):
    mat.name = name
    o = box(name, (1, 1, 0.01), (i * 1.2, 0, 0), mat)
    o.name = name
    bpy.context.view_layer.update()
    box_uv(o, 1.0, offset=(i * 1.2 - 0.5, 0, -0.5))
export_pbr_glb(out_path())
