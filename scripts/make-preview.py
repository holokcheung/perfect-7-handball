"""Draws public/preview.png, the picture shown when someone shares the link.
Needs Pillow, fonttools and brotli. Run: python3 scripts/make-preview.py"""
import io
import math
from pathlib import Path
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
FLOOR, GOAL, INK, LINE, TAPE = "#8FD3C1", "#F2643D", "#2A1036", "#FFFFFF", "#FFD447"
S = 3
W, H = 1200 * S, 630 * S

woff = TTFont(ROOT / "node_modules/@fontsource-variable/anybody/files/anybody-latin-standard-normal.woff2")
woff.flavor = None
buf = io.BytesIO()
woff.save(buf)
AXES = [a.axisTag for a in woff["fvar"].axes]


def font(size, wght, wdth):
    buf.seek(0)
    f = ImageFont.truetype(io.BytesIO(buf.read()), size * S)
    f.set_variation_by_axes([{"wght": wght, "wdth": wdth}[a] for a in AXES])
    return f


im = Image.new("RGB", (W, H), FLOOR)
d = ImageDraw.Draw(im)

# Half court from above, goal on the right edge. 1 m = M pixels.
M = 34 * S
gx, cy = W, H / 2
posts = (cy - 1.5 * M, cy + 1.5 * M)


def area(r, fill):
    for p in posts:
        d.ellipse([gx - r, p - r, gx + r, p + r], fill=fill)
    d.rectangle([gx - r, posts[0], gx, posts[1]], fill=fill)


lw = 5 * S
area(6 * M + lw / 2, LINE)
area(6 * M - lw / 2, GOAL)


def nine(t):
    """A point on the 9 m line, t metres along it from the middle."""
    r, half = 9 * M, 1.5 * M
    s = t * M
    if abs(s) <= half:
        return gx - r, cy + s
    a = (abs(s) - half) / r
    sign = 1 if s > 0 else -1
    return gx - r * math.cos(a), cy + sign * (half + r * math.sin(a))


t = -14.0
while t < 14:
    a, b = nine(t), nine(t + 0.55)
    d.line([a, b], fill=LINE, width=lw)
    t += 1.1

for x, y in ((0.75, 0), (3.6, -6.9), (3.6, 6.9), (6.6, 0), (10.4, -4.6), (10.4, 4.6), (11.6, 0)):
    px, py, r = gx - x * M, cy + y * M, 0.92 * M
    d.ellipse([px - r, py - r, px + r, py + r], fill=LINE)
    r -= 5 * S
    d.ellipse([px - r, py - r, px + r, py + r], fill=INK)

d.text((60 * S, 164 * S), "Can you go", font=font(66, 750, 100), fill=INK, anchor="ls")
big = font(184, 900, 150)
d.text((52 * S, 344 * S), "9-0?", font=big, fill=INK, anchor="ls")
small = font(38, 600, 88)
d.text((60 * S, 436 * S), "Draft an all-time handball seven.", font=small, fill=INK, anchor="ls")
d.text((60 * S, 488 * S), "Win the World Championship.", font=small, fill=INK, anchor="ls")

im.resize((1200, 630), Image.LANCZOS).save(ROOT / "public/preview.png", optimize=True)
print("preview written", AXES)
