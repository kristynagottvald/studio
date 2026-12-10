#!/usr/bin/env python3
"""Square-friendly crops of each case study for the hero thumbnails -> assets/img/work/sq-<img>.webp"""
import os
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# name: (centre x, centre y) as fractions of the source; side = source height unless padded
CROPS = {"wave": (0.70, 0.5, 1), "klir": (0.855, 0.5, 0.86), "brickanta": (0.80, 0.6, 0.80), "thread-landing": (0.27, 0.58, 0.82),
         "thread-live": (0.5, 0.5, 1), "reprise": (0.5, 0.5, 1), "postmark": (0.5, 0.5, 1),
         "house-of-balloons": (0.5, 0.5, 1), "clearco-tile": (0.5, 0.5, 1), "mavenoid": (0.5, 0.5, 1), "mavenoid-trend": (0.5, 0.5, 1), "clearco-hero-sq": (0.5, 0.5, 1)}
PAD = {"postmark": ((11, 11, 11), 1.12)}  # zoomed out on a flat background so the whole logotype fits
for n, (cx, cy, f) in CROPS.items():
    im = Image.open(f"{ROOT}/assets/img/work/{n}.webp").convert("RGB")
    w, h = im.size
    side = round(h * f)
    if n in PAD:
        bg, k = PAD[n]; side = round(w * 0.64)
        x0 = round(cx * w - side / 2); y0 = round(cy * h - side / 2)
        out = Image.new("RGB", (side, side), bg)
        out.paste(im, (-x0, -y0))
    else:
        x0 = max(0, min(w - side, round(cx * w - side / 2))); y0 = max(0, min(h - side, round(cy * h - side / 2))); out = im.crop((x0, y0, x0 + side, y0 + side))
    out.resize((640, 640), Image.LANCZOS).save(f"{ROOT}/assets/img/work/sq-{n}.webp", quality=88)
