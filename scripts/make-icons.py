"""Makes the app icon and the website icons from scripts/icon.png, and draws the launch image. Needs Pillow. Run: python3 scripts/make-icons.py"""
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
FLOOR, INK = "#8FD3C1", "#2A1036"
# The owner's picture: a player with the ball, above the goal area. 1024 x 1024, no transparency, or Apple refuses it.
ICON = Image.open(ROOT / "scripts/icon.png").convert("RGB")
SEVEN = [(232, 206), (806, 176), (812, 326), (560, 858), (386, 842), (612, 337), (240, 358)]


def seven(draw, scale, dx=0.0, dy=0.0):
    draw.polygon([(x * scale + dx, y * scale + dy) for x, y in SEVEN], fill=INK)


def icon(size):
    return ICON.resize((size, size), Image.LANCZOS)


def maskable(size):
    """Android cuts an icon into a circle or another shape. Only a circle of 80 per cent of the width is safe, so the picture is
    smaller here. It stands on the bottom edge, where the goal area ends inside the picture, so the floor goes on without a seam."""
    im = Image.new("RGB", (1024, 1024), FLOOR)
    n = round(1024 * 0.84)
    im.paste(ICON.resize((n, n), Image.LANCZOS), ((1024 - n) // 2, 1024 - n))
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
maskable(512).save(public / "icon-maskable-512.png")
icon(48).save(public / "favicon.png")
print("icons written")
