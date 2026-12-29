"""Ray-traces the key pictures of the film.

    python render.py [--width 1920] [--samples 16] [--keys 1] [shot ...]

Needs Blender's Python module (pip install bpy numpy OpenEXR opencv-python-headless).
Writes to $FILM_WORK (default /tmp/film). Then run film.py.
"""
import argparse
import os
import sys
import time

import bpy
from mathutils import Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import property as outside
import rooms
from shots import SHOTS, camera_at, key_name

WORK = os.environ.get("FILM_WORK", "/tmp/film")


def build(which):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    M = outside.make_materials()
    if which == "outside":
        outside.make_building(M)
        outside.make_grounds(M)
        return
    rooms.extra_materials(M)
    if which == "board":
        rooms.board_room(M)
    else:
        rooms.home(M)
        rooms.terrace(M)
    rooms.outlook(M)


def settings(width, samples):
    s, c = bpy.context.scene, bpy.context.scene.cycles
    s.render.engine = "CYCLES"
    c.samples, c.use_adaptive_sampling, c.adaptive_threshold = samples, True, 0.03
    c.use_denoising, c.denoiser = True, "OPENIMAGEDENOISE"
    c.max_bounces, c.diffuse_bounces, c.glossy_bounces, c.transmission_bounces, c.transparent_max_bounces = 8, 3, 4, 6, 16
    c.sample_clamp_indirect, c.caustics_reflective, c.caustics_refractive = 6, False, False
    s.render.resolution_x, s.render.resolution_y = width, width * 9 // 16
    s.render.use_persistent_data = True
    s.view_settings.view_transform, s.view_settings.look = "AgX", "AgX - Medium High Contrast"
    layer = s.view_layers[0]
    layer.use_pass_z = layer.use_pass_object_index = True


def aim(shot, e, width):
    s = bpy.context.scene
    if not s.camera:
        s.camera = bpy.data.objects.new("camera", bpy.data.cameras.new("camera"))
        s.collection.objects.link(s.camera)
    cam, (eye, at) = s.camera, camera_at(shot, e)
    cam.location = eye
    cam.rotation_euler = (Vector(at) - Vector(eye)).to_track_quat("-Z", "Y").to_euler()
    cam.data.lens, cam.data.shift_x, cam.data.clip_end = shot["lens"], shot["shift"], 20000
    cam.data.dof.use_dof = "focus" in shot
    if "focus" in shot:
        cam.data.dof.focus_distance, cam.data.dof.aperture_fstop = shot["focus"], 4.0


def light(shot):
    for ob in [o for o in bpy.data.objects if o.type == "LIGHT"]:
        bpy.data.objects.remove(ob)
    if "fill" in shot:
        rooms.fill(*shot["fill"])
    el, az, clouds = shot["sky"]
    outside.set_sky(el, az, clouds=clouds)
    outside.set_dial("evening", shot.get("evening", 0.4))
    bpy.context.scene.view_settings.exposure = shot["exposure"]


def measure(path, clear):
    """A second, one-ray picture that holds exact distances: no softened edges, no
    glass to look through at random. Windows count as walls by day, when they mostly mirror; with `clear` they
    count as air, for rooms and lit lobbies."""
    s, c = bpy.context.scene, bpy.context.scene.cycles
    keep = {k: getattr(c, k) for k in ("samples", "use_denoising", "max_bounces", "filter_width", "use_adaptive_sampling")}
    c.samples, c.use_denoising, c.max_bounces, c.filter_width, c.use_adaptive_sampling = 1, False, 0, 0.01, False
    blur, s.camera.data.dof.use_dof = s.camera.data.dof.use_dof, False
    undo = []
    for name, kind in (("glass", "ShaderNodeBsdfTransparent" if clear else "ShaderNodeBsdfDiffuse"), ("sheer", "ShaderNodeBsdfDiffuse"), ("pool", "ShaderNodeBsdfDiffuse"), ("rail", "ShaderNodeBsdfTransparent")):
        tree = bpy.data.materials[name].node_tree
        out = next(n for n in tree.nodes if n.type == "OUTPUT_MATERIAL")
        undo.append((tree, out.inputs[0].links[0].from_socket, out))
        plain = tree.nodes.new(kind)
        tree.links.new(plain.outputs[0], out.inputs[0])
    s.render.image_settings.media_type = "MULTI_LAYER_IMAGE"
    s.render.image_settings.file_format = "OPEN_EXR_MULTILAYER"
    s.render.image_settings.color_depth = "32"
    s.render.filepath = path
    bpy.ops.render.render(write_still=True)
    for tree, socket, out in undo:
        tree.nodes.remove(out.inputs[0].links[0].from_node)
        tree.links.new(socket, out.inputs[0])
    for k, v in keep.items():
        setattr(c, k, v)
    s.camera.data.dof.use_dof = blur


def picture(base, clear, distances=False):
    s = bpy.context.scene
    measure(base + ".exr", clear)
    if distances:
        return
    s.render.image_settings.media_type = "IMAGE"
    s.render.image_settings.file_format = "PNG"
    s.render.image_settings.color_mode, s.render.image_settings.color_depth = "RGB", "8"
    s.render.filepath = base + ".png"
    bpy.ops.render.render(write_still=True)


def main():
    a = argparse.ArgumentParser()
    a.add_argument("shots", nargs="*")
    a.add_argument("--width", type=int, default=1920)
    a.add_argument("--samples", type=int, default=16)
    a.add_argument("--keys", type=int, help="only this many key pictures per shot")
    a.add_argument("--distances", action="store_true", help="redo only the distance maps")
    a = a.parse_args()
    names = a.shots or list(SHOTS)
    os.makedirs(WORK, exist_ok=True)
    for which in ("outside", "board", "home"):
        mine = [n for n in names if SHOTS[n]["set"] == which]
        if not mine:
            continue
        build(which)
        settings(a.width, a.samples)
        for name in mine:
            shot = SHOTS[name]
            light(shot)
            places = shot["at"][:: max(1, len(shot["at"]) // a.keys)][: a.keys] if a.keys else shot["at"]
            for k in places:
                base = f"{WORK}/{key_name(name, k)}"
                if os.path.exists(base + ".png") and not a.distances:
                    continue
                began = time.time()
                aim(shot, k, a.width)
                picture(base, shot.get("clear", False), a.distances)
                print(f"KEY {name} {k} {time.time() - began:.0f}s", flush=True)


if __name__ == "__main__":
    main()
