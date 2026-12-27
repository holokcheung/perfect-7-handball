"""Draws the app icon, launch image and website icons. Needs Pillow. Run: python3 scripts/make-icons.py"""
from math import cos, radians, sin
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
FLOOR, GOAL, INK, LINE, TAPE = "#8FD3C1", "#F2643D", "#2A1036", "#FFFFFF", "#FFD447"
SEVEN = [(232, 206), (806, 176), (812, 326), (560, 858), (386, 842), (612, 337), (240, 358)]


def seven(draw, scale, dx=0.0, dy=0.0):
    draw.polygon([(x * scale + dx, y * scale + dy) for x, y in SEVEN], fill=INK)


def limb(draw, at, points, width):
    """A thick line with round ends and round corners."""
    r = width / 2
    for a, b in zip(points, points[1:]):
        (ax, ay), (bx, by) = a, b
        long = ((bx - ax) ** 2 + (by - ay) ** 2) ** 0.5
        nx, ny = (ay - by) / long * r, (bx - ax) / long * r
        draw.polygon([at(ax + nx, ay + ny), at(bx + nx, by + ny), at(bx - nx, by - ny), at(ax - nx, ay - ny)], fill=INK)
    for x, y in points:
        disc(draw, at, x, y, r, INK)


def disc(draw, at, x, y, r, fill):
    draw.ellipse([at(x - r, y - r), at(x + r, y + r)], fill=fill)


def icon(size, fit=1.0):
    """A jump shot, off the ground outside the goal area. A smaller fit leaves room for phones that cut a round icon."""
    s = 4096 / 1024
    im = Image.new("RGB", (4096, 4096), FLOOR)
    d = ImageDraw.Draw(im)

    def at(x, y):
        return (512 + (x - 512) * fit) * s, (512 + (y - 512) * fit) * s

    for r, c in ((750, LINE), (716, GOAL)):
        disc(d, at, 512, 1616, r, c)
    limb(d, at, [(494, 600), (452, 752), (312, 806)], 92)
    limb(d, at, [(522, 604), (668, 640), (652, 792)], 92)
    limb(d, at, [(346, 262), (378, 392), (700, 446), (806, 352)], 76)
    d.polygon([at(*p) for p in ((458, 406), (634, 434), (592, 584), (520, 640), (449, 592))], fill=INK)
    disc(d, at, 600, 262, 80, INK)
    # The ball, with one panel in the middle and five around it
    x, y = 326, 208
    disc(d, at, x, y, 123, INK)
    disc(d, at, x, y, 101, TAPE)
    if size > 48:   # in a browser tab the lines would only make the ball muddy
        turn = [radians(72 * k - 70) for k in range(5)]
        panel = [(x + 49 * cos(a), y + 49 * sin(a)) for a in turn]
        limb(d, at, [*panel, panel[0]], 15)
        for a, corner in zip(turn, panel):
            limb(d, at, [corner, (x + 110 * cos(a), y + 110 * sin(a))], 15)
    return im.resize((size, size), Image.LANCZOS)


def launch(size):
    """Only the 7, with nothing around it. The storyboard has the floor. As one big picture it took 30 MB while the app starts."""
    im = Image.new("RGBA", (2048, 2048), INK + "00")
    seven(ImageDraw.Draw(im), 2)
    return im.resize((size, size), Image.LANCZOS)


assets = ROOT / "ios/App/App/Assets.xcassets"
if assets.exists():
    icon(1024).save(assets / "AppIcon.appiconset/AppIcon-512@2x.png")
    for n, name in ((1, "seven.png"), (2, "seven@2x.png"), (3, "seven@3x.png")):
        launch(180 * n).save(assets / "Splash.imageset" / name, optimize=True)

public = ROOT / "public"
icon(180).save(public / "apple-touch-icon.png")
icon(192).save(public / "icon-192.png")
icon(512).save(public / "icon-512.png")
icon(512, 0.84).save(public / "icon-512-maskable.png")
icon(48).save(public / "favicon.png")
print("icons written")
