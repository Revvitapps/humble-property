"""Modelling and material helpers for the property film. See property.py."""
import math
import random

import bpy
import numpy as np
from mathutils import Matrix, Vector


class Solid:
    """Collects simple shapes and becomes one mesh object with one material."""

    def __init__(self, name, material, bevel=0.0, smooth=False):
        self.name, self.material, self.bevel, self.smooth = name, material, bevel, smooth
        self.verts, self.faces, self.tints = [], [], []

    def add(self, verts, faces, tint=0.0):
        base = len(self.verts)
        self.verts += [tuple(v) for v in verts]
        self.faces += [tuple(i + base for i in f) for f in faces]
        self.tints += [tint] * len(faces)
        return self

    def box(self, x0, x1, y0, y1, z0, z1, tint=0.0, turn=0.0, about=None):
        v = [(x, y, z) for z in (z0, z1) for y in (y0, y1) for x in (x0, x1)]
        if turn:
            cx, cy = about or ((x0 + x1) / 2, (y0 + y1) / 2)
            c, s = math.cos(turn), math.sin(turn)
            v = [(cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c, z) for x, y, z in v]
        return self.add(v, [(0, 2, 3, 1), (4, 5, 7, 6), (0, 1, 5, 4), (2, 6, 7, 3), (0, 4, 6, 2), (1, 3, 7, 5)], tint)

    def quad(self, a, b, c, d, tint=0.0):
        return self.add([a, b, c, d], [(0, 1, 2, 3)], tint)

    def prism(self, outline, z0, z1, tint=0.0):
        n = len(outline)
        v = [(x, y, z0) for x, y in outline] + [(x, y, z1) for x, y in outline]
        f = [tuple(reversed(range(n))), tuple(range(n, 2 * n))] + [(i, (i + 1) % n, (i + 1) % n + n, i + n) for i in range(n)]
        return self.add(v, f, tint)

    def tube(self, path, radius, sides=8, tint=0.0, caps=True):
        """A round bar along a list of points. `radius` is a number or one per point."""
        path = [Vector(p) for p in path]
        rs = radius if isinstance(radius, (list, tuple)) else [radius] * len(path)
        v, f = [], []
        for i, p in enumerate(path):
            along = (path[min(i + 1, len(path) - 1)] - path[max(i - 1, 0)]).normalized()
            ref = Vector((0, 0, 1)) if abs(along.z) < 0.9 else Vector((1, 0, 0))
            a = along.cross(ref).normalized()
            b = along.cross(a)
            v += [p + (a * math.cos(t) + b * math.sin(t)) * rs[i] for t in (2 * math.pi * k / sides for k in range(sides))]
        for i in range(len(path) - 1):
            for k in range(sides):
                m = (k + 1) % sides
                f.append((i * sides + k, i * sides + m, (i + 1) * sides + m, (i + 1) * sides + k))
        if caps:
            f += [tuple(range(sides)), tuple(reversed(range((len(path) - 1) * sides, len(path) * sides)))]
        return self.add(v, f, tint)

    def puff(self, at, size, turn=0.0, lean=0.0, soft=0.32, tint=0.0):
        """A stuffed cushion: a box whose faces bulge and edges round off."""
        def power(v, e):
            return math.copysign(abs(v) ** e, v)
        rows, cols, v, f = 14, 36, [], []
        for i in range(rows + 1):
            a = -math.pi / 2 + math.pi * i / rows
            for k in range(cols):
                b = 2 * math.pi * k / cols
                x = power(math.cos(a), soft) * power(math.cos(b), soft * 0.8) * size[0] / 2
                y = power(math.cos(a), soft) * power(math.sin(b), soft * 0.8) * size[1] / 2
                z = power(math.sin(a), soft * 1.9) * size[2] / 2
                y, z = y * math.cos(lean) - z * math.sin(lean), y * math.sin(lean) + z * math.cos(lean)
                v.append((at[0] + x * math.cos(turn) - y * math.sin(turn), at[1] + x * math.sin(turn) + y * math.cos(turn), at[2] + z))
        for i in range(rows):
            for k in range(cols):
                m = (k + 1) % cols
                f.append((i * cols + k, i * cols + m, (i + 1) * cols + m, (i + 1) * cols + k))
        return self.add(v, f, tint)

    def lathe(self, at, profile, sides=40, tint=0.0):
        """Turns a list of (radius, height) into a vase, lamp or round table."""
        v = [(at[0] + r * math.cos(t), at[1] + r * math.sin(t), at[2] + z) for r, z in profile for t in (2 * math.pi * k / sides for k in range(sides))]
        f = [(i * sides + k, i * sides + (k + 1) % sides, (i + 1) * sides + (k + 1) % sides, (i + 1) * sides + k) for i in range(len(profile) - 1) for k in range(sides)]
        return self.add(v, f, tint)

    def mesh(self):
        me = bpy.data.meshes.new(self.name)
        me.from_pydata(self.verts, [], self.faces)
        layer = me.attributes.new("tint", "FLOAT", "FACE")
        layer.data.foreach_set("value", self.tints)
        me.materials.append(self.material)
        me.update()
        if self.smooth:
            me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
        return me

    def build(self, at=(0, 0, 0), turn=0.0, scale=1.0):
        ob = bpy.data.objects.new(self.name, self.mesh())
        ob.location, ob.rotation_euler, ob.scale = at, (0, 0, turn), (scale,) * 3
        ob.pass_index = {"fronds": 1, "dead": 1, "shrub": 2, "bloom": 2, "tuft": 2}.get(self.name, 0)  # the film sways 1 and tidies both
        bpy.context.scene.collection.objects.link(ob)
        if self.bevel:
            m = ob.modifiers.new("bevel", "BEVEL")
            m.width, m.segments, m.limit_method, m.harden_normals = self.bevel, 2, "ANGLE", False
        return ob


def group(name, parts):
    """Bundles built objects into a hidden collection that can be placed many times."""
    col = bpy.data.collections.new(name)
    for ob in parts:
        for c in ob.users_collection:
            c.objects.unlink(ob)
        col.objects.link(ob)
    return col


def place(col, at, turn=0.0, scale=1.0, tilt=(0.0, 0.0)):
    ob = bpy.data.objects.new(col.name, None)
    ob.instance_type, ob.instance_collection = "COLLECTION", col
    ob.location, ob.rotation_euler, ob.scale = at, (tilt[0], tilt[1], turn), (scale,) * 3
    bpy.context.scene.collection.objects.link(ob)
    return ob


# ---------------------------------------------------------------- materials

def srgb(h):
    h = h.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c) + (1.0,)


class Nodes:
    """A thin wrapper so a shader reads top to bottom."""

    def __init__(self, tree, output="ShaderNodeOutputMaterial"):
        self.tree, self.output = tree, output
        tree.nodes.clear()

    def __call__(self, kind, _props=None, **inputs):
        n = self.tree.nodes.new(kind)
        for k, v in (_props or {}).items():
            setattr(n, k, v)
        for k, v in inputs.items():
            self.set(n, k, v)
        return n

    def set(self, n, key, v):
        sock = n.inputs[int(key[1:])] if key[0] == "i" and key[1:].isdigit() else n.inputs[key.replace("_", " ")]
        if isinstance(v, bpy.types.Node):
            v = next(o for o in v.outputs if o.enabled)
        if isinstance(v, bpy.types.NodeSocket):
            self.tree.links.new(v, sock)
        else:
            sock.default_value = v

    def math(self, op, a, b=0.0, clamp=False):
        return self("ShaderNodeMath", {"operation": op, "use_clamp": clamp}, i0=a, i1=b)

    def noise(self, at, scale, detail=4.0, rough=0.55):
        return self("ShaderNodeTexNoise", Vector=at, Scale=scale, Detail=detail, Roughness=rough).outputs[0]

    def ramp(self, fac, *stops):
        n = self("ShaderNodeValToRGB", Fac=fac)
        e = n.color_ramp.elements
        while len(e) < len(stops):
            e.new(0.5)
        for el, (pos, col) in zip(e, stops):
            el.position, el.color = pos, srgb(col) if isinstance(col, str) else (col, col, col, 1)
        return n.outputs[0]

    def mix(self, fac, a, b, mode="MIX"):
        n = self("ShaderNodeMix", {"data_type": "RGBA", "blend_type": mode})
        self.set(n, "i0", fac)
        for i, v in ((6, a), (7, b)):
            self.set(n, f"i{i}", srgb(v) if isinstance(v, str) else v)
        return n.outputs[2]

    def bump(self, height, strength=0.3, distance=0.02):
        return self("ShaderNodeBump", Height=height, Strength=strength, Distance=distance).outputs[0]

    def out(self, surface, **more):
        self(self.output, Surface=surface, **more)


def material(name, build=None, color="#cccccc", rough=0.6, metal=0.0, **principled):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    n = Nodes(m.node_tree)
    if build:
        build(n)
    else:
        n.out(n("ShaderNodeBsdfPrincipled", Base_Color=srgb(color), Roughness=rough, Metallic=metal, **principled))
    return m


def world_at(n, scale=(1, 1, 1)):
    """World position, so texture size never depends on the object."""
    g = n("ShaderNodeNewGeometry")
    return n("ShaderNodeMapping", Vector=g.outputs["Position"], Scale=scale).outputs[0]
