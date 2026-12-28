"""The RevvedUp film: an illustrative Gulf-coast property, modelled and lit in code.

Everything here is generated. There is no photo, scan or model of a real
building in it, so it must stay labelled as an illustration.
"""
import math
import random

import bpy
import numpy as np
from mathutils import Vector

from kit import Nodes, Solid, group, material, place, srgb, world_at

BAYS, BAY, FLOORS, STOREY, LOBBY, DEPTH = 8, 6.0, 8, 3.25, 5.0, 13.0
WIDTH = BAYS * BAY
POOL = (6.0, 33.0, -21.0, -11.0)  # x0 x1 y0 y1
DECK_Y = -27.0
R = random.Random(7)


def edge(x, floor):
    """How far a balcony reaches out at x. The wave shifts from floor to floor."""
    return 2.55 + 0.75 * math.sin(x * 0.262 + floor * 0.55)


# ---------------------------------------------------------------- materials

def make_materials():
    M = {}

    def stucco(n):
        p = world_at(n)
        col = n.mix(n.ramp(n.noise(p, 0.35), (0.35, 0.0), (0.75, 1.0)), "#efece4", "#e2ddd2")
        n.out(n("ShaderNodeBsdfPrincipled", Base_Color=col, Roughness=0.82, Normal=n.bump(n.noise(p, 60, 6), 0.12, 0.004)))
    M["stucco"] = material("stucco", stucco)
    M["white"] = material("white", color="#f1efea", rough=0.45)
    M["shade"] = material("shade", color="#8d877c", rough=0.8)
    M["metal"] = material("metal", color="#2c2d2e", rough=0.38, metal=0.85)
    M["steel"] = material("steel", color="#c9cbcb", rough=0.24, metal=1.0)

    def wood(base, dark, plank=0.0, axis="x", rough=0.5, joint=0.005):
        def build(n):
            along = (0.35, 7, 7) if axis == "x" else (7, 0.35, 7) if axis == "y" else (7, 7, 0.35)
            grain = n.noise(world_at(n, along), 2.2, 8, 0.62)
            col = n.mix(n.ramp(grain, (0.3, 0.0), (0.72, 1.0)), dark, base)
            h = grain
            if plank:
                sep = n("ShaderNodeSeparateXYZ", Vector=world_at(n))
                run = sep.outputs["Y" if axis == "x" else "X"]
                cell = n.math("DIVIDE", run, plank)
                rnd = n("ShaderNodeTexWhiteNoise", {"noise_dimensions": "1D"}, W=n.math("FLOOR", cell)).outputs[0]
                col = n.mix(n.math("MULTIPLY", rnd, 0.38), col, dark)
                gap = n.math("LESS_THAN", n.math("ABSOLUTE", n.math("SUBTRACT", n.math("FRACT", cell), 0.5)), 0.5 - joint / plank)
                col = n.mix(gap, "#1c1712", col)
                h = n.math("ADD", n.math("MULTIPLY", grain, 0.15), gap)
            n.out(n("ShaderNodeBsdfPrincipled", Base_Color=col, Roughness=rough, Normal=n.bump(h, 0.35, 0.006)))
        return build
    M["soffit"] = material("soffit", wood("#b98353", "#83542f", 0.14, "x", 0.42))
    M["teak"] = material("teak", wood("#a5764a", "#6f4a2b", 0, "x", 0.5))
    M["boards"] = material("boards", wood("#a99a86", "#74685a", 0.15, "y", 0.72))
    M["oak"] = material("oak", wood("#c4a47e", "#9c7a55", 0.19, "x", 0.34, 0.0012))
    M["decking"] = material("decking", wood("#a08a70", "#6f5f4e", 0, "x", 0.62))
    M["walnut"] = material("walnut", wood("#7a5437", "#43291a", 0, "x", 0.3))

    def pane(n):
        fres = n("ShaderNodeFresnel", IOR=1.5)
        body = n("ShaderNodeBsdfTransparent", Color=(0.80, 0.88, 0.87, 1))
        n.out(n("ShaderNodeMixShader", Fac=n.math("ADD", n.math("MULTIPLY", fres.outputs[0], 1.15), 0.035), i1=body, i2=n("ShaderNodeBsdfGlossy", Roughness=0.0, Color=(1, 1, 1, 1))))
    M["glass"] = material("glass", pane)

    def rail(n):
        fres = n("ShaderNodeFresnel", IOR=1.5)
        body = n("ShaderNodeBsdfTransparent", Color=(0.86, 0.95, 0.93, 1))
        n.out(n("ShaderNodeMixShader", Fac=n.math("MULTIPLY", fres.outputs[0], 0.9), i1=body, i2=n("ShaderNodeBsdfGlossy", Roughness=0.01, Color=(1, 1, 1, 1))))
    M["rail"] = material("rail", rail)

    def paving(n):
        p = world_at(n)
        brick = n("ShaderNodeTexBrick", {"offset": 0.5}, Vector=p, Color1=srgb("#d6cdbd"), Color2=srgb("#c8bdaa"), Mortar=srgb("#8f8677"), Scale=1.0, Mortar_Size=0.006, Brick_Width=1.2, Row_Height=0.6)
        stain = n.ramp(n.noise(p, 0.6, 6), (0.3, 0.78), (0.7, 1.0))
        col = n.mix(1.0, brick.outputs[0], stain, "MULTIPLY")
        pits = n.noise(p, 28, 6, 0.7)
        n.out(n("ShaderNodeBsdfPrincipled", Base_Color=col, Roughness=n.ramp(pits, (0.3, 0.42), (0.8, 0.7)), Normal=n.bump(n.math("SUBTRACT", n.math("MULTIPLY", pits, 0.25), brick.outputs[1]), 0.35, 0.006)))
    M["paving"] = material("paving", paving)
    M["coping"] = material("coping", color="#e6dfd1", rough=0.5)

    def tile(n):
        p = world_at(n)
        brick = n("ShaderNodeTexBrick", {"offset": 0.0}, Vector=p, Color1=srgb("#8fd0d2"), Color2=srgb("#6fbcc4"), Mortar=srgb("#c9e6e4"), Scale=1.0, Mortar_Size=0.006, Brick_Width=0.15, Row_Height=0.15)
        # Sunlight focused by the ripples, painted on: far cheaper than tracing it.
        warp = n("ShaderNodeVectorMath", {"operation": "ADD"}, i0=p, i1=n("ShaderNodeTexNoise", Vector=p, Scale=0.9).outputs[1])
        cell = n("ShaderNodeTexVoronoi", {"feature": "SMOOTH_F1"}, Vector=warp, Scale=1.5)
        web = n.math("POWER", cell.outputs[0], 3.2)
        col = n.mix(n.math("MULTIPLY", web, 1.7, True), brick.outputs[0], "#f4fffb")
        n.out(n("ShaderNodeBsdfPrincipled", Base_Color=col, Roughness=0.5, Emission_Color=n.mix(0.55, "#2fb3bd", col), Emission_Strength=0.55))
    M["tile"] = material("tile", tile)

    def water(ripple, deep):
        def build(n):
            p = world_at(n)
            t = n("ShaderNodeValue")
            t.name = "clock"
            wave = [n("ShaderNodeTexNoise", {"noise_dimensions": "4D"}, Vector=p, W=t.outputs[0], Scale=s, Detail=3, Roughness=0.5).outputs[0] for s in ripple]
            h = n.math("ADD", wave[0], n.math("MULTIPLY", wave[1], 0.35))
            norm = n.bump(h, 0.55 if not deep else 1.0, 0.055 if not deep else 0.9)
            if not deep:
                fres = n("ShaderNodeFresnel", IOR=1.33, Normal=norm)
                through = n("ShaderNodeBsdfRefraction", Color=(0.80, 0.965, 0.965, 1), Roughness=0.0, IOR=1.33, Normal=norm)
                shiny = n("ShaderNodeMixShader", Fac=fres.outputs[0], i1=through, i2=n("ShaderNodeBsdfGlossy", Roughness=0.0, Color=(1, 1, 1, 1), Normal=norm))
                ray = n("ShaderNodeLightPath")
                soft = n.math("MAXIMUM", ray.outputs["Is Shadow Ray"], ray.outputs["Is Diffuse Ray"])
                n.out(n("ShaderNodeMixShader", Fac=soft, i1=shiny, i2=n("ShaderNodeBsdfTransparent", Color=(0.75, 0.95, 0.95, 1))))
                return
            sep = n("ShaderNodeSeparateXYZ", Vector=p)
            far = n("ShaderNodeMapRange", Value=n.math("ADD", sep.outputs[1], n.math("MULTIPLY", n.noise(p, 0.05), 14)), From_Min=-66, From_Max=-190).outputs[0]
            col = n.ramp(far, (0.0, "#9fd8cc"), (0.12, "#4fb6b4"), (0.42, "#1c8792"), (1.0, "#0b4e63"))
            foam = n.ramp(n.noise(n("ShaderNodeMapping", Vector=p, Scale=(0.05, 0.55, 1)).outputs[0], 1.0, 7, 0.7), (0.60, 0.0), (0.68, 1.0))
            near = n.ramp(far, (0.0, 1.0), (0.05, 0.9), (0.16, 0.12), (0.22, 0.0))
            col = n.mix(n.math("MULTIPLY", foam, near), col, "#f5faf8")
            n.out(n("ShaderNodeBsdfPrincipled", Base_Color=col, Roughness=0.09, IOR=1.33, Normal=norm))
        return build
    M["pool"] = material("pool", water((1.5, 5.0), False))
    M["sea"] = material("sea", water((0.16, 0.75), True))

    def sand(n):
        p = world_at(n)
        col = n.ramp(n.noise(p, 0.5, 8), (0.3, "#e3d8c4"), (0.7, "#f3ecdf"))
        h = n.math("ADD", n.noise(p, 1.6, 8, 0.6), n.math("MULTIPLY", n.noise(p, 9, 4), 0.25))
        n.out(n("ShaderNodeBsdfPrincipled", Base_Color=col, Roughness=0.95, Normal=n.bump(h, 0.6, 0.12)))
    M["sand"] = material("sand", sand)

    def lawn(n):
        p = world_at(n)
        col = n.ramp(n.noise(p, 3, 10, 0.75), (0.32, "#3f5a24"), (0.7, "#6f8a3c"))
        n.out(n("ShaderNodeBsdfPrincipled", Base_Color=col, Roughness=0.9, Normal=n.bump(n.noise(p, 40, 6, 0.8), 0.9, 0.05)))
    M["lawn"] = material("lawn", lawn)

    def leaf(light, dark, through=0.35, rough=0.42):
        def build(n):
            tint = n("ShaderNodeAttribute", {"attribute_name": "tint"}).outputs[2]
            per = n("ShaderNodeObjectInfo").outputs["Random"]
            col = n.mix(tint, dark, light)
            col = n("ShaderNodeHueSaturation", Color=col, Hue=n.math("ADD", 0.485, n.math("MULTIPLY", per, 0.03)), Value=n.math("ADD", 0.85, n.math("MULTIPLY", per, 0.3)))
            face = n("ShaderNodeBsdfPrincipled", Base_Color=col, Roughness=rough)
            back = n("ShaderNodeBsdfTranslucent", Color=n.mix(0.4, col.outputs[0], "#a8c23c"))
            n.out(n("ShaderNodeMixShader", Fac=through, i1=face, i2=back))
        return build
    M["frond"] = material("frond", leaf("#7d9a45", "#3c5a22"))
    M["dry"] = material("dry", leaf("#b99b62", "#8a6c3e", 0.2, 0.7))
    M["shrub"] = material("shrub", leaf("#6d8c3a", "#2f4a1c", 0.3))
    M["grass"] = material("grass", leaf("#c3b878", "#7d8443", 0.4, 0.6))
    M["bloom"] = material("bloom", leaf("#f6eef0", "#d9869b", 0.4, 0.6))

    def bark(n):
        p = n("ShaderNodeTexCoord").outputs["Object"]
        z = n("ShaderNodeSeparateXYZ", Vector=p).outputs[2]
        ring = n("ShaderNodeTexWave", {"wave_type": "BANDS", "bands_direction": "Z"}, Vector=p, Scale=2.1, Distortion=2.0, Detail=3).outputs[1]
        col = n.mix(n.math("ADD", n.math("MULTIPLY", ring, 0.45), n.math("MULTIPLY", n.noise(p, 5, 6), 0.5)), "#75675a", "#a39786")
        n.out(n("ShaderNodeBsdfPrincipled", Base_Color=col, Roughness=0.9, Normal=n.bump(n.math("ADD", ring, n.noise(p, 14, 6)), 0.8, 0.03)))
    M["bark"] = material("bark", bark)

    def fabric(color, weave=220, dark=0.82):
        def build(n):
            p = n("ShaderNodeTexCoord").outputs["Object"]
            t = n.noise(p, weave, 2, 0.7)
            c = srgb(color)
            col = n.mix(n.ramp(t, (0.35, 0.0), (0.65, 1.0)), tuple(x * dark for x in c[:3]) + (1,), c)
            soft = n.noise(p, 5, 3)
            n.out(n("ShaderNodeBsdfPrincipled", Base_Color=col, Roughness=0.95, Sheen_Weight=0.25, Normal=n.bump(n.math("ADD", n.math("MULTIPLY", t, 0.06), soft), 0.35, 0.03)))
        return build
    M["cushion"] = material("cushion", fabric("#ece7dc"))
    M["linen"] = material("linen", fabric("#d8cfbe"))
    M["navycloth"] = material("navycloth", fabric("#1d4a62"))
    M["sagecloth"] = material("sagecloth", fabric("#b9cc85"))

    def canvas(n):
        face = n("ShaderNodeBsdfPrincipled", Base_Color=srgb("#f3efe5"), Roughness=0.9)
        n.out(n("ShaderNodeMixShader", Fac=0.4, i1=face, i2=n("ShaderNodeBsdfTranslucent", Color=srgb("#f6e9cf"))))
    M["canvas"] = material("canvas", canvas)

    def sheer(n):
        n.out(n("ShaderNodeMixShader", Fac=0.32, i1=n("ShaderNodeMixShader", Fac=0.5, i1=n("ShaderNodeBsdfDiffuse", Color=srgb("#f4f0e8")), i2=n("ShaderNodeBsdfTranslucent", Color=srgb("#f4f0e8"))), i2=n("ShaderNodeBsdfTransparent")))
    M["sheer"] = material("sheer", sheer)

    def room(n):
        # Rooms carry their own soft light (stored per wall), so hundreds of lit
        # windows cost nothing to trace.
        on = n("ShaderNodeAttribute", {"attribute_name": "tint"}).outputs[2]
        z = n("ShaderNodeSeparateXYZ", Vector=world_at(n)).outputs[2]
        level = n("ShaderNodeValue")
        level.name, level.outputs[0].default_value = "evening", 0.4
        up = n.math("FRACT", n.math("DIVIDE", n.math("SUBTRACT", z, LOBBY), STOREY))
        n.out(n("ShaderNodeBsdfPrincipled", Base_Color=srgb("#a99c8a"), Roughness=0.8, Emission_Color=srgb("#ffc98a"), Emission_Strength=n.math("MULTIPLY", n.math("MULTIPLY", on, level), n("ShaderNodeMapRange", Value=up, From_Min=0, From_Max=1, To_Min=0.35, To_Max=1.3).outputs[0])))
    M["room"] = material("room", room)

    def lamp(strength, color="#ffcf96"):
        return lambda n: n.out(n("ShaderNodeEmission", Color=srgb(color), Strength=strength))
    M["lamp"] = material("lamp", lamp(14))
    M["strip"] = material("strip", lamp(5))
    for k in ("room", "tile", "lamp"):  # let paths find these by chance: hundreds of tiny lights are slow to aim at
        M[k].cycles.emission_sampling = "NONE"
    return M


# ---------------------------------------------------------------- planting

def make_palm(M, seed, height):
    r = random.Random(seed)
    lean, sway = r.uniform(0.3, 1.1), r.uniform(0, 6.28)
    top = Vector((math.cos(sway) * lean, math.sin(sway) * lean, height))
    trunk = Solid("trunk", M["bark"], smooth=True)
    path, radii = [], []
    for i in range(34):
        u = i / 33
        path.append((top.x * u ** 1.8, top.y * u ** 1.8, height * u))
        radii.append(0.20 - 0.075 * u + 0.12 * math.exp(-u * 16) + (0.012 if i % 2 else 0))
    trunk.tube(path, radii, 14)
    boots = Solid("boots", M["dry"])
    leaves, dead = Solid("fronds", M["frond"], smooth=True), Solid("dead", M["dry"], smooth=True)
    count = 34
    for k in range(count):
        age = k / count  # 0 is the newest, upright; 1 hangs down
        out = leaves if age < 0.93 else dead
        turn = k * 2.39996 + r.uniform(-0.2, 0.2)
        rise = math.radians(78 - 112 * age + r.uniform(-7, 7))
        length = r.uniform(2.5, 3.1) * (0.75 + 0.25 * min(1, age * 4))
        droop = r.uniform(1.0, 1.35) * (0.55 + 0.45 * math.cos(rise * 0.8))
        n = 46
        p, a, spine = top.copy(), rise, []
        for i in range(n + 1):
            spine.append(p.copy())
            d = Vector((math.cos(turn) * math.cos(a), math.sin(turn) * math.cos(a), math.sin(a)))
            p = p + d * (length / n)
            a -= droop / n * (0.4 + 1.4 * i / n)
        out.tube(spine[::5] + [spine[-1]], [0.022 * (1 - i / 11) + 0.003 for i in range(len(spine[::5]) + 1)], 5, tint=0.9)
        side = Vector((-math.sin(turn), math.cos(turn), 0))
        for i in range(5, n):
            u = i / n
            along = (spine[i + 1] - spine[i]).normalized()
            up = side.cross(along).normalized() * -1
            if up.z < 0 and age < 0.3:
                up = -up
            size = 0.78 * math.sin(math.pi * min(1, 0.12 + u * 0.93)) ** 0.6 + 0.08
            for s in (-1, 1):
                j = r.uniform(-0.12, 0.12)
                dirn = (side * s * 0.86 + along * (0.55 + 0.5 * u + j) + up * r.uniform(0.02, 0.32)).normalized()
                w = along * 0.021
                b = spine[i]
                q = b + dirn * size * 0.5
                e = b + dirn * size * r.uniform(0.9, 1.05) + Vector((0, 0, -0.30 * size * r.uniform(0.7, 1.4)))
                out.add([b - w * 0.6, b + w * 0.6, q + w, q - w, e], [(0, 1, 2, 3), (3, 2, 4)], 0.25 + 0.6 * r.random() * (1 - age * 0.6))
    return group(f"palm{seed}", [trunk.build(), leaves.build(), dead.build()])


def make_shrub(M, seed, w=0.7, h=0.8, leaves=1500, size=0.085, bloom=0.0):
    r = random.Random(seed)
    s, b = Solid("shrub", M["shrub"]), Solid("bloom", M["bloom"])
    lumps = [(r.uniform(-w, w) * 0.6, r.uniform(-w, w) * 0.6, r.uniform(0.35, 0.72) * h, r.uniform(0.35, 0.55) * w) for _ in range(9)]
    for _ in range(leaves):
        cx, cy, cz, cr = r.choice(lumps)
        d = Vector((r.gauss(0, 1), r.gauss(0, 1), r.gauss(0.25, 1))).normalized()
        p = Vector((cx, cy, cz)) + d * cr * r.uniform(0.72, 1.05)
        p.z = max(0.03, p.z)
        a = (d + Vector((r.uniform(-0.7, 0.7), r.uniform(-0.7, 0.7), r.uniform(-0.2, 0.8)))).normalized()
        q = a.cross(Vector((r.random(), r.random(), r.random()))).normalized()
        k = size * r.uniform(0.7, 1.3)
        use = b if r.random() < bloom and d.z > -0.1 else s
        use.quad(p - q * k * 0.3, p + a * k * 0.5 - q * k * 0.42, p + a * k * 1.25, p + a * k * 0.5 + q * k * 0.42, r.random() * (0.35 + 0.65 * max(0, d.z)))
    return group(f"shrub{seed}", [s.build()] + ([b.build()] if b.verts else []))


def make_grass(M, seed, blades=190, h=0.95, mat="grass", spread=0.2):
    r = random.Random(seed)
    s = Solid("tuft", M[mat])
    for _ in range(blades):
        t, d = r.uniform(0, 6.28), r.uniform(0, spread)
        b = Vector((math.cos(t) * d, math.sin(t) * d, 0))
        o = Vector((math.cos(t + r.uniform(-0.6, 0.6)), math.sin(t + r.uniform(-0.6, 0.6)), 0))
        k, out = h * r.uniform(0.55, 1.1), r.uniform(0.15, 0.7)
        w = o.cross(Vector((0, 0, 1))) * 0.006
        pts = [b, b + o * k * out * 0.25 + Vector((0, 0, k * 0.55)), b + o * k * out * 0.75 + Vector((0, 0, k * 0.88)), b + o * k * out * 1.25 + Vector((0, 0, k * 0.9))]
        s.add([pts[0] - w, pts[0] + w, pts[1] + w, pts[1] - w, pts[2] + w * 0.7, pts[2] - w * 0.7, pts[3]], [(0, 1, 2, 3), (3, 2, 4, 5), (5, 4, 6)], r.random())
    return group(f"tuft{seed}{mat}", [s.build()])


# ---------------------------------------------------------------- building

def curve(floor, x0=0.0, x1=WIDTH, step=0.5, inset=0.0):
    n = int(round((x1 - x0) / step))
    return [(x0 + i * step, -edge(x0 + i * step, floor) + inset) for i in range(n + 1)]


def make_building(M, lit=0.62):
    r = random.Random(21)
    wall, slab, soffit = Solid("walls", M["stucco"], 0.015), Solid("slabs", M["white"], 0.03), Solid("soffits", M["soffit"])
    frame, glass, rail, post = Solid("frames", M["metal"], 0.004), Solid("panes", M["glass"]), Solid("rails", M["rail"]), Solid("posts", M["steel"])
    room, sheer, furn, lamp, floor_ = Solid("rooms", M["room"]), Solid("sheers", M["sheer"], smooth=True), Solid("furniture", M["cushion"], 0.03), Solid("lamps", M["lamp"]), Solid("floors", M["oak"])
    dark = Solid("dark", M["walnut"], 0.01)

    for f in range(FLOORS + 1):
        z = LOBBY + f * STOREY
        front = curve(f)
        slab.prism(front + [(WIDTH, 0.4), (0, 0.4)], z - 0.30, z)
        inner = curve(f, inset=0.10)
        soffit.prism([(min(max(x, 0.1), WIDTH - 0.1), y) for x, y in inner] + [(WIDTH - 0.1, -0.02), (0.1, -0.02)], z - 0.325, z - 0.302)
        if f == FLOORS:
            break
        # Balustrade: clear panels on slim posts, following the curve.
        line = curve(f, 0.1, WIDTH - 0.1, (WIDTH - 0.2) / 40, 0.10)
        for i, ((xa, ya), (xb, yb)) in enumerate(zip(line, line[1:])):
            g = 0.02
            dx, dy = xb - xa, yb - ya
            rail.quad((xa + dx * g, ya + dy * g, z + 0.09), (xb - dx * g, yb - dy * g, z + 0.09), (xb - dx * g, yb - dy * g, z + 1.06), (xa + dx * g, ya + dy * g, z + 1.06))
            post.box(xa - 0.012, xa + 0.012, ya - 0.02, ya + 0.02, z, z + 1.08)
        post.tube([(x, y, z + 1.1) for x, y in line], 0.024, 8)

    for f in range(FLOORS):
        z0 = LOBBY + f * STOREY
        z1 = z0 + STOREY - 0.30
        for b in range(BAYS):
            x0, x1 = b * BAY, (b + 1) * BAY
            # Blade wall between homes.
            wall.box(x0 - 0.14, x0 + 0.14, -edge(x0, f) + 0.55 if b else -edge(0, f) + 0.12, DEPTH, z0, z1)
            on = 0.0
            if r.random() < lit:
                on = r.uniform(0.7, 1.9)
            bx0, bx1, by = x0 + 0.14, x1 - 0.14, 5.4
            room.quad((bx0, by, z0), (bx1, by, z0), (bx1, by, z1), (bx0, by, z1), on)
            room.quad((bx0, 0.1, z0), (bx0, by, z0), (bx0, by, z1), (bx0, 0.1, z1), on * 0.8)
            room.quad((bx1, by, z0), (bx1, 0.1, z0), (bx1, 0.1, z1), (bx1, by, z1), on * 0.8)
            room.quad((bx0, 0.1, z1 - 0.01), (bx0, by, z1 - 0.01), (bx1, by, z1 - 0.01), (bx1, 0.1, z1 - 0.01), on * 1.1)
            floor_.quad((bx0, 0.0, z0 + 0.01), (bx1, 0.0, z0 + 0.01), (bx1, by, z0 + 0.01), (bx0, by, z0 + 0.01))
            # Sliding doors, floor to ceiling.
            n = 4
            for i in range(n + 1):
                x = bx0 + (bx1 - bx0) * i / n
                frame.box(x - 0.035, x + 0.035, -0.03, 0.09, z0, z1)
            frame.box(bx0, bx1, -0.03, 0.09, z0, z0 + 0.06)
            frame.box(bx0, bx1, -0.03, 0.09, z1 - 0.09, z1)
            glass.quad((bx0, 0.03, z0 + 0.05), (bx1, 0.03, z0 + 0.05), (bx1, 0.03, z1 - 0.05), (bx0, 0.03, z1 - 0.05))
            for a, c in ((bx0 + 0.1, bx0 + r.uniform(0.6, 1.5)), (bx1 - r.uniform(0.6, 1.5), bx1 - 0.1)):
                k = int((c - a) / 0.045)
                pts = [(a + (c - a) * i / k, 0.33 + 0.055 * math.sin(i * 1.25)) for i in range(k + 1)]
                for (xa, ya), (xb, yb) in zip(pts, pts[1:]):
                    sheer.quad((xa, ya, z0 + 0.03), (xb, yb, z0 + 0.03), (xb, yb, z1 - 0.05), (xa, ya, z1 - 0.05))
            # A few shapes inside so the windows have depth.
            cx = (bx0 + bx1) / 2
            furn.box(cx - 1.2, cx + 1.2, 3.4, 4.3, z0 + 0.12, z0 + 0.45).box(cx - 1.2, cx + 1.2, 4.1, 4.4, z0 + 0.4, z0 + 0.9)
            dark.box(cx - 0.9, cx + 0.9, 5.3, 5.38, z0 + 1.35, z0 + 2.3)
            if on:
                lamp.tube([(cx + 1.75, 4.4, z0 + 1.35), (cx + 1.75, 4.4, z0 + 1.65)], [0.17, 0.11], 12)
            # Balcony table and chairs.
            if r.random() < 0.8:
                y = -edge(cx, f) * 0.5
                dark.box(cx - 0.35, cx + 0.35, y - 0.35, y + 0.35, z0 + 0.42, z0 + 0.46).box(cx - 0.03, cx + 0.03, y - 0.03, y + 0.03, z0, z0 + 0.42)
                for s in (-1, 1):
                    q = cx + s * 1.05
                    furn.box(q - 0.34, q + 0.34, y - 0.36, y + 0.36, z0 + 0.22, z0 + 0.42).box(q - 0.34, q + 0.34, y + 0.26, y + 0.40, z0 + 0.40, z0 + 0.82)
                    dark.box(q - 0.38, q - 0.34, y - 0.38, y + 0.40, z0, z0 + 0.60).box(q + 0.34, q + 0.38, y - 0.38, y + 0.40, z0, z0 + 0.60)
        wall.box(WIDTH - 0.14, WIDTH + 0.14, -edge(WIDTH, f) + 0.12, DEPTH, z0, z1)
    # Solid end walls, back and top.
    top = LOBBY + FLOORS * STOREY
    wall.box(-0.35, 0.2, 0.4, DEPTH, 0, top + 1.2).box(WIDTH - 0.2, WIDTH + 0.35, 0.4, DEPTH, 0, top + 1.2)
    wall.box(-0.35, WIDTH + 0.35, DEPTH - 0.3, DEPTH, 0, top + 1.2)
    slab.box(0, WIDTH, 0, DEPTH, top - 0.3, top)
    # Roof terrace and pergola.
    wall.box(14, 34, 4, DEPTH, top, top + 3.0)
    slab.box(12.5, 35.5, 1.2, DEPTH + 0.4, top + 3.0, top + 3.3)
    soffit.box(12.7, 35.3, 1.4, 4, top + 2.97, top + 2.995)
    for i in range(12):
        x = 12.9 + i * 2.02
        frame.box(x - 0.05, x + 0.05, 1.4, 1.5, top, top + 3)

    # Lobby: tall glass, timber wall, columns, warm light.
    for i in range(BAYS * 2 + 1):
        x = i * BAY / 2
        frame.box(x - 0.04, x + 0.04, 1.4, 1.56, 0, LOBBY - 0.3)
    glass.quad((0, 1.48, 0), (WIDTH, 1.48, 0), (WIDTH, 1.48, LOBBY - 0.3), (0, 1.48, LOBBY - 0.3))
    frame.box(0, WIDTH, 1.4, 1.56, 2.75, 2.83)
    room.quad((0, 8, 0), (WIDTH, 8, 0), (WIDTH, 8, LOBBY), (0, 8, LOBBY), 0.9)
    room.quad((0, 1.5, LOBBY - 0.31), (0, 8, LOBBY - 0.31), (WIDTH, 8, LOBBY - 0.31), (WIDTH, 1.5, LOBBY - 0.31), 1.0)
    floor_.quad((0, 1.4, 0.015), (WIDTH, 1.4, 0.015), (WIDTH, 8, 0.015), (0, 8, 0.015))
    for i in range(BAYS + 1):
        x = min(max(i * BAY, 0.4), WIDTH - 0.4)
        wall.tube([(x, -1.5, 0), (x, -1.5, LOBBY - 0.3)], 0.30, 32)
    for i in range(BAYS):
        x = i * BAY + 3
        dark.box(x - 1.6, x + 1.6, 7.8, 7.95, 0, 3.4)
        furn.box(x - 1.3, x + 1.3, 5.2, 6.1, 0.12, 0.45).box(x - 1.3, x + 1.3, 5.95, 6.2, 0.4, 0.85)
        for y in (-0.6, 3.0):
            lamp.tube([(x, y, LOBBY - 0.335), (x, y, LOBBY - 0.33)], 0.07, 12)
            for q in (-1.5, 1.5):
                lamp.tube([(x + q, y, LOBBY - 0.335), (x + q, y, LOBBY - 0.33)], 0.07, 12)
    for s in (wall, slab, soffit, frame, glass, rail, post, room, sheer, furn, lamp, floor_, dark):
        s.build()


# ---------------------------------------------------------------- pool deck

def make_lounger(M):
    fr, cu, tw = Solid("lounger", M["teak"], 0.006), Solid("pad", M["cushion"], 0.035), Solid("towel", M["navycloth"], 0.02)
    for x in (-0.33, 0.33):
        fr.box(x - 0.025, x + 0.025, -1.0, 1.0, 0.24, 0.31)
        for y in (-0.92, 0.35, 0.92):
            fr.box(x - 0.025, x + 0.025, y - 0.03, y + 0.03, 0, 0.26)
    for i in range(13):
        y = -0.95 + i * 0.105
        fr.box(-0.33, 0.33, y - 0.035, y + 0.035, 0.29, 0.31)
    cu.box(-0.33, 0.33, -0.99, 0.34, 0.31, 0.41)
    a = math.radians(38)
    c, s, L = math.cos(a), math.sin(a), 0.78
    def back(o, t0, t1, l0, l1, x):
        v = [(sx * x, 0.34 + l * c - t * s, 0.31 + l * s + t * c) for t in (t0, t1) for l in (l0, l1) for sx in (-1, 1)]
        o.add(v, [(0, 2, 3, 1), (4, 5, 7, 6), (0, 1, 5, 4), (2, 6, 7, 3), (0, 4, 6, 2), (1, 3, 7, 5)])
    back(fr, -0.03, 0.0, 0, L, 0.35)
    back(cu, 0.0, 0.10, 0, L, 0.33)
    back(cu, 0.10, 0.19, L - 0.30, L - 0.02, 0.27)
    tw.tube([(-0.24, -0.74, 0.475), (0.24, -0.74, 0.475)], 0.065, 14)
    return group("lounger", [fr.build(), cu.build(), tw.build()])


def make_umbrella(M):
    po, ca, ba = Solid("pole", M["teak"], smooth=True), Solid("canopy", M["canvas"]), Solid("base", M["coping"], 0.02)
    po.tube([(0, 0, 0), (0, 0, 2.85)], 0.026, 14)
    ba.box(-0.3, 0.3, -0.3, 0.3, 0, 0.09)
    n, rad = 8, 1.55
    rim = [(math.cos(2 * math.pi * (i + 0.5) / n) * rad, math.sin(2 * math.pi * (i + 0.5) / n) * rad, 2.22) for i in range(n)]
    for i in range(n):
        a, b = Vector(rim[i]), Vector(rim[(i + 1) % n])
        t = Vector((0, 0, 2.80))
        steps, rows = 6, []
        for k in range(steps + 1):
            u = k / steps
            p, q = t.lerp(a, u), t.lerp(b, u)
            m = p.lerp(q, 0.5) - Vector((0, 0, 0.07 * u))
            rows.append((p - Vector((0, 0, 0.05 * math.sin(math.pi * u))), m - Vector((0, 0, 0.05 * math.sin(math.pi * u))), q - Vector((0, 0, 0.05 * math.sin(math.pi * u)))))
        for r0, r1 in zip(rows, rows[1:]):
            ca.quad(r0[0], r1[0], r1[1], r0[1]).quad(r0[1], r1[1], r1[2], r0[2])
        e = rows[-1]
        d = Vector((0, 0, -0.16))
        ca.quad(e[0], e[0] + d, e[1] + d, e[1]).quad(e[1], e[1] + d, e[2] + d, e[2])
        po.tube([(0, 0, 2.18), tuple(a.lerp(t, 0.45) - Vector((0, 0, 0.05)))], 0.010, 6)
    return group("umbrella", [po.build(), ca.build(), ba.build()])


def make_sofa(M, w=2.3):
    fr, cu, pi = Solid("sofa", M["teak"], 0.01), Solid("seat", M["cushion"], 0.05), Solid("pillow", M["navycloth"], 0.05)
    fr.box(-w / 2, w / 2, -0.45, 0.45, 0.10, 0.20).box(-w / 2, -w / 2 + 0.08, -0.45, 0.45, 0, 0.58).box(w / 2 - 0.08, w / 2, -0.45, 0.45, 0, 0.58).box(-w / 2, w / 2, 0.39, 0.45, 0.2, 0.66)
    n = 3
    for i in range(n):
        a = -w / 2 + 0.10 + (w - 0.2) * i / n
        b = a + (w - 0.2) / n - 0.01
        cu.box(a, b, -0.44, 0.38, 0.20, 0.42).box(a, b, 0.16, 0.38, 0.42, 0.82)
    pi.box(-w / 2 + 0.18, -w / 2 + 0.62, 0.02, 0.17, 0.43, 0.83)
    return group("sofa", [fr.build(), cu.build(), pi.build()])


def scatter(r, col, n, x0, x1, y0, y1, z=0.0, lo=0.75, hi=1.25):
    for _ in range(n):
        place(r.choice(col), (r.uniform(x0, x1), r.uniform(y0, y1), z), r.uniform(0, 6.28), r.uniform(lo, hi))


def make_grounds(M):
    r = random.Random(4)
    px0, px1, py0, py1 = POOL
    pave, cope, tile, water, wall = Solid("paving", M["paving"]), Solid("coping", M["coping"], 0.02), Solid("tile", M["tile"]), Solid("water", M["pool"]), Solid("planter", M["stucco"], 0.02)
    for a in ((-14, px0, DECK_Y, 1.4), (px1, 62, DECK_Y, 1.4), (px0, px1, DECK_Y, py0), (px0, px1, py1, 1.4)):
        pave.quad((a[0], a[2], 0), (a[1], a[2], 0), (a[1], a[3], 0), (a[0], a[3], 0))
    w = 0.42
    cope.box(px0 - w, px1 + w, py0 - w, py0, -0.12, 0.045).box(px0 - w, px1 + w, py1, py1 + w, -0.12, 0.045).box(px0 - w, px0, py0, py1, -0.12, 0.045).box(px1, px1 + w, py0, py1, -0.12, 0.045)
    d = -1.55
    tile.quad((px0, py0, d), (px1, py0, d), (px1, py1, d), (px0, py1, d))
    for a, b in (((px0, py0), (px1, py0)), ((px1, py0), (px1, py1)), ((px1, py1), (px0, py1)), ((px0, py1), (px0, py0))):
        tile.quad((a[0], a[1], d), (b[0], b[1], d), (b[0], b[1], 0), (a[0], a[1], 0))
    for i in range(3):  # entry steps and a sun shelf
        tile.box(px0, px0 + 4.2 - i * 0.0 + i * 0.4, py0, py1, d, -0.28 - i * 0.35)
    water.quad((px0, py0, -0.07), (px1, py0, -0.07), (px1, py1, -0.07), (px0, py1, -0.07))

    # Low garden walls round the deck.
    beds = [(-14, 5, -8.6, -5.6), (34.8, 50, -8.6, -5.6), (-14, 18, DECK_Y - 2.2, DECK_Y), (24, 62, DECK_Y - 2.2, DECK_Y), (52, 62, -6, 1)]
    soil = Solid("soil", M["lawn"])
    for x0, x1, y0, y1 in beds:
        t = 0.16
        wall.box(x0, x1, y0, y0 + t, 0, 0.42).box(x0, x1, y1 - t, y1, 0, 0.42).box(x0, x0 + t, y0, y1, 0, 0.42).box(x1 - t, x1, y0, y1, 0, 0.42)
        soil.quad((x0 + t, y0 + t, 0.34), (x1 - t, y0 + t, 0.34), (x1 - t, y1 - t, 0.34), (x0 + t, y1 - t, 0.34))
    for s in (pave, cope, tile, water, wall, soil):
        s.build()

    palms = [make_palm(M, i, h) for i, h in enumerate((8.2, 9.6, 7.0, 10.6))]
    shrubs = [make_shrub(M, i) for i in range(4)] + [make_shrub(M, 9, bloom=0.16)]
    tufts = [make_grass(M, i) for i in range(3)]
    greens = [make_grass(M, i + 5, 150, 0.6, "shrub", 0.14) for i in range(2)]
    for x0, x1, y0, y1 in beds:
        area = (x1 - x0) * (y1 - y0)
        scatter(r, shrubs, int(area * 0.62), x0 + 0.5, x1 - 0.5, y0 + 0.6, y1 - 0.6, 0.30, 0.6, 1.0)
        scatter(r, greens + tufts[:1], int(area * 0.9), x0 + 0.3, x1 - 0.3, y0 + 0.3, y0 + 0.8, 0.32, 0.7, 1.1)
    for x, y, k in ((-10, -7, 1), (-3, -7.2, 0), (3, -6.9, 3), (37, -7.1, 0), (43.5, -7, 3), (48.5, -7.2, 2), (-9, -28, 2), (0, -28.1, 0), (9, -28.2, 1), (15.5, -28, 2), (27, -28.1, 0), (36, -28.2, 3), (45, -28, 1), (55, -3, 1), (59, -4, 0), (57, -28, 2)):
        place(palms[k], (x, y, 0.3), r.uniform(0, 6.28), r.uniform(0.92, 1.12))

    lounger, umbrella, sofa = make_lounger(M), make_umbrella(M), make_sofa(M)
    for i in range(9):
        x = px0 + 1.6 + i * 3.0
        for y, turn in ((py1 + 2.0, 0.0), (py0 - 2.2, math.pi)):
            for s in (-0.55, 0.55):
                place(lounger, (x + s, y, 0), turn + r.uniform(-0.03, 0.03))
            if i % 2 == 0:
                place(umbrella, (x + 1.5, y + (0.7 if turn == 0 else -0.7), 0), r.uniform(0, 0.7))
    for x in (38.5, 44.5):
        place(sofa, (x, -11.6, 0), 0.0)
        place(sofa, (x - 1.9, -13.9, 0), math.pi / 2)
        place(sofa, (x + 1.9, -13.9, 0), -math.pi / 2)
    fire, flame = Solid("fire", M["shade"], 0.03), Solid("flame", M["strip"])
    for x in (38.5, 44.5):
        fire.box(x - 0.6, x + 0.6, -14.4, -13.2, 0, 0.42)
        flame.box(x - 0.35, x + 0.35, -13.95, -13.65, 0.42, 0.46)
    bol, glow = Solid("bollards", M["metal"], 0.005), Solid("glow", M["lamp"])
    for i in range(12):
        x = -10 + i * 5.6
        for y in (DECK_Y + 0.6,):
            bol.box(x - 0.06, x + 0.06, y - 0.06, y + 0.06, 0, 0.78)
            glow.box(x - 0.05, x + 0.05, y - 0.05, y + 0.05, 0.66, 0.73)
    for s in (fire, flame, bol, glow):
        s.build()

    # Boardwalk down to the beach.
    walk, rails = Solid("walk", M["boards"], 0.006), Solid("walkrail", M["boards"], 0.008)
    walk.box(19.6, 22.4, -62, DECK_Y, 0.02, 0.10)
    for x in (19.6, 22.4):
        for i in range(17):
            y = DECK_Y - 1 - i * 2.1
            rails.box(x - 0.05, x + 0.05, y - 0.05, y + 0.05, -1, 1.05)
        rails.box(x - 0.07, x + 0.07, -61, DECK_Y - 0.6, 1.03, 1.08).box(x - 0.02, x + 0.02, -61, DECK_Y - 0.6, 0.55, 0.62)
    walk.build(), rails.build()

    make_shore(M, r, tufts)
    lawn = Solid("lawn", M["lawn"])
    lawn.quad((-6000, 1.4, -0.03), (6000, 1.4, -0.03), (6000, 6000, -0.03), (-6000, 6000, -0.03))
    lawn.quad((-6000, -28, -0.04), (-14, -28, -0.04), (-14, 1.4, -0.04), (-6000, 1.4, -0.04)).quad((62, -28, -0.04), (6000, -28, -0.04), (6000, 1.4, -0.04), (62, 1.4, -0.04))
    lawn.build()
    # Neighbouring greenery, only ever seen far off.
    for _ in range(170):
        x = r.choice((r.uniform(-130, -18), r.uniform(66, 180)))
        place(r.choice(palms), (x, r.uniform(-22, 60), -0.2), r.uniform(0, 6.28), r.uniform(0.7, 1.15))
    for _ in range(520):
        x = r.choice((r.uniform(-120, -15), r.uniform(63, 170)))
        place(r.choice(shrubs), (x, r.uniform(-26, 40), -0.2), r.uniform(0, 6.28), r.uniform(1.6, 4.2))
    for _ in range(420):  # the tree line behind
        x, y = r.uniform(-190, 240), r.uniform(20, 95)
        place(r.choice(shrubs), (x, y, -0.4), r.uniform(0, 6.28), r.uniform(4.0, 8.5))
    for _ in range(150):
        place(r.choice(palms), (r.uniform(-170, 210), r.uniform(18, 80), -0.2), r.uniform(0, 6.28), r.uniform(0.8, 1.35))
    for _ in range(26):
        place(r.choice(shrubs), (r.uniform(-16, -1.4), r.uniform(1.8, 15), -0.1), r.uniform(0, 6.28), r.uniform(1.2, 2.6))


def ground(x, y):
    """Height of the dunes and beach."""
    if y > DECK_Y - 2.2:
        return -0.05
    u = min(1, (DECK_Y - 2.2 - y) / 6)
    dune = 1.15 * math.exp(-((y + 38) / 6.5) ** 2) * (0.62 + 0.38 * math.sin(x * 0.17 + 1.3) * math.cos(x * 0.071 + y * 0.2))
    path = 1 - 0.95 * math.exp(-((x - 21) / 3.2) ** 2)
    slope = -max(0, -48 - y) * 0.055
    return -0.05 + u * dune * path + slope


def make_shore(M, r, tufts):
    xs, ys = np.arange(-260, 300, 2.0), np.concatenate([np.arange(-90, -26, 0.8), [-26]])
    s = Solid("sand", M["sand"], smooth=True)
    s.verts = [(float(x), float(y), ground(x, y) + 0.03 * math.sin(x * 1.3 + y) * math.sin(y * 1.9)) for y in ys for x in xs]
    n = len(xs)
    s.faces = [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(len(ys) - 1) for i in range(n - 1)]
    s.tints = [0.0] * len(s.faces)
    s.build()
    sea = Solid("sea", M["sea"])
    sea.quad((-6000, -9000, -1.05), (6000, -9000, -1.05), (6000, -60, -1.05), (-6000, -60, -1.05))
    sea.build()
    for _ in range(1500):
        x, y = r.uniform(-60, 100), r.gauss(-37.5, 4.2)
        if y > DECK_Y - 2.6 or y < -50 or abs(x - 21) < 2.0:
            continue
        place(r.choice(tufts), (x, y, ground(x, y) - 0.04), r.uniform(0, 6.28), r.uniform(0.6, 1.25))


# ---------------------------------------------------------------- light

def set_sky(elevation, azimuth, strength=0.14, sun=1.0, clouds=0.5):
    """A physical sky with thin high cloud. Azimuth is in degrees, clockwise from north (+Y)."""
    w = bpy.context.scene.world or bpy.data.worlds.new("sky")
    bpy.context.scene.world = w
    w.use_nodes = True
    n = Nodes(w.node_tree, "ShaderNodeOutputWorld")
    sky = n("ShaderNodeTexSky", {"sky_type": "MULTIPLE_SCATTERING", "sun_elevation": math.radians(elevation), "sun_rotation": math.radians(azimuth), "sun_intensity": sun, "sun_size": math.radians(1.2), "air_density": 1.0, "aerosol_density": 1.6, "ozone_density": 2.2})
    d = n("ShaderNodeTexCoord").outputs["Generated"]
    s = n("ShaderNodeSeparateXYZ", Vector=d)
    z = n.math("ADD", n.math("MAXIMUM", s.outputs[2], 0.0), 0.09)
    flat = n("ShaderNodeCombineXYZ", X=n.math("DIVIDE", s.outputs[0], z), Y=n.math("DIVIDE", s.outputs[1], z), Z=0.0)
    p = n("ShaderNodeMapping", Vector=flat, Rotation=(0, 0, 0.5), Scale=(0.42, 1.15, 1)).outputs[0]
    warp = n("ShaderNodeVectorMath", {"operation": "ADD"}, i0=p, i1=n("ShaderNodeTexNoise", Vector=p, Scale=0.8, Detail=5).outputs[1])
    c = n.ramp(n.noise(warp, 0.95, 11, 0.62), (0.47, 0.0), (0.80, 1.0))
    fade = n("ShaderNodeMapRange", Value=s.outputs[2], From_Min=0.015, From_Max=0.16).outputs[0]
    amount = n.math("MULTIPLY", n.math("MULTIPLY", c, fade), clouds)
    low = max(0.0, min(1.0, (elevation - 2) / 30))
    lit = n.mix(low, (1.0, 0.62, 0.42, 1), (1, 0.98, 0.95, 1))
    glow = n("ShaderNodeVectorMath", {"operation": "SCALE"}, i0=lit)
    glow.inputs["Scale"].default_value = (2.2 + 5.5 * low)
    col = n.mix(amount, sky.outputs[0], glow.outputs[0])
    n.out(n("ShaderNodeBackground", Color=col, Strength=strength))


def set_dial(name, value):
    """Turns a named knob in every material that has it: "evening" (window light) or "clock" (ripples)."""
    for m in bpy.data.materials:
        node = m.node_tree and m.node_tree.nodes.get(name)
        if node:
            node.outputs[0].default_value = value
