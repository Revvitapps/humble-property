"""Two rooms and a terrace on an upper floor: a board room, a rental home and its balcony."""
import math
import random

import bpy

from kit import Nodes, Solid, material, place, srgb, world_at
from property import WIDTH, ground, make_grass, make_palm, make_shore, make_shrub

Z = 17.0  # floor level above the beach
W, D, H = 10.0, 7.2, 3.05
TERRACE = 3.6


def extra_materials(M):
    def rug(n):
        p = world_at(n)
        weave = n.noise(p, 90, 3, 0.8)
        band = n.noise(p, 1.2, 5)
        col = n.mix(n.ramp(band, (0.4, 0.0), (0.62, 1.0)), "#d9d0c0", "#b9b3a4")
        n.out(n("ShaderNodeBsdfPrincipled", Base_Color=col, Roughness=1.0, Normal=n.bump(weave, 0.9, 0.012)))
    M["rug"] = material("rug", rug)

    def art(n):
        p = n("ShaderNodeTexCoord").outputs["Generated"]
        warp = n("ShaderNodeVectorMath", {"operation": "ADD"}, i0=p, i1=n("ShaderNodeTexNoise", Vector=p, Scale=1.6, Detail=8).outputs[1])
        z = n("ShaderNodeSeparateXYZ", Vector=warp).outputs[2]
        n.out(n("ShaderNodeBsdfPrincipled", Base_Color=n.ramp(z, (0.55, "#efe7d8"), (0.78, "#d8c7a6"), (0.86, "#7fa9ae"), (1.0, "#12374b")), Roughness=0.8))
    M["art"] = material("art", art)
    M["plaster"] = material("plaster", color="#ece8e0", rough=0.9)
    M["paper"] = material("paper", color="#f4f2ec", rough=0.9)
    M["ink"] = material("ink", color="#5a6166", rough=0.9)
    M["ceramic"] = material("ceramic", color="#e4ddd0", rough=0.35)
    M["brass"] = material("brass", color="#b08d57", rough=0.28, metal=1.0)
    M["screen"] = material("screen", lambda n: n.out(n("ShaderNodeBsdfPrincipled", Base_Color=(0.01, 0.012, 0.014, 1), Roughness=0.08)))
    M["cove"] = material("cove", lambda n: n.out(n("ShaderNodeEmission", Color=srgb("#ffd9a8"), Strength=5.5)))
    M["marble"] = material("marble", lambda n: n.out(n("ShaderNodeBsdfPrincipled", Base_Color=n.ramp(n.noise(world_at(n, (1, 2, 1)), 2.2, 12, 0.7), (0.42, "#eeebe5"), (0.5, "#b9b3a9"), (0.56, "#efece6")), Roughness=0.16)))


def shell(M, wood_floor=True):
    z = Z
    wall, ceil, floor = Solid("wall", M["plaster"]), Solid("ceiling", M["white"]), Solid("floor", M["oak"])
    wall.box(-0.2, 0, 0, D, z, z + H + 0.3).box(W, W + 0.2, 0, D, z, z + H + 0.3).box(-0.2, W + 0.2, D, D + 0.2, z, z + H + 0.3).box(0, W, -0.05, 0.2, z + H + 0.11, z + H + 0.3)
    floor.box(0, W, 0, D, z - 0.1, z)
    ceil.box(-0.2, W + 0.2, -TERRACE, D + 0.2, z + H + 0.12, z + H + 0.4)
    ceil.box(0.55, W - 0.55, 0.55, D - 0.55, z + H - 0.0, z + H + 0.02)  # dropped panel with light round it
    cove = Solid("cove", M["cove"])
    cove.box(0.75, W - 0.75, 0.75, 0.80, z + H + 0.03, z + H + 0.06).box(0.75, W - 0.75, D - 0.8, D - 0.75, z + H + 0.03, z + H + 0.06).box(0.75, 0.80, 0.8, D - 0.8, z + H + 0.03, z + H + 0.06).box(W - 0.8, W - 0.75, 0.8, D - 0.8, z + H + 0.03, z + H + 0.06)
    down = Solid("downlights", M["lamp"])
    for x in (2, 5, 8):
        for y in (1.6, 5.6):
            down.tube([(x, y, z + H - 0.006), (x, y, z + H - 0.002)], 0.045, 16)
    skirt = Solid("skirting", M["white"], 0.004)
    skirt.box(0, 0.015, 0, D, z, z + 0.12).box(W - 0.015, W, 0, D, z, z + 0.12).box(0, W, D - 0.015, D, z, z + 0.12)
    # Sliding doors: the right-hand half stands open.
    frame, glass = Solid("frame", M["metal"], 0.004), Solid("pane", M["glass"])
    frame.box(0, W, -0.06, 0.08, z, z + 0.03).box(0, W, -0.06, 0.08, z + H, z + H + 0.12)
    for i in range(5):
        x = i * W / 4
        frame.box(max(0, x - 0.03), min(W, x + 0.03), -0.05, 0.05, z, z + H)
    glass.quad((0, 0, z), (W, 0, z), (W, 0, z + H), (0, 0, z + H))
    # Terrace.
    deck, slab, soffit = Solid("deck", M["decking"], 0.003), Solid("slab", M["white"], 0.03), Solid("soffit", M["soffit"])
    for i in range(int(TERRACE / 0.146)):
        deck.box(-4, W + 4, -TERRACE + i * 0.146, -TERRACE + i * 0.146 + 0.14, z - 0.05, z - 0.01)
    slab.box(-4, W + 4, -TERRACE - 0.12, 0, z - 0.35, z - 0.055)
    soffit.box(-4, W + 4, -TERRACE, -0.02, z + H + 0.09, z + H + 0.115)
    rail, post = Solid("rail", M["rail"]), Solid("post", M["steel"], 0.003)
    for i in range(12):
        x = -4 + i * 1.5
        rail.quad((x + 0.03, -TERRACE + 0.06, z + 0.06), (x + 1.47, -TERRACE + 0.06, z + 0.06), (x + 1.47, -TERRACE + 0.06, z + 1.04), (x + 0.03, -TERRACE + 0.06, z + 1.04))
        post.box(x - 0.012, x + 0.012, -TERRACE + 0.03, -TERRACE + 0.09, z, z + 1.06)
    post.tube([(-4, -TERRACE + 0.06, z + 1.08), (W + 4, -TERRACE + 0.06, z + 1.08)], 0.022, 12)
    sheer = Solid("curtain", M["sheer"], smooth=True)
    for a, c in ((0.12, 1.25), (W - 1.25, W - 0.12)):
        k = 90
        pts = [(a + (c - a) * i / k, 0.26 + 0.06 * math.sin(i * 0.7) + 0.012 * math.sin(i * 0.23)) for i in range(k + 1)]
        for (xa, ya), (xb, yb) in zip(pts, pts[1:]):
            sheer.quad((xa, ya, z + 0.015), (xb, yb, z + 0.015), (xb, yb, z + H), (xa, ya, z + H))
    for s in (wall, ceil, floor, cove, down, skirt, frame, glass, deck, slab, soffit, rail, post, sheer):
        s.build()


def fill(power, warm):
    """What a photographer adds: soft light from the window side and off the ceiling. Neither shows in shot."""
    for at, size, turn, watts, color in (((W / 2, 0.35, Z + 1.7), (W - 1, 2.4), (math.radians(90), 0, 0), power, "#f4f7ff"), ((W / 2, D / 2, Z + H - 0.08), (W - 2, D - 2), (0, 0, 0), power * warm, "#ffe2bd")):
        l = bpy.data.lights.new("fill", "AREA")
        l.shape, l.size, l.size_y, l.energy, l.color = "RECTANGLE", *size, watts, srgb(color)[:3]
        ob = bpy.data.objects.new("fill", l)
        ob.location, ob.rotation_euler = at, turn
        ob.visible_camera = ob.visible_glossy = False
        bpy.context.scene.collection.objects.link(ob)


def armchair(M, x, y, turn, z=Z, cloth="linen", wood="teak"):
    fr, cu = Solid("chair", M[wood], 0.008), Solid("chairpad", M[cloth], smooth=True)
    for sx in (-0.37, 0.37):
        for sy in (-0.33, 0.33):
            fr.tube([(sx, sy, 0), (sx, sy * 0.96, 0.60)], 0.02, 12)
        fr.tube([(sx, -0.38, 0.61), (sx, 0.40, 0.61)], 0.024, 12).box(sx - 0.015, sx + 0.015, -0.33, 0.33, 0.22, 0.27)
    fr.box(-0.37, 0.37, -0.35, -0.32, 0.22, 0.27).box(-0.37, 0.37, 0.32, 0.35, 0.22, 0.27)
    for i in range(7):
        fr.tube([(-0.3 + i * 0.1, 0.33, 0.24), (-0.3 + i * 0.1, 0.44, 0.80)], 0.011, 8)
    fr.tube([(-0.36, 0.44, 0.80), (0.36, 0.44, 0.80)], 0.018, 10)
    cu.puff((0, -0.01, 0.34), (0.68, 0.68, 0.17)).puff((0, 0.29, 0.60), (0.66, 0.16, 0.46), 0, -0.2)
    for s in (fr, cu):
        s.build((x, y, z), turn)


def board_chair(M, x, y, turn):
    sh, le, cu = Solid("shell", M["linen"], smooth=True), Solid("legs", M["metal"]), Solid("seat", M["linen"], smooth=True)
    # A wrapped back: one curved panel, thick enough to catch the light.
    n, rows, v = 18, 7, []
    for t in (0, 0.045):
        for j in range(rows):
            for i in range(n + 1):
                a = math.radians(-105 + 210 * i / n)
                k = 0.30 + t + 0.045 * j / rows
                side = abs(i / n - 0.5) * 2
                v.append((k * math.sin(a), k * math.cos(a) * 0.95, 0.42 + (0.40 - 0.17 * side ** 2.2) * j / (rows - 1)))
    m = n + 1
    f = [(j * m + i, j * m + i + 1, (j + 1) * m + i + 1, (j + 1) * m + i) for j in range(rows - 1) for i in range(n)]
    f += [tuple(q + rows * m for q in reversed(c)) for c in f]
    f += [((rows - 1) * m + i, (rows - 1) * m + i + 1, (2 * rows - 1) * m + i + 1, (2 * rows - 1) * m + i) for i in range(n)]
    f += [(j * m + e, (j + 1) * m + e, (rows + j + 1) * m + e, (rows + j) * m + e) for j in range(rows - 1) for e in (0, n)]
    sh.add(v, f)
    cu.puff((0, -0.02, 0.44), (0.60, 0.60, 0.13), soft=0.5)
    le.tube([(0, 0, 0.06), (0, 0, 0.40)], 0.028, 14)
    for i in range(4):
        a = math.pi / 4 + i * math.pi / 2
        le.tube([(0, 0, 0.09), (0.31 * math.cos(a), 0.31 * math.sin(a), 0.03)], 0.016, 10)
    for s in (sh, le, cu):
        s.build((x, y, Z), turn)


def papers(M, at, turn, sheets, r, lines=True):
    """A pile of paper that nobody has squared up."""
    pa, ink = Solid("paper", M["paper"]), Solid("ink", M["ink"])
    for i in range(sheets):
        a = turn + r.gauss(0, 0.05) + (r.uniform(-0.25, 0.25) if i == sheets - 1 else 0)
        x, y, z = at[0] + r.gauss(0, 0.006), at[1] + r.gauss(0, 0.006), at[2] + i * 0.0028
        pa.box(x - 0.108, x + 0.108, y - 0.14, y + 0.14, z, z + 0.0022, turn=a)
    if lines:
        c, s = math.cos(a), math.sin(a)
        for k in range(15):
            w = r.uniform(0.09, 0.17) if k else 0.07
            u0, vv = -0.085, 0.115 - k * 0.0155
            q = [(u0, vv), (u0 + w, vv), (u0 + w, vv + 0.004 + 0.004 * (k == 0)), (u0, vv + 0.004 + 0.004 * (k == 0))]
            ink.quad(*[(x + a_ * c - b_ * s, y + a_ * s + b_ * c, z + 0.0027) for a_, b_ in q])
    pa.build(), ink.build()


def binder(M, at, turn, cloth):
    b = Solid("binder", M[cloth], 0.004)
    b.box(at[0] - 0.13, at[0] + 0.13, at[1] - 0.15, at[1] + 0.15, at[2], at[2] + 0.055, turn=turn)
    b.build()
    p = Solid("leaves", M["paper"])
    p.box(at[0] - 0.12, at[0] + 0.134, at[1] - 0.142, at[1] + 0.142, at[2] + 0.008, at[2] + 0.047, turn=turn, about=(at[0], at[1]))
    p.build()


def laptop(M, at, turn):
    body, keys, scr = Solid("laptop", M["steel"], 0.003), Solid("keys", M["screen"], 0.001), Solid("display", M["screen"])
    body.box(-0.155, 0.155, -0.11, 0.11, 0, 0.014)
    for i in range(12):
        for j in range(5):
            keys.box(-0.135 + i * 0.0226, -0.117 + i * 0.0226, -0.015 + j * 0.0212, 0.002 + j * 0.0212, 0.0135, 0.0155)
    a = math.radians(108)
    c, s = math.cos(a), math.sin(a)
    def face(o, l0, l1, x, t):
        o.quad(*[(sx * x, 0.11 - l * c - t * s, 0.014 + l * s - t * c) for sx, l in ((-1, l0), (1, l0), (1, l1), (-1, l1))])
    face(body, 0, 0.215, 0.155, -0.004)
    face(scr, 0.004, 0.211, 0.151, 0.0)
    for o in (body, keys, scr):
        o.build(at, turn)


def plant(M, x, y, seed, z=Z, h=1.5):
    pot = Solid("pot", M["ceramic"], smooth=True)
    pot.lathe((x, y, z), [(0.0, 0.0), (0.17, 0.0), (0.21, 0.1), (0.24, 0.42), (0.22, 0.43), (0.21, 0.36), (0, 0.36)])
    pot.build()
    r, s = random.Random(seed), Solid("leaves", M["shrub"], smooth=True)
    for i in range(24):
        t, k = i * 2.4 + r.uniform(-0.3, 0.3), h * r.uniform(0.65, 1.1)
        out, w = r.uniform(0.25, 0.6), r.uniform(0.05, 0.08)
        d, side = (math.cos(t), math.sin(t)), (-math.sin(t), math.cos(t))
        n, v = 12, []
        for j in range(n + 1):
            u = j / n
            px, pz = out * k * u ** 1.6 + 0.03, 0.38 + k * (u - 0.32 * u ** 3)
            ww = w * math.sin(math.pi * min(1, 0.06 + u * 0.94)) ** 0.7
            for q, dz in ((-1, 0.02), (0, 0), (1, 0.02)):
                v.append((x + d[0] * px + side[0] * ww * q, y + d[1] * px + side[1] * ww * q, z + pz + dz * abs(q)))
        tone = r.uniform(0.2, 0.9)
        s.add(v, [(j * 3 + e, j * 3 + e + 1, j * 3 + e + 4, j * 3 + e + 3) for j in range(n) for e in (0, 1)], tone)
    s.build()


def board_room(M):
    r = random.Random(3)
    shell(M)
    cx, cy, top = 5.0, 3.5, Z + 0.745
    t = Solid("table", M["walnut"], 0.006)
    pts = [(cx + 2.35 * math.copysign(abs(math.cos(a)) ** 0.35, math.cos(a)), cy + 0.72 * math.copysign(abs(math.sin(a)) ** 0.5, math.sin(a))) for a in (2 * math.pi * i / 96 for i in range(96))]
    t.prism(pts, top - 0.035, top)
    for s in (-1.35, 1.35):
        t.box(cx + s - 0.04, cx + s + 0.04, cy - 0.42, cy + 0.42, Z, top - 0.035)
    t.build()
    for i in range(5):
        x = cx - 1.8 + i * 0.9
        board_chair(M, x + r.uniform(-0.03, 0.03), cy + 1.08 + r.uniform(0, 0.10), r.uniform(-0.12, 0.12))
        board_chair(M, x + r.uniform(-0.03, 0.03), cy - 1.08 - r.uniform(0, 0.10), math.pi + r.uniform(-0.12, 0.12))
    board_chair(M, cx + 2.85, cy + 0.1, -math.pi / 2 + 0.25)
    lamp, cord = Solid("pendant", M["brass"], 0.004), Solid("pendantglow", M["cove"])
    lamp.box(cx - 1.5, cx + 1.5, cy - 0.03, cy + 0.03, Z + 2.02, Z + 2.08)
    cord.box(cx - 1.48, cx + 1.48, cy - 0.022, cy + 0.022, Z + 2.012, Z + 2.02)
    for s in (-1.3, 1.3):
        lamp.tube([(cx + s, cy, Z + 2.08), (cx + s, cy, Z + H)], 0.004, 6)
    lamp.build(), cord.build()
    # Timber wall with a screen, and a sideboard.
    slats, back = Solid("slats", M["soffit"], 0.003), Solid("behind", M["walnut"])
    back.box(W - 0.03, W - 0.005, 0.9, D - 0.9, Z + 0.12, Z + H)
    for i in range(72):
        y = 0.95 + i * 0.0745
        slats.box(W - 0.07, W - 0.03, y, y + 0.045, Z + 0.12, Z + H)
    slats.build(), back.build()
    tv = Solid("tv", M["screen"], 0.006)
    tv.box(W - 0.12, W - 0.075, 2.35, 4.75, Z + 1.0, Z + 2.35)
    tv.build()
    side = Solid("sideboard", M["walnut"], 0.006)
    side.box(2.4, 7.6, D - 0.5, D - 0.02, Z + 0.16, Z + 0.74)
    side.build()
    a = Solid("art", M["art"])
    a.box(3.6, 6.4, D - 0.05, D - 0.01, Z + 1.1, Z + 2.5)
    a.build()
    v = Solid("vases", M["ceramic"], smooth=True)
    v.lathe((2.9, D - 0.26, Z + 0.74), [(0, 0), (0.07, 0), (0.12, 0.10), (0.11, 0.22), (0.035, 0.33), (0.045, 0.38)])
    v.lathe((3.2, D - 0.28, Z + 0.74), [(0, 0), (0.06, 0), (0.09, 0.06), (0.08, 0.13), (0.04, 0.17)])
    v.build()
    plant(M, W - 0.75, 0.95, 8)
    # The table as the board left it.
    laptop(M, (cx - 0.95, cy - 0.30, top), math.pi + 0.16)
    papers(M, (cx - 0.50, cy - 0.30, top), 0.2, 26, r)
    papers(M, (cx - 1.42, cy - 0.12, top), -0.35, 9, r)
    papers(M, (cx + 0.25, cy + 0.22, top), 0.5, 42, r)
    papers(M, (cx + 0.85, cy - 0.28, top), -0.1, 14, r)
    papers(M, (cx - 0.12, cy - 0.36, top), -0.55, 3, r)
    binder(M, (cx - 0.55, cy + 0.26, top), 0.1, "navycloth")
    binder(M, (cx - 0.54, cy + 0.25, top + 0.056), 0.28, "sagecloth")
    binder(M, (cx - 0.56, cy + 0.27, top + 0.112), -0.06, "navycloth")
    cup = Solid("cup", M["ceramic"], smooth=True)
    for x, y in ((cx - 1.18, cy + 0.18), (cx + 0.55, cy - 0.42)):
        cup.lathe((x, y, top), [(0, 0), (0.028, 0), (0.038, 0.02), (0.042, 0.085), (0.038, 0.085), (0.034, 0.02), (0, 0.02)])
        cup.lathe((x, y, top), [(0, 0.001), (0.05, 0.004), (0.075, 0.012), (0.075, 0.015), (0.05, 0.008)])
    cup.build()
    pen = Solid("pen", M["metal"], smooth=True)
    pen.tube([(cx - 0.32, cy - 0.44, top + 0.006), (cx - 0.21, cy - 0.36, top + 0.006)], 0.0045, 10)
    pen.build()


def home(M):
    r = random.Random(12)
    shell(M)
    rug = Solid("rug", M["rug"], 0.006)
    rug.box(2.6, 7.4, 1.3, 4.7, Z, Z + 0.016)
    rug.build()
    base, seat, navy, sage = Solid("sofabase", M["walnut"], 0.008), Solid("sofa", M["cushion"], smooth=True), Solid("throwA", M["navycloth"], smooth=True), Solid("throwB", M["sagecloth"], smooth=True)
    # Deep sofa facing the water, with a chaise.
    y = 4.35
    base.box(3.05, 6.95, y - 0.48, y + 0.48, Z + 0.09, Z + 0.16)
    for i in range(3):
        x = 3.75 + i * 1.18
        seat.puff((x + 0.07, y - 0.10, Z + 0.32), (1.17, 0.92, 0.30), soft=0.2)
        seat.puff((x + 0.07, y + 0.27, Z + 0.62), (1.14, 0.28, 0.48), 0, -0.16, 0.3)
    seat.puff((3.12, y, Z + 0.38), (0.22, 1.0, 0.52), soft=0.2).puff((6.83, y, Z + 0.38), (0.22, 1.0, 0.52), soft=0.2)
    seat.puff((5.0, y + 0.44, Z + 0.42), (3.9, 0.2, 0.66), soft=0.16)
    navy.puff((3.52, y + 0.02, Z + 0.66), (0.50, 0.15, 0.48), 0.25, -0.3, 0.45).puff((6.42, y + 0.03, Z + 0.66), (0.50, 0.15, 0.48), -0.3, -0.3, 0.45)
    sage.puff((3.86, y - 0.05, Z + 0.62), (0.42, 0.13, 0.40), -0.1, -0.35, 0.45)
    for s in (base, seat, navy, sage):
        s.build()
    armchair(M, 2.55, 2.35, math.pi / 2 + 0.25, cloth="linen", wood="walnut")
    armchair(M, 7.45, 2.35, -math.pi / 2 - 0.25, cloth="linen", wood="walnut")
    ct = Solid("coffee", M["marble"], 0.006, smooth=False)
    ct.tube([(4.75, 2.75, Z + 0.33), (4.75, 2.75, Z + 0.365)], 0.52, 72)
    ct.build()
    ct2 = Solid("coffee2", M["walnut"], 0.006)
    ct2.tube([(5.55, 2.45, Z + 0.40), (5.55, 2.45, Z + 0.435)], 0.34, 64)
    for x, y0, rad, h in ((4.75, 2.75, 0.3, 0.33), (5.55, 2.45, 0.2, 0.40)):
        for i in range(3):
            a = i * 2.094 + 0.4
            ct2.tube([(x + rad * math.cos(a), y0 + rad * math.sin(a), Z), (x + rad * 0.9 * math.cos(a), y0 + rad * 0.9 * math.sin(a), Z + h)], 0.016, 10)
    ct2.build()
    v = Solid("vase", M["ceramic"], smooth=True)
    v.lathe((4.62, 2.85, Z + 0.365), [(0, 0), (0.055, 0), (0.10, 0.07), (0.095, 0.16), (0.03, 0.24), (0.036, 0.27)])
    v.lathe((4.98, 2.62, Z + 0.365), [(0, 0.012), (0.10, 0.012), (0.15, 0.05), (0.146, 0.052), (0.09, 0.02), (0, 0.02)])
    v.build()
    twig = make_grass(M, 31, 26, 0.62, "grass", 0.015)
    place(twig, (4.62, 2.85, Z + 0.58))
    binder(M, (5.52, 2.45, Z + 0.435), 0.4, "linen")
    lamp, glow = Solid("lampstand", M["brass"], smooth=True), Solid("lampshade", M["canvas"], smooth=True)
    lamp.lathe((7.55, 4.55, Z), [(0, 0), (0.15, 0), (0.15, 0.015), (0.012, 0.02), (0.012, 1.5)])
    glow.lathe((7.55, 4.55, Z + 1.36), [(0.22, 0), (0.17, 0.30)])
    lamp.build(), glow.build()
    bulb = Solid("bulb", M["lamp"], smooth=True)
    bulb.puff((7.55, 4.55, Z + 1.5), (0.09, 0.09, 0.11), soft=1.0)
    bulb.build()
    a = Solid("art", M["art"])
    a.box(W - 0.05, W - 0.01, 2.0, 4.0, Z + 0.95, Z + 2.3)
    a.build()
    plant(M, 0.8, 1.2, 5, h=1.7)
    plant(M, W - 0.8, 5.9, 8, h=1.6)


def terrace(M):
    """Outdoor furniture on the balcony: tidy, and nobody there."""
    armchair(M, 6.1, -1.45, math.pi - 0.55, cloth="cushion")
    armchair(M, 7.9, -1.35, math.pi + 0.35, cloth="cushion")
    t = Solid("side", M["marble"], 0.004)
    t.tube([(7.0, -1.75, Z + 0.42), (7.0, -1.75, Z + 0.45)], 0.27, 56)
    t.build()
    l = Solid("sideleg", M["metal"], smooth=True)
    l.lathe((7.0, -1.75, Z), [(0, 0), (0.16, 0), (0.16, 0.012), (0.018, 0.016), (0.018, 0.42)])
    l.build()
    c = Solid("glassware", M["ceramic"], smooth=True)
    for x, y in ((6.93, -1.70), (7.10, -1.82)):
        c.lathe((x, y, Z + 0.45), [(0, 0), (0.028, 0), (0.038, 0.02), (0.042, 0.085), (0.038, 0.085), (0.034, 0.02), (0, 0.02)])
    c.build()
    lan, fire = Solid("lantern", M["metal"], 0.003), Solid("candle", M["lamp"])
    for x, h in ((9.4, 0.62), (9.75, 0.42)):
        y = -2.9
        for sx in (-0.11, 0.11):
            for sy in (-0.11, 0.11):
                lan.box(x + sx - 0.009, x + sx + 0.009, y + sy - 0.009, y + sy + 0.009, Z, Z + h)
        lan.box(x - 0.125, x + 0.125, y - 0.125, y + 0.125, Z + h, Z + h + 0.025).box(x - 0.125, x + 0.125, y - 0.125, y + 0.125, Z, Z + 0.02)
        fire.tube([(x, y, Z + 0.03), (x, y, Z + 0.03 + h * 0.4)], 0.035, 14)
    lan.build(), fire.build()
    plant(M, 11.6, -0.8, 17, h=1.5)
    plant(M, 2.6, -0.7, 21, h=1.4)


def outlook(M):
    """What you see from up here: beach, dunes, palms and the Gulf."""
    r = random.Random(4)
    tufts = [make_grass(M, i) for i in range(3)]
    make_shore(M, r, tufts)
    palms = [make_palm(M, i, h) for i, h in enumerate((8.2, 9.6, 7.0, 10.6))]
    shrubs = [make_shrub(M, i) for i in range(4)]
    for _ in range(70):
        x, y = r.uniform(-150, 170), r.uniform(-31, -12)
        place(r.choice(palms), (x, y, -0.2), r.uniform(0, 6.28), r.uniform(0.8, 1.2))
    for _ in range(520):
        x, y = r.uniform(-130, 150), r.uniform(-31, 6)
        place(r.choice(shrubs), (x, y, -0.2), r.uniform(0, 6.28), r.uniform(1.4, 3.6))
    for _ in range(260):  # woods along the shore, far down the beach
        x = r.choice((r.uniform(-420, -90), r.uniform(70, 460)))
        place(r.choice(shrubs), (x, r.uniform(-30, 45), -0.4), r.uniform(0, 6.28), r.uniform(4, 8))
    g = Solid("lawn", M["lawn"])
    g.quad((-6000, -28, -0.03), (6000, -28, -0.03), (6000, 6000, -0.03), (-6000, 6000, -0.03))
    g.build()
