"""Corridor / gate-wing column: round red shaft on a granite plinth stone with a capital block.
Origin = ground under the column, top at 2.85 m (hanok.COLUMN_TOP) where the 창방 sits."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "lib"))
from common import *  # noqa: E402,F403
from quality import box_uv, finish, export_pbr_glb  # noqa: E402
from bath_common import tbox, tcyl, tcyl_between  # noqa: E402
import hanok as h  # noqa: E402

reset_scene()
finish(h.column("Column", 0, 0, h.COLUMN_TOP), name="Column", bevel_width=0.01)
export_pbr_glb(out_path())
