"""The eight shots of the RevvedUp film: where the camera starts and ends, and the light."""
from rooms import Z

SECONDS, FPS, KEYS = 7.0, 24, 4

# eye and aim are (start, end). shift slides the picture sideways so the subject
# sits clear of the words on a wide screen. sky is (elevation, azimuth, clouds).
# clear means we look through the glass rather than at it.
# mirror flips the finished picture, so its bright side is clear of the words.
# phone is where the upright crop sits, 0 left to 1 right.
SHOTS = {
    "overview": dict(set="outside", eye=((-17.5, -45, 5.6), (-15, -42.6, 7.4)), aim=((21.3, -4, 12.6), (21.8, -4, 12.9)), keys=5, lens=24, shift=-0.19, sky=(7, 250, 0.6), evening=0.75, exposure=0.1, phone=0.78),
    "association": dict(clear=True, set="board", eye=((0.9, 6.45, Z + 1.5), (2.0, 5.95, Z + 1.42)), aim=((6.4, 1.9, Z + 0.95), (6.6, 2.2, Z + 0.95)), lens=21, shift=-0.08, sky=(17, 228, 0.4), fill=(150, 0.7), exposure=0.75, phone=0.62),
    "remote": dict(clear=True, set="home", eye=((3.6, -0.75, Z + 1.55), (4.7, -0.95, Z + 1.42)), aim=((9.2, -3.0, Z + 0.72), (9.4, -2.9, Z + 0.76)), lens=22, shift=-0.10, sky=(5, 142, 0.7), fill=(60, 1.0), exposure=0.35, phone=0.45),
    "interim": dict(clear=True, mirror=True, set="outside", eye=((4.0, -4.6, 1.6), (7.2, -4.4, 1.7)), aim=((32, -3.2, 3.6), (35, -3.0, 3.6)), lens=22, shift=-0.05, sky=(-2.2, 262, 0.10), evening=1.0, exposure=1.55, phone=0.5),
    "business": dict(clear=True, set="home", eye=((1.2, 6.5, Z + 1.5), (2.3, 6.2, Z + 1.4)), aim=((6.2, 1.6, Z + 0.9), (6.5, 1.7, Z + 0.88)), lens=21, shift=-0.08, sky=(17, 232, 0.4), fill=(150, 0.6), exposure=0.7, phone=0.72),
    "pool": dict(set="outside", eye=((3.0, -23.1, 1.7), (5.6, -22.7, 1.5)), aim=((30, -6.5, 3.0), (32, -6.5, 2.6)), lens=24, shift=-0.06, sky=(30, 222, 0.6), evening=0.15, exposure=-0.25, phone=0.55),
    "technology": dict(clear=True, set="board", eye=((3.05, 2.05, Z + 1.32), (3.35, 2.35, Z + 1.18)), aim=((5.0, 3.75, Z + 0.74), (5.0, 3.75, Z + 0.76)), lens=30, shift=-0.10, sky=(17, 228, 0.4), fill=(150, 0.8), exposure=0.8, focus=1.75, phone=0.45),
    "result": dict(set="outside", eye=((21.0, -59, 2.3), (21.0, -54.5, 2.5)), aim=((21.4, 0, 12.0), (21.4, 0, 12.0)), keys=5, lens=24, shift=-0.17, sky=(20, 118, 0.8), evening=0.15, exposure=0.0, phone=0.98),
}


def camera_at(shot, u):
    """Eye and aim at u, 0 to 1 through the shot. It glides, then settles."""
    e = u * (1.5 - 0.5 * u * u)
    mix = lambda pair: tuple(a + (b - a) * e for a, b in zip(*pair))
    return mix(shot["eye"]), mix(shot["aim"])
