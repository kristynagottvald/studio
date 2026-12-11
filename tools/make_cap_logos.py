#!/usr/bin/env python3
"""Outlined client logos with vector-selection handles (pink), for the home capabilities panel.
Reads assets/img/logos/*.png (alpha) -> assets/img/work/cap-<name>.svg. Needs opencv + numpy + Pillow."""
import os, cv2, numpy as np
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PINK = "#e242fe"
W, H = 2270, 642

def alpha_from_flat(path):
    """Alpha mask for a logo supplied on a flat background (colour of the top-left pixel)."""
    im = Image.open(path).convert("RGB")
    im = im.resize((im.width * 8, im.height * 8), Image.LANCZOS)
    px = np.array(im).astype(float)
    dist = np.linalg.norm(px - px[0, 0], axis=2)
    return np.clip(dist / 110 * 255, 0, 255).astype(np.uint8)


def build(name, target_h=450, max_w=1950, src=None):
    a = alpha_from_flat(src) if src else np.array(Image.open(f"{ROOT}/assets/img/logos/{name}.png").split()[-1])
    a = cv2.resize(a, None, fx=3, fy=3, interpolation=cv2.INTER_CUBIC)
    a = cv2.GaussianBlur(a, (0, 0), 1.2)
    _, m = cv2.threshold(a, 110, 255, cv2.THRESH_BINARY)
    ys, xs = np.where(m > 0)
    x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
    s = min(target_h / (y1 - y0), max_w / (x1 - x0))
    ox = (W - (x1 - x0) * s) / 2 - x0 * s
    oy = (H - (y1 - y0) * s) / 2 - y0 * s
    cs, hier = cv2.findContours(m, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
    d, pts = [], []
    for c in cs:
        if cv2.contourArea(c) < 60: continue
        ap = cv2.approxPolyDP(c, 2.2, True)[:, 0, :].astype(float)
        ap = ap * s + [ox, oy]
        d.append("M" + " L".join(f"{x:.0f} {y:.0f}" for x, y in ap) + "Z")
        pts += [tuple(p) for p in ap]
    bx0, bx1 = (x0 * s + ox) - 46, (x1 * s + ox) + 46
    by0, by1 = (y0 * s + oy) - 46, (y1 * s + oy) + 46
    r = lambda x, y, z=9: f'<rect x="{x - z:.0f}" y="{y - z:.0f}" width="{2 * z}" height="{2 * z}"/>'
    mx, my = (bx0 + bx1) / 2, (by0 + by1) / 2
    hs = "".join(r(x, y, 9) for x in (bx0, mx, bx1) for y in (by0, my, by1) if not (x == mx and y == my))
    ps = "".join(r(x, y, 5) for x, y in pts)
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" fill="none">\n'
           f'<path d="{" ".join(d)}" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>\n'
           f'<rect x="{bx0:.0f}" y="{by0:.0f}" width="{bx1 - bx0:.0f}" height="{by1 - by0:.0f}" stroke="{PINK}" stroke-width="3"/>\n'
           f'<g fill="#fff" stroke="{PINK}" stroke-width="3">{hs}</g>\n'
           f'<g fill="#fff" stroke="{PINK}" stroke-width="2.5">{ps}</g>\n</svg>\n')
    open(f"{ROOT}/assets/img/work/cap-{name}.svg", "w").write(svg)
    print(name, len(pts), "pts")

for n in ("klir", "reprise", "postmark", "thread"):
    build(n)
build("brickana", src=f"{ROOT}/tools/src/brickana-logo.png")  # traced from the supplied logo, not the Tektur strip logo
