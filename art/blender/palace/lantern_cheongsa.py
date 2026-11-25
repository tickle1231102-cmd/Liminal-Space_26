"""청사초롱 — red-over-blue silk lantern, lit from inside. Origin = hanging point."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "lib"))
from common import *  # noqa: E402,F403
from quality import box_uv, finish, export_pbr_glb  # noqa: E402
from bath_common import tbox, tcyl, tcyl_between  # noqa: E402
import hanok as h  # noqa: E402

reset_scene()
finish(h.lantern((0.75, 0.12, 0.1), (0.1, 0.24, 0.72), (1.0, 1.0, 1.0)), name="LanternCheongsa", bevel_width=0)
export_pbr_glb(out_path())
