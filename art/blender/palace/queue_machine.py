"""Palace prop — see palace_props.queue_machine in art/blender/lib/palace_props.py for the description and size."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "lib"))
from common import *  # noqa: E402,F403
from quality import finish, export_pbr_glb  # noqa: E402
import palace_props as p  # noqa: E402

reset_scene()
finish(p.queue_machine(), name="queue_machine", bevel_width=0)
export_pbr_glb(out_path())
