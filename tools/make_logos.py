#!/usr/bin/env python3
"""Builds the single-colour client logos used in the home page strip (assets/img/logos/*.png).

Sources are the brands' own artwork from the sandbox and portfolio repos, plus the fonts their pages use.
Needs Pillow and ImageMagick's `convert`. Run from anywhere: python3 tools/make_logos.py
"""
import os, re, subprocess, tempfile, glob
from PIL import Image, ImageChops, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "assets/img/logos")
SB = "/home/user/kristynagottvald/sandbox"
PF = "/home/user/kristynagottvald/portfolio"
INK = (46, 38, 32)
H = 160  # output height in px; the site shows them 28-46px tall
TMP = tempfile.mkdtemp()


def finish(name, alpha, h_out=None):
    """alpha: 'L' image, 255 = logo. Crop to content, tint with INK, scale to height H."""
    alpha = alpha.crop(alpha.getbbox())
    w, h = alpha.size
    ho = h_out or H
    alpha = alpha.resize((max(1, round(w * ho / h)), ho), Image.LANCZOS)
    img = Image.new("RGBA", alpha.size, INK + (0,))
    img.putalpha(alpha)
    os.makedirs(OUT, exist_ok=True)
    img.save(os.path.join(OUT, name + ".png"), optimize=True)
    print(name, img.size)


def bezier(p0, p1, p2, p3, n=40):
    pts = []
    for i in range(n + 1):
        t = i / n
        a, b, c, d = (1 - t) ** 3, 3 * (1 - t) ** 2 * t, 3 * (1 - t) * t ** 2, t ** 3
        pts.append((a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]))
    return pts


def spaced_text(draw, xy, text, font, tracking):
    x, y = xy
    for ch in text:
        draw.text((x, y), ch, font=font, fill=255)
        x += font.getlength(ch) + tracking
    return x


def klir():
    """Drop mark + 'Klir' in Inter Medium, tracking -0.05em, as on the Klir page."""
    S = 4
    W, Hh = 900 * S // 4, 220 * S // 4
    im = Image.new("L", (W * 2, Hh * 2), 0)
    d = ImageDraw.Draw(im)
    k = 5.0  # scale of the 24x32 drop symbol
    ox, oy = 80, 40 + 15 * k
    # path: M0-15 C6-7 10-2 10 4 a10 10 0 0 1 -20 0 C-10-2 -6-7 0-15 Z
    pts = bezier((0, -15), (6, -7), (10, -2), (10, 4))
    for i in range(41):  # lower semicircle from (10,4) round to (-10,4)
        import math
        a = math.radians(i * 180 / 40)
        pts.append((10 * math.cos(a), 4 + 10 * math.sin(a)))
    pts += bezier((-10, 4), (-10, -2), (-6, -7), (0, -15))
    d.polygon([(ox + x * k, oy + y * k) for x, y in pts], fill=255)
    font = ImageFont.truetype("/usr/share/fonts/opentype/inter/Inter-Medium.otf", 170)
    bb = font.getbbox("Klir")
    top = oy + (4 - 15) * k / 2 + 5 * k - (bb[1] + bb[3]) / 2 + 20  # centre text on the drop's body
    spaced_text(d, (ox + 10 * k + 22, top), "Klir", font, -170 * 0.05)
    return im


def brickanta():
    """Brickanta mark + wordmark. Uses Tektur when available, else Inter Display."""
    im = Image.new("L", (1800, 300), 0)
    d = ImageDraw.Draw(im)
    u = 50  # mark is a 4x4 grid
    ox, oy = 20, 50
    d.polygon([(ox + x * u, oy + y * u) for x, y in [(0, 0), (2, 0), (3, 1), (3, 2), (2, 1), (0, 1)]], fill=255)
    d.polygon([(ox + x * u, oy + y * u) for x, y in [(1, 2), (3, 2), (4, 3), (4, 4), (3, 3), (1, 3)]], fill=255)
    cand = glob.glob("/tmp/**/tektur/Tektur*.ttf", recursive=True)
    path = cand[0] if cand else "/usr/share/fonts/opentype/inter/InterDisplay-SemiBold.otf"
    font = ImageFont.truetype(path, 150)
    try:
        font.set_variation_by_axes([500] if cand else [])
    except Exception:
        pass
    spaced_text(d, (ox + 4 * u + 40, 30), "brıckanta", font, -150 * 0.03)
    return im


def thread():
    """Thread's script logo, drawn from the path data in the conference page (swash + word)."""
    s = open(os.path.join(SB, "thread-conference-landing/index.html")).read()
    paths = [re.search(r"const %s='([^']+)'" % k, s).group(1) for k in ("LOGO_SWASH", "LOGO_WORD")]
    svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="673 5 2485 918" width="2485" height="918">' + "".join(
        '<path fill="#fff" d="%s"/>' % p for p in paths) + "</svg>"
    f = os.path.join(TMP, "thread.svg")
    open(f, "w").write(svg)
    out = os.path.join(TMP, "thread.png")
    html = os.path.join(TMP, "thread.html")
    open(html, "w").write('<body style="margin:0;background:#000"><img id=i src="thread.svg" width=1600>')
    js = ("const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();"
          "const p=await b.newPage({viewport:{width:1600,height:700}});"
          "await p.goto('file://%s');await p.waitForTimeout(400);"
          "await (await p.$('#i')).screenshot({path:'%s'});await b.close()})()") % (html, out)
    root = subprocess.run(["npm", "root", "-g"], capture_output=True, text=True).stdout.strip()
    subprocess.run(["node", "-e", js], check=True, env=dict(os.environ, NODE_PATH=root))
    return Image.open(out).convert("L")


# Wave: the provided logo with its own alpha
wave = Image.open(os.path.join(SB, "wave-tax-landing-origami/img/logo.png")).convert("RGBA")
finish("wave", wave.getchannel("A"), 80)

finish("klir", klir())
finish("brickanta", brickanta())
finish("thread", thread())

# Reprise: cream logo on navy, from the case study cover
cover = Image.open(os.path.join(PF, "build-better-demos-with-ai-cover.webp")).convert("RGB").crop((430, 390, 1500, 690))
finish("reprise", cover.convert("L").point(lambda v: max(0, min(255, (v - 60) * 255 // 150))))

# Postmark Awards: stamp logotype on black (first two lines only, without the year)
pm = Image.open(os.path.join(SB, "postmark-awards-case-study/thumb.png")).convert("RGB").crop((190, 120, 780, 310))
mx = ImageChops.lighter(ImageChops.lighter(pm.getchannel("R"), pm.getchannel("G")), pm.getchannel("B"))
finish("postmark", mx.point(lambda v: max(0, min(255, (v - 30) * 255 // 90))))

# Clearco: dotted wordmark, black on white (supplied artwork)
cc = Image.open(os.path.join(ROOT, "tools/src/clearco.png")).convert("L")
finish("clearco", cc.point(lambda v: 255 - v))
