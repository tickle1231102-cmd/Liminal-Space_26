"""One 3.4 m bay of the court corridor (회랑), run along X, 4 m deep. -Z is the open court side,
+Z the back wall: the plaster is the runtime wall box, this adds the half-timbering standing
proud of its inner face (z 1.8), the beams, purlins, rafters and the tiled gable roof.
Columns are the separate column model so a run of bays shares them."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "lib"))
from common import *  # noqa: E402,F403
from quality import box_uv, finish, export_pbr_glb  # noqa: E402
from bath_common import tbox, tcyl, tcyl_between  # noqa: E402
import hanok as h  # noqa: E402

reset_scene()
finish(h.bay(3.4, 4.0, walls=[1.8 - 0.035]), name="CorridorBay", bevel_width=0)
export_pbr_glb(out_path())
