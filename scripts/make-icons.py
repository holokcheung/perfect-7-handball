"""Makes the app icon and the website icons from scripts/icon.png, and the launch image. Needs Pillow. Run: python3 scripts/make-icons.py"""
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
FLOOR, INK = "#8FD3C1", "#2A1036"
# The owner's picture: a player with the ball, above the goal area. 1024 x 1024, no transparency, or Apple refuses it.
ICON = Image.open(ROOT / "scripts/icon.png").convert("RGB")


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
    """Only the player, with nothing around him. The storyboard has the floor. As one big picture it took 30 MB while the app starts."""
    # Between the mint floor and the ink of the player, red says how much of a pixel belongs to him. The ball is inside his ink ring.
    floor, ink = 0x8F, 0x2A
    ball = Image.new("L", ICON.size, 0)
    ImageDraw.Draw(ball).ellipse([326 - 112, 208 - 112, 326 + 112, 208 + 112], fill=255)
    alpha = ICON.getchannel("R").point([max(0, min(255, round((floor - r) * 255 / (floor - ink)))) for r in range(256)])
    alpha.paste(255, mask=ball)
    alpha.paste(0, (0, 859, 1024, 1024))  # the goal area starts under his foot
    im = Image.new("RGB", ICON.size, INK)
    im.paste(ICON, mask=ball)
    im.putalpha(alpha)
    # He is 641 x 767 with his middle at 523, 468.
    return im.crop((523 - 480, 468 - 480, 523 + 480, 468 + 480)).resize((size, size), Image.LANCZOS)


assets = ROOT / "ios/App/App/Assets.xcassets"
if assets.exists():
    icon(1024).save(assets / "AppIcon.appiconset/AppIcon-512@2x.png")
    for n, name in ((1, "player.png"), (2, "player@2x.png"), (3, "player@3x.png")):
        launch(180 * n).save(assets / "Splash.imageset" / name, optimize=True)

public = ROOT / "public"
icon(180).save(public / "apple-touch-icon.png")
icon(192).save(public / "icon-192.png")
icon(512).save(public / "icon-512.png")
maskable(512).save(public / "icon-maskable-512.png")
icon(48).save(public / "favicon.png")
print("icons written")
