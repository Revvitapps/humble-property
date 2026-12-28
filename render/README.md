# The RevvedUp film

Eight shots of an invented Gulf-coast property, modelled in code, ray-traced in Blender and saved as short clips. Nothing here runs on the website; the site only plays the files in `public/signature/`.

| File | What it holds |
| --- | --- |
| `shots.py` | The camera, light and crop for each shot. Start here to change a shot |
| `property.py` | Materials, tower, pool deck, planting, beach, sky |
| `rooms.py` | Board room, rental home and terrace |
| `kit.py` | Shape and material helpers |
| `render.py` | Ray-traces four or five key pictures per shot, with a distance map for each |
| `film.py` | Builds the frames between the keys, moves the water and palms, writes the clips and stills |

```sh
python3 -m venv /tmp/blender && /tmp/blender/bin/pip install bpy==5.2.6 numpy OpenEXR opencv-python-headless
/tmp/blender/bin/python render/render.py --width 800 --samples 10 --keys 1   # quick look, about 20 s a shot
/tmp/blender/bin/python render/render.py                                     # full quality, about 90 minutes on 4 cores
/tmp/blender/bin/python render/film.py                                       # clips and stills; needs ffmpeg
```

Key pictures go to `/tmp/film` (set `FILM_WORK` to change it). A finished key is skipped, so delete the shot's files there, or the quick-look ones, before rendering it again. Give one or more shot names to do only those.
