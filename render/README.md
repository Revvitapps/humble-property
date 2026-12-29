# The RevvedUp film

One continuous film of an invented Gulf-coast property, modelled in code, ray-traced in Blender and saved as a loop: the tower, the pool, the board room, a rental home, its terrace at sunset and the lobby front after dark. Nothing here runs on the website; the site only plays the files in `public/signature/`.

| File | What it holds |
| --- | --- |
| `shots.py` | The camera path, light and crop for each scene, the order and the timing. Start here to change the film |
| `property.py` | Materials, tower, pool deck, planting, beach, sky |
| `rooms.py` | Board room, rental home and terrace |
| `kit.py` | Shape and material helpers |
| `render.py` | Ray-traces six to eight key pictures along each path, with a distance map for each |
| `film.py` | Builds the frames between the keys, moves the water and palms, then joins the scenes into one loop and writes the two films and stills |

```sh
python3 -m venv /tmp/blender && /tmp/blender/bin/pip install bpy==5.2.6 numpy OpenEXR opencv-python-headless
/tmp/blender/bin/python render/render.py --width 800 --samples 10 --keys 1   # quick look, about 20 s a scene
/tmp/blender/bin/python render/render.py                                     # full quality, about 2.5 hours on 4 cores
/tmp/blender/bin/python render/film.py                                       # all scenes, then the join; needs ffmpeg
/tmp/blender/bin/python render/film.py --services                            # the Services page and five service page loops, 8.75 s each
/tmp/blender/bin/python render/film.py --join-only                           # join again after changing order or timing of the melt
```

Key pictures go to `/tmp/film` (set `FILM_WORK` to change it), named after their place on the path. A finished key is skipped, so delete a scene's files there, or the quick-look ones, before rendering it again. Give one or more scene names to do only those.
