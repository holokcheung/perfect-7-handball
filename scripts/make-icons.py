"""Draws the app icon, launch image and website icons. Needs Pillow. Run: python3 scripts/make-icons.py"""
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
FLOOR, GOAL, INK, LINE = "#8FD3C1", "#F2643D", "#2A1036", "#FFFFFF"
SEVEN = [(232, 206), (806, 176), (812, 326), (560, 858), (386, 842), (612, 337), (240, 358)]


def seven(draw, scale, dx=0.0, dy=0.0):
    draw.polygon([(x * scale + dx, y * scale + dy) for x, y in SEVEN], fill=INK)


def icon(size):
    s = 4096 / 1024
    im = Image.new("RGB", (4096, 4096), FLOOR)
    d = ImageDraw.Draw(im)
    for r, c in ((742, LINE), (708, GOAL)):
        d.ellipse([(512 - r) * s, (1290 - r) * s, (512 + r) * s, (1290 + r) * s], fill=c)
    seven(d, s)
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
icon(48).save(public / "favicon.png")
print("icons written")
