"""Turns the ray-traced key pictures into film.

Each key picture knows how far away every pixel is, so the frames between two
keys are the keys themselves, moved to where that surface would be seen from
the new camera position and blended. Water ripples and palm fronds move on top.
That gives the quality of the stills at a fraction of the rendering time.

    python film.py [--out public/signature] [shot ...]
"""
import argparse
import math
import os
import subprocess
import sys

import cv2
import numpy as np
import OpenEXR

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from property import POOL
from shots import FPS, KEYS, SECONDS, SHOTS, camera_at

WORK = os.environ.get("FILM_WORK", "/tmp/film")


class Lens:
    """The same camera as Blender's: where points land in the picture."""

    def __init__(self, shot, u, w, h):
        eye, at = (np.array(p, np.float32) for p in camera_at(shot, u))
        f = at - eye
        f /= np.linalg.norm(f)
        r = np.cross(f, [0, 0, 1])
        r /= np.linalg.norm(r)
        self.eye, self.rows = eye, np.stack([r, np.cross(r, f), f]).astype(np.float32)
        self.k, self.cx, self.cy = shot["lens"] / 36 * w, w / 2 - shot["shift"] * w, h / 2

    def see(self, p):
        c = (p - self.eye) @ self.rows.T
        z = np.maximum(c[..., 2], 1e-3)
        return self.cx + c[..., 0] / z * self.k, self.cy - c[..., 1] / z * self.k, c[..., 2]

    def reach(self, depth):
        h, w = depth.shape
        x, y = np.meshgrid(np.arange(w, dtype=np.float32) + 0.5, np.arange(h, dtype=np.float32) + 0.5)
        d = np.stack([(x - self.cx) / self.k, -(y - self.cy) / self.k, np.ones_like(x)], -1)
        return self.eye + (d * depth[..., None]) @ self.rows


def load(name, k):
    parts = OpenEXR.File(f"{WORK}/{name}-{k}.exr", separate_channels=True).parts
    got = {c.split(".", 1)[-1] if c.count(".") > 1 else c: v.pixels for part in parts for c, v in part.channels.items()}
    pick = lambda *ends: next(np.asarray(v, np.float32) for c, v in got.items() if c.endswith(ends))
    depth = np.minimum(pick("Depth.Z", "Depth.V"), 3000.0)
    return cv2.imread(f"{WORK}/{name}-{k}.png"), depth, pick("Index.X", "Index.V")


def sway(p, t):
    """Frond movement in metres: a slow breeze that differs from tree to tree."""
    ph = np.floor(p[..., 0] / 5) * 1.7 + np.floor(p[..., 1] / 5) * 2.3
    a = 0.045 * np.sin(t * 1.15 + ph) + 0.02 * np.sin(t * 2.6 + ph * 1.9 + p[..., 0] * 1.4)
    b = 0.022 * np.sin(t * 1.7 + ph * 1.3 + p[..., 1] * 1.1)
    return np.stack([a, a * 0.4, b], -1).astype(np.float32)


class Key:
    def __init__(self, shot, name, k, u):
        self.image, self.depth, index = load(name, k)
        h, w = self.depth.shape
        self.lens = Lens(shot, u, w, h)
        self.points = self.lens.reach(self.depth)
        self.order = np.argsort(-self.depth, axis=None, kind="stable").astype(np.int32)  # far first, so near wins
        self.leaves = np.abs(index - 1) < 0.1
        self.fine = cv2.dilate((index > 0.5).astype(np.float32), np.ones((7, 7)))
        # Pixels just outside an edge carry some of the edge's colour but the
        # distance of what is behind it. Moved, they leave a trail of specks.
        nearest = cv2.erode(self.depth, np.ones((3, 3)))
        self.trust = ((self.depth <= nearest * 1.03 + 0.03) | (nearest > 150)).ravel()[self.order]  # far off, nothing shifts enough to matter

    def move(self, lens, t):
        """For the new view: which spot of this key each pixel shows, and how deep it is."""
        h, w = self.depth.shape
        p = self.points
        if self.leaves.any():
            p = p.copy()
            p[self.leaves] += sway(self.points[self.leaves], t)
        x, y, z = (v.ravel()[self.order] for v in lens.see(p))
        sx, sy = (self.order % w + 0.5).astype(np.float32), (self.order // w + 0.5).astype(np.float32)
        ok = (z > 0.05) & (x > -1) & (x < w + 1) & (y > -1) & (y < h + 1)
        ok &= self.trust
        x, y, z, sx, sy = x[ok], y[ok], z[ok], sx[ok], sy[ok]
        deep = np.full((h, w), np.inf, np.float32).ravel()
        mx, my = np.zeros(h * w, np.float32), np.zeros(h * w, np.float32)
        fx, fy = np.floor(x - 0.5).astype(np.int32), np.floor(y - 0.5).astype(np.int32)
        for dx, dy in ((1, 1), (0, 1), (1, 0), (0, 0)):
            ix, iy = fx + dx, fy + dy
            near = (ix >= 0) & (ix < w) & (iy >= 0) & (iy < h) & (np.abs(ix + 0.5 - x) < 0.75) & (np.abs(iy + 0.5 - y) < 0.75)
            q = iy[near] * w + ix[near]
            d = z[near]
            better = d <= deep[q] * 1.01
            q, d = q[better], d[better]
            deep[q] = d
            mx[q] = sx[near][better] + (ix[near][better] + 0.5 - x[near][better])
            my[q] = sy[near][better] + (iy[near][better] + 0.5 - y[near][better])
        return mx.reshape(h, w), my.reshape(h, w), deep.reshape(h, w)

    def sample(self, mx, my):
        return cv2.remap(self.image, mx - 0.5, my - 0.5, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)


def ripple(p, t, mask):
    """Sideways shimmer of the water, in metres."""
    x, y = p[..., 0], p[..., 1]
    out = np.zeros(p.shape[:2] + (2,), np.float32)
    sea = p[..., 1] < POOL[2] - 5
    s = np.where(sea, 0.28, 1.0).astype(np.float32)
    for kx, ky, w, a in ((2.1, 1.3, 1.9, 1.0), (-1.4, 2.6, 2.3, 0.8), (3.9, -2.7, 3.1, 0.45), (0.7, -4.9, 3.6, 0.35)):
        ph = (kx * x + ky * y) * s - w * t
        out[..., 0] += a * np.cos(ph)
        out[..., 1] += a * np.sin(ph * 1.07 + 0.9)
    return out * mask[..., None]


def patch(image, known):
    """Fills spots neither key could see from what surrounds them, in widening steps."""
    if known.all():
        return image
    whole, seen = image.astype(np.float32) * known[..., None], known.astype(np.float32)
    left = ~known
    for size in (3, 5, 9, 17, 41, 121):
        near = cv2.GaussianBlur(seen, (size, size), 0)
        fill = left & (near > 0.08)
        if fill.any():
            image[fill] = (cv2.GaussianBlur(whole, (size, size), 0)[fill] / near[fill][:, None]).clip(0, 255).astype(np.uint8)
            left &= ~fill
        if not left.any():
            break
    return image


def frames(name, keys, count, w=None, h=None):
    shot = SHOTS[name]
    ks = [Key(shot, name, k, k / (keys - 1)) for k in range(keys)]
    h, w = ks[0].depth.shape
    last = None
    for i in range(count):
        u, t = i / (count - 1), i / FPS
        lens = Lens(shot, u, w, h)
        a = min(keys - 2, int(u * (keys - 1)))
        v = u * (keys - 1) - a
        v = v * v * (3 - 2 * v)
        (ax, ay, ad), (bx, by, bd) = ks[a].move(lens, t), ks[a + 1].move(lens, t)
        front = np.minimum(ad, bd)
        # A pixel counts where that key saw the nearest surface; holes borrow from the other key.
        wa = (1 - v + 1e-3) * (ad < front * 1.02 + 0.02)
        wb = (v + 1e-3) * (bd < front * 1.02 + 0.02)
        hole = ~np.isfinite(front)
        wa[hole] = wb[hole] = 0
        total = wa + wb
        depth = np.where(hole, 3000, front).astype(np.float32)
        p = lens.reach(depth)
        x0, x1, y0, y1 = POOL
        water = (np.abs(p[..., 2] + 0.07) < 0.03) & (p[..., 0] > x0) & (p[..., 0] < x1) & (p[..., 1] > y0) & (p[..., 1] < y1)
        water |= (np.abs(p[..., 2] + 1.05) < 0.12) & (p[..., 1] < -61)
        if water.any():
            soft = cv2.GaussianBlur(cv2.erode(water.astype(np.float32), np.ones((3, 3))), (0, 0), 2.0) * water
            rp = ripple(p, t, soft) * (np.clip(lens.k / depth, 0, 260) * 0.011)[..., None]
            ax, bx, ay, by = ax + rp[..., 0], bx + rp[..., 0], ay + rp[..., 1] * 0.55, by + rp[..., 1] * 0.55
        ia, ib = ks[a].sample(ax, ay), ks[a + 1].sample(bx, by)
        fa = (wa / np.maximum(total, 1e-6)).astype(np.float32)[..., None]
        out = np.clip(ia * fa + ib * (1 - fa), 0, 255).astype(np.uint8)
        out = patch(out, total > 0)
        # Lone specks among leaves: swap them for their surroundings.
        fine = np.maximum(cv2.remap(ks[a].fine, ax, ay, cv2.INTER_NEAREST), cv2.remap(ks[a + 1].fine, bx, by, cv2.INTER_NEAREST)) > 0
        calm = cv2.medianBlur(out, 3)
        speck = fine & (cv2.absdiff(out, calm).max(-1) > 34)
        out[speck] = calm[speck]
        yield np.ascontiguousarray(out[:, ::-1]) if shot.get("mirror") else out


def encode(name, keys, out):
    """One wide file and one upright file for phones, from the same frames."""
    shot, count = SHOTS[name], int(SECONDS * FPS)
    run = None
    for i, f in enumerate(frames(name, keys, count)):
        h, w = f.shape[:2]
        if run is None:
            cw = int(h * 0.75) // 2 * 2
            left = int((w - cw) * shot["phone"]) // 2 * 2
            graph = f"[0:v]split[a][b];[a]scale=1600:-2:flags=lanczos:out_color_matrix=bt709:out_range=tv,format=yuv420p[wide];[b]crop={cw}:{h}:{left}:0,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[tall]"
            x264 = ["-c:v", "libx264", "-preset", "slow", "-profile:v", "high", "-movflags", "+faststart", "-g", "48", "-an", "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709"]
            run = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{w}x{h}", "-r", str(FPS), "-i", "-", "-filter_complex", graph,
                                    "-map", "[wide]", *x264, "-crf", "28", f"{out}/{name}-wide.mp4", "-map", "[tall]", *x264, "-crf", "29", f"{out}/{name}-tall.mp4"], stdin=subprocess.PIPE)
        if i == 0:
            for kind, pic in (("wide", f), ("tall", f[:, left:left + cw])):
                cv2.imwrite(f"{out}/{name}-{kind}.jpg", pic, [cv2.IMWRITE_JPEG_QUALITY, 88])
        run.stdin.write(f[..., ::-1].tobytes())
    run.stdin.close()
    if run.wait():
        raise SystemExit(f"ffmpeg failed on {name}")
    print(name, *(f"{kind} {os.path.getsize(f'{out}/{name}-{kind}.mp4') // 1024} KB" for kind in ("wide", "tall")), flush=True)


if __name__ == "__main__":
    a = argparse.ArgumentParser()
    a.add_argument("shots", nargs="*")
    a.add_argument("--out", default=os.path.join(os.path.dirname(os.path.abspath(__file__)), "../public/signature"))
    a = a.parse_args()
    for name in a.shots or SHOTS:
        encode(name, SHOTS[name].get("keys", KEYS), a.out)
