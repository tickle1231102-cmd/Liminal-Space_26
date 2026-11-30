"""Small props of the palace space: the pushable objects (방석, 소반, 찻잔, 서안, 부채, 굴렁쇠,
투호, 제기, 관람 동선 스탠드, 싸리비, 장독 뚜껑, 바가지) and the fire-water cauldron (드므).

Three coordinates. Pushable props are centred on the origin so the model sits on the runtime
collider (src/spaces/palace/PalaceProp.tsx SPEC lists the matching half-sizes). Flat colours
only — these are small and seen at night."""
import math

from bath_common import tbox, tcyl, torus
import hanok as h


def _m(name, color, rough=0.75):
    return h.flat(name, color, rough)


def bangseok():
    """방석 — square silk floor cushion, 0.5 x 0.07 x 0.5."""
    silk, trim = _m("SilkBlue", (0.08, 0.14, 0.36), 0.6), _m("SilkTrim", (0.5, 0.08, 0.08), 0.6)
    return [tbox("Cushion", (0.46, 0.07, 0.46), (0, 0, 0), silk),
            tbox("Trim", (0.5, 0.03, 0.5), (0, 0, 0), trim),
            tbox("Centre", (0.16, 0.074, 0.16), (0, 0, 0), trim)]


def soban():
    """소반 — small round tray table, r 0.22, 0.26 high."""
    lac = _m("Lacquer", (0.16, 0.05, 0.03), 0.35)
    o = [tcyl("Top", 0.22, 0.03, (0, 0.115, 0), lac, verts=16), tcyl("Rim", 0.2, 0.02, (0, 0.09, 0), lac, verts=16)]
    for k in range(4):
        a = math.pi / 4 + k * math.pi / 2
        o.append(tbox(f"Leg{k}", (0.035, 0.21, 0.035), (0.15 * math.cos(a), -0.025, 0.15 * math.sin(a)), lac))
    o.append(tcyl("Foot", 0.17, 0.02, (0, -0.12, 0), lac, verts=16))
    return o


def teacup():
    """찻잔 — white porcelain cup, r 0.035, 0.06 high, tea inside."""
    return [tcyl("Cup", 0.035, 0.06, (0, 0, 0), _m("Porcelain", (0.82, 0.83, 0.8), 0.25), verts=12),
            tcyl("Tea", 0.029, 0.004, (0, 0.029, 0), _m("Tea", (0.2, 0.13, 0.04), 0.15), verts=12)]


def seoan():
    """서안 — low reading desk, 0.7 x 0.28 x 0.3."""
    w = _m("DeskWood", (0.22, 0.11, 0.05), 0.5)
    o = [tbox("Top", (0.7, 0.03, 0.3), (0, 0.125, 0), w)]
    for s in (-1, 1):
        o.append(tbox(f"Side{s}", (0.03, 0.25, 0.28), (s * 0.3, -0.015, 0), w))
        o.append(tbox(f"Curl{s}", (0.05, 0.03, 0.3), (s * 0.35, 0.15, 0), w))
    o.append(tbox("Apron", (0.57, 0.06, 0.02), (0, 0.08, 0.12), w))
    return o


def fan():
    """부채 — half-open folding fan lying flat, about 0.36 x 0.24."""
    paper, rib = _m("FanPaper", (0.8, 0.76, 0.64), 0.9), _m("FanRib", (0.18, 0.1, 0.05), 0.6)
    o = []
    for k in range(7):
        a = math.radians(-54 + k * 18)
        o.append(tbox(f"Leaf{k}", (0.055, 0.004, 0.2), (0.11 * math.sin(a), 0, 0.02 - 0.11 * math.cos(a)), paper))
        o[-1].rotation_euler = (0, 0, -a)
        o.append(tbox(f"Rib{k}", (0.008, 0.006, 0.24), (0.1 * math.sin(a), -0.002, 0.03 - 0.1 * math.cos(a)), rib))
        o[-1].rotation_euler = (0, 0, -a)
    return o


def hoop():
    """굴렁쇠 — iron hoop, r 0.3, axis along Y (the runtime stands it on its rim)."""
    return [torus("Hoop", 0.29, 0.012, (0, 0, 0), _m("HoopIron", (0.07, 0.07, 0.075), 0.45), axis="y")]


def tuho_arrow():
    """투호 화살 — 0.6 long along X, red and blue fletching."""
    o = [tcyl("Shaft", 0.008, 0.6, (0, 0, 0), _m("ArrowWood", (0.5, 0.36, 0.2), 0.7), axis="x", verts=6)]
    o.append(tcyl("Head", 0.012, 0.03, (0.29, 0, 0), _m("ArrowHead", (0.6, 0.1, 0.08), 0.6), axis="x", verts=6))
    for k, c in enumerate(((0.65, 0.1, 0.08), (0.1, 0.2, 0.6))):
        o.append(tbox(f"Feather{k}", (0.09, 0.002, 0.03), (-0.24, 0, 0), _m(f"Feather{k}", c, 0.9)))
        o[-1].rotation_euler = (k * math.pi / 2, 0, 0)
    return o


def tuho_pot():
    """투호통 — bronze vase with two ears, r 0.11, 0.44 high."""
    b = _m("Bronze", (0.2, 0.15, 0.07), 0.4)
    o = [tcyl("Foot", 0.1, 0.04, (0, -0.2, 0), b, verts=14), tcyl("Body", 0.11, 0.22, (0, -0.07, 0), b, verts=14),
         tcyl("Neck", 0.065, 0.16, (0, 0.12, 0), b, verts=14), tcyl("Lip", 0.08, 0.02, (0, 0.21, 0), b, verts=14)]
    for s in (-1, 1):
        o.append(tcyl(f"Ear{s}", 0.03, 0.12, (s * 0.1, 0.14, 0), b, verts=10))
    return o


def jegi():
    """제기 — coin wrapped in paper with a tassel of strips, about 0.07 across."""
    o = [tcyl("Coin", 0.03, 0.012, (0, -0.025, 0), _m("JegiCoin", (0.35, 0.27, 0.1), 0.5), verts=10)]
    for k in range(8):
        a = k * math.pi / 4
        c = (0.75, 0.2, 0.3) if k % 2 else (0.85, 0.8, 0.3)
        o.append(tbox(f"Strip{k}", (0.008, 0.07, 0.003), (0.014 * math.cos(a), 0.012, 0.014 * math.sin(a)), _m(f"JegiPaper{k % 2}", c, 0.9)))
        o[-1].rotation_euler = (0.3 * math.sin(a), 0, -0.3 * math.cos(a))
    return o


def rope_stand():
    """관람 동선 스탠드 — steel post on a weighted base with a rope hook, 0.96 high."""
    steel, base = _m("StandSteel", (0.5, 0.42, 0.22), 0.3, ), _m("StandBase", (0.1, 0.1, 0.1), 0.6)
    return [tcyl("Base", 0.15, 0.03, (0, -0.465, 0), base, verts=16), tcyl("Post", 0.022, 0.86, (0, -0.02, 0), steel, verts=10),
            tcyl("Cap", 0.04, 0.06, (0, 0.44, 0), steel, verts=10), tcyl("Collar", 0.035, 0.02, (0, 0.36, 0), base, verts=10),
            tbox("Rope", (0.36, 0.03, 0.03), (0.2, 0.3, 0), _m("Rope", (0.45, 0.07, 0.07), 0.9))]


def broom():
    """싸리비 — bush-clover broom, 1.2 long along X."""
    o = [tcyl("Stick", 0.014, 0.75, (-0.22, 0, 0), _m("BroomStick", (0.4, 0.3, 0.18), 0.8), axis="x", verts=6)]
    twig = _m("BroomTwig", (0.3, 0.22, 0.12), 0.95)
    for k in range(7):
        z = (k - 3) * 0.014
        o.append(tbox(f"Twig{k}", (0.48, 0.02, 0.012), (0.36, 0, z * 1.6), twig))
        o[-1].rotation_euler = (0, 0, -z * 3.0)
    o.append(tbox("Bind", (0.03, 0.035, 0.06), (0.14, 0, 0), _m("BroomBind", (0.12, 0.09, 0.05), 0.8)))
    return o


def jar_lid():
    """장독 뚜껑 — glazed earthenware lid with a knob, r 0.25."""
    g = _m("JarGlaze", (0.1, 0.055, 0.035), 0.3)
    return [tcyl("Lid", 0.25, 0.03, (0, -0.015, 0), g, verts=18), tcyl("Dome", 0.17, 0.025, (0, 0.012, 0), g, verts=18),
            tcyl("Knob", 0.05, 0.03, (0, 0.035, 0), g, verts=10)]


def gourd():
    """바가지 — dried gourd dipper, a shallow bowl r 0.12."""
    out, inn = _m("GourdOut", (0.55, 0.42, 0.2), 0.7), _m("GourdIn", (0.72, 0.62, 0.4), 0.85)
    return [tcyl("Bottom", 0.07, 0.03, (0, -0.035, 0), out, verts=14), tcyl("Bowl", 0.12, 0.06, (0, 0.01, 0), out, verts=14),
            tcyl("Inside", 0.105, 0.004, (0, 0.041, 0), inn, verts=14)]


def deumeu():
    """드므 — wide iron cauldron kept full of water at the court corners, on a stone base.
    Origin = ground; rim at 0.8, about 1.0 across. The water is a still dark disc just under the rim."""
    iron = _m("DeumeuIron", (0.055, 0.055, 0.06), 0.45)
    o = [tbox("Base", (0.9, 0.16, 0.9), (0, 0.08, 0), h.granite()),
         tcyl("Belly", 0.44, 0.46, (0, 0.42, 0), iron, verts=20), tcyl("Foot", 0.3, 0.06, (0, 0.19, 0), iron, verts=20),
         tcyl("Rim", 0.5, 0.05, (0, 0.775, 0), iron, verts=20), tcyl("Neck", 0.46, 0.1, (0, 0.7, 0), iron, verts=20),
         tcyl("Water", 0.43, 0.004, (0, 0.795, 0), h.flat("DeumeuWater", (0.02, 0.035, 0.05), 0.04), verts=20)]
    for s in (-1, 1):
        o.append(torus(f"Ring{s}", 0.07, 0.012, (s * 0.47, 0.6, 0), iron, axis="z"))
    return o


# ---------------------------------------------------------------- fixed props (origin = ground)

def jangdok(open_top=False):
    """장독 — glazed earthenware jar, 0.7 across and 0.87 high with its lid; the runtime scales it
    per row. `open_top` leaves the lid off and fills it with still water to the brim."""
    g = _m("JarGlaze", (0.1, 0.055, 0.035), 0.3)
    o = [tcyl("Foot", 0.22, 0.08, (0, 0.04, 0), g, verts=18), tcyl("Low", 0.3, 0.2, (0, 0.18, 0), g, verts=18),
         tcyl("Belly", 0.35, 0.3, (0, 0.43, 0), g, verts=18), tcyl("Shoulder", 0.3, 0.15, (0, 0.655, 0), g, verts=18),
         tcyl("Neck", 0.23, 0.07, (0, 0.765, 0), g, verts=18)]
    if open_top:
        o.append(tcyl("Water", 0.2, 0.004, (0, 0.795, 0), h.flat("JarWater", (0.02, 0.035, 0.05), 0.04), verts=18))
    else:
        o += [tcyl("Lid", 0.27, 0.03, (0, 0.815, 0), g, verts=18), tcyl("Dome", 0.18, 0.025, (0, 0.84, 0), g, verts=18),
              tcyl("Knob", 0.05, 0.03, (0, 0.865, 0), g, verts=10)]
    return o


def jangdok_open():
    return jangdok(open_top=True)


def pine():
    """소나무 — one leaning pine for the pond island, about 3.3 m: bent trunk, flat needle clouds."""
    bark, needle = _m("PineBark", (0.16, 0.09, 0.06), 0.95), _m("PineNeedle", (0.05, 0.11, 0.07), 0.9)
    from bath_common import tcyl_between
    pts = [(0, 0, 0), (0.18, 0.9, 0.05), (0.02, 1.8, -0.12), (0.4, 2.6, 0.05)]
    o = [tcyl_between(f"Trunk{i}", 0.13 - i * 0.025, pts[i], pts[i + 1], bark, verts=8) for i in range(3)]
    o.append(tcyl_between("Branch", 0.05, pts[2], (-0.7, 2.3, 0.3), bark, verts=6))
    for k, (x, y, z, r) in enumerate(((0.5, 2.75, 0.05, 0.95), (-0.75, 2.4, 0.3, 0.6), (0.1, 3.0, -0.4, 0.6), (0.9, 2.5, 0.5, 0.5))):
        o.append(tcyl(f"Cloud{k}", r, 0.22, (x, y, z), needle, verts=9))
        o.append(tcyl(f"CloudTop{k}", r * 0.6, 0.14, (x, y + 0.16, z), needle, verts=9))
    return o


def queue_machine():
    """번호표 기계 — waiting-number kiosk, 0.42 x 1.25 x 0.36, facing +Z. The runtime draws the display."""
    steel, dark = _m("KioskSteel", (0.42, 0.44, 0.46), 0.4), _m("KioskDark", (0.05, 0.05, 0.055), 0.5)
    return [tbox("Body", (0.42, 0.95, 0.36), (0, 0.475, 0), steel), tbox("Head", (0.42, 0.3, 0.3), (0, 1.1, -0.03), steel),
            tbox("Bezel", (0.34, 0.2, 0.02), (0, 1.1, 0.125), dark), tbox("Slot", (0.16, 0.02, 0.02), (0, 0.82, 0.185), dark),
            tbox("Ticket", (0.07, 0.05, 0.004), (0, 0.8, 0.19), _m("Ticket", (0.85, 0.84, 0.8), 0.9))]


def sneakers():
    """관람객 운동화 한 켤레 — set down side by side, toes towards -Z, laces tied."""
    white, sole, lace = _m("ShoeWhite", (0.8, 0.8, 0.78), 0.7), _m("ShoeSole", (0.55, 0.55, 0.53), 0.8), _m("ShoeLace", (0.3, 0.32, 0.36), 0.8)
    o = []
    for s in (-1, 1):
        x = s * 0.07
        o += [tbox(f"Sole{s}", (0.1, 0.03, 0.28), (x, 0.015, 0), sole), tbox(f"Toe{s}", (0.095, 0.05, 0.11), (x, 0.055, -0.08), white),
              tbox(f"Heel{s}", (0.095, 0.09, 0.13), (x, 0.075, 0.07), white), tbox(f"Lace{s}", (0.06, 0.012, 0.09), (x, 0.086, -0.045), lace)]
    return o


def book():
    """펼쳐진 책 — stitched Korean binding lying open; both pages are blank."""
    page, cover = _m("BookPage", (0.82, 0.78, 0.66), 0.95), _m("BookCover", (0.1, 0.13, 0.22), 0.8)
    o = [tbox("Cover", (0.36, 0.008, 0.26), (0, 0.004, 0), cover)]
    for s in (-1, 1):
        o.append(tbox(f"Pages{s}", (0.165, 0.02, 0.24), (s * 0.086, 0.018, 0), page))
        o[-1].rotation_euler = (0, -s * 0.07, 0)
    return o


def stamp_desk():
    """방문 스탬프대 — small standing desk, top 0.5 x 0.4 at 0.95 m, with a stamp and an ink pad."""
    wood, dark = _m("StampWood", (0.3, 0.19, 0.1), 0.6), _m("StampDark", (0.07, 0.05, 0.05), 0.5)
    return [tbox("Post", (0.1, 0.9, 0.1), (0, 0.45, 0), wood), tbox("Foot", (0.4, 0.05, 0.4), (0, 0.025, 0), wood),
            tbox("Top", (0.5, 0.04, 0.4), (0, 0.93, 0), wood), tbox("Pad", (0.09, 0.02, 0.07), (0.17, 0.96, 0.1), dark),
            tcyl("Stamp", 0.02, 0.07, (0.17, 0.985, -0.06), dark, verts=8)]
