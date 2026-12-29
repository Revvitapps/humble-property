"""Seven shots of one property. Six of them, over one day, are joined into the home
page film; five also run on their own, slower, behind the service pages.
Where the camera travels, the light, and where the key pictures sit."""
from rooms import Z

FPS = 24
SECONDS = 6.5  # each shot, dissolves included
MELT = 1.25    # how long two shots overlap, both still moving
ALONE = 10.0   # a scene for the Services page or a single service: the same path at a calmer pace, melting back into its own start

FILM = ["overview", "pool", "association", "business", "remote", "interim"]  # home page, in order
SERVICES = ["overview", "association", "remote", "interim", "business", "pool"]  # the technology page plays April's own video instead

# eye and aim give two places on a straight path, 0 and 1. The camera runs along
# it at a steady speed from the first to the last value in `at`, which are also
# where the key pictures are ray-traced.
# shift slides the picture sideways so the subject sits clear of the words.
# sky is (elevation, azimuth, clouds). clear: we look through the glass, not at it.
# mirror flips the finished picture. phone is where the upright crop sits, 0 left to 1 right.
SHOTS = {
    "overview": dict(set="outside", eye=((-17.5, -45, 5.6), (-15, -42.6, 7.4)), aim=((21.3, -4, 12.6), (21.8, -4, 12.9)), lens=24, shift=-0.19, sky=(7, 250, 0.6), evening=0.75, exposure=0.1, phone=0.78, at=[-0.5, 0, 0.3672, 0.6875, 1, 1.5, 2, 2.5]),
    "pool": dict(set="outside", eye=((3.0, -23.1, 1.7), (5.6, -22.7, 1.5)), aim=((30, -6.5, 3.0), (32, -6.5, 2.6)), lens=24, shift=-0.06, sky=(30, 222, 0.6), evening=0.15, exposure=-0.25, phone=0.55, at=[-0.5, 0, 0.4815, 0.8519, 1, 1.5, 2, 2.5]),
    "association": dict(clear=True, set="board", eye=((0.9, 6.45, Z + 1.5), (2.0, 5.95, Z + 1.42)), aim=((6.4, 1.9, Z + 0.95), (6.6, 2.2, Z + 0.95)), lens=21, shift=-0.08, sky=(17, 228, 0.4), fill=(150, 0.7), exposure=0.75, phone=0.62, at=[0, 0.4815, 0.8519, 1, 1.4, 1.8, 2.2]),
    "business": dict(clear=True, set="home", eye=((1.2, 6.5, Z + 1.5), (2.3, 6.2, Z + 1.4)), aim=((6.2, 1.6, Z + 0.9), (6.5, 1.7, Z + 0.88)), lens=21, shift=-0.08, sky=(17, 232, 0.4), fill=(150, 0.6), exposure=0.7, phone=0.72, at=[-0.8, -0.4, 0, 0.4815, 0.8519, 1, 1.4, 1.8]),
    "remote": dict(clear=True, set="home", eye=((3.6, -0.75, Z + 1.55), (4.7, -0.95, Z + 1.42)), aim=((9.2, -3.0, Z + 0.72), (9.4, -2.9, Z + 0.76)), lens=22, shift=-0.10, sky=(5, 142, 0.7), fill=(60, 1.0), exposure=0.35, phone=0.45, at=[0, 0.24, 0.4815, 0.67, 0.8519, 1, 1.17, 1.33, 1.5]),
    "interim": dict(clear=True, mirror=True, set="outside", eye=((4.0, -4.6, 1.6), (7.2, -4.4, 1.7)), aim=((32, -3.2, 3.6), (35, -3.0, 3.6)), lens=22, shift=-0.05, sky=(-2.2, 262, 0.10), evening=1.0, exposure=1.55, phone=0.5, at=[0, 0.4815, 0.8519, 1, 1.25, 1.5, 1.65, 1.8, 2, 2.5]),
    "technology": dict(clear=True, set="board", eye=((3.05, 2.05, Z + 1.32), (3.35, 2.35, Z + 1.18)), aim=((5.0, 3.75, Z + 0.74), (5.0, 3.75, Z + 0.76)), lens=30, shift=-0.10, sky=(17, 228, 0.4), fill=(150, 0.8), exposure=0.8, focus=1.75, phone=0.45, at=[-1, -0.5, 0, 0.4815, 0.8519, 1, 1.4]),
}


def camera_at(shot, e):
    """Eye and aim at place e on the path."""
    mix = lambda pair: tuple(a + (b - a) * e for a, b in zip(*pair))
    return mix(shot["eye"]), mix(shot["aim"])


def key_name(name, e):
    return f"{name}{e:+.4f}"
