"""홍사초롱 — all-red silk lantern; exactly one hangs among the blue ones. Origin = hanging point."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "lib"))
from common import *  # noqa: E402,F403
from quality import box_uv, finish, export_pbr_glb  # noqa: E402
from bath_common import tbox, tcyl, tcyl_between  # noqa: E402
import hanok as h  # noqa: E402

reset_scene()
finish(h.lantern((0.8, 0.13, 0.1), (0.8, 0.13, 0.1), (1.0, 1.0, 1.0)), name="LanternHongsa", bevel_width=0)
export_pbr_glb(out_path())
