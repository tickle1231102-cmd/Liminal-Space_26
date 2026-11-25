"""One 3.4 m bay of the closed south wing (남행각) beside the gate, run along X, 6 m deep.
Both long faces are walls: the plaster is the runtime block, this adds the half-timbering on
both faces (z ±3), the beams, purlins, rafters and the tiled gable roof."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "lib"))
from common import *  # noqa: E402,F403
from quality import box_uv, finish, export_pbr_glb  # noqa: E402
from bath_common import tbox, tcyl, tcyl_between  # noqa: E402
import hanok as h  # noqa: E402

reset_scene()
finish(h.bay(3.4, 6.0, walls=[-3.035, 3.035], ridge_h=4.75), name="RangeBay", bevel_width=0)
export_pbr_glb(out_path())
