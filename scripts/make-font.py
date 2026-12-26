"""Cuts Noto Sans HK down to the letters the Chinese game shows and writes src/ui/fonts/noto-sans-hk.woff2.

Run it again whenever a Chinese text, fact, team or name has changed. `npm test` says so if a letter is missing.

    mkdir somewhere-else && cd somewhere-else && npm install @expo-google-fonts/noto-sans-hk
    python3 scripts/make-font.py somewhere-else/node_modules/@expo-google-fonts/noto-sans-hk

Needs fontTools and brotli (pip install fonttools brotli). The font is under the SIL Open Font License, which the file
carries in its name table and the app names in About. Latin letters and digits are left out: they stay in our own fonts.
"""
import json
import re
import sys
from pathlib import Path

from fontTools import subset, varLib
from fontTools.designspaceLib import AxisDescriptor, DesignSpaceDocument, SourceDescriptor

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'src/ui/fonts/noto-sans-hk.woff2'
# The lightest and the heaviest cut the game uses. Both have the same points, so everything in between comes for free.
WEIGHTS = {500: '500Medium', 900: '900Black'}
# What the browser writes itself: dates and lists.
DATES = '年月日星期週周一二三四五六、和及與或'

read = lambda p: (ROOT / p).read_text('utf8')


def texts():
    """Everything the game can say in Chinese. Comments for translators don't count."""
    code = read('src/i18n/zh.ts')
    yield re.sub(r'^\s*//.*$|\s//\s.*$', '', re.sub(r'/\*.*?\*/', '', code, flags=re.S), flags=re.M)
    for part in json.loads(read('src/data/zh.json')).values():
        yield from part.values()
    yield from re.findall(r"zh: '([^']*)'", read('src/i18n/app.ts'))
    # The app shows the privacy and support pages in a sheet.
    for page in sorted((ROOT / 'public/zh').glob('*.html')):
        yield re.search(r'<main>(.*)</main>', page.read_text('utf8'), re.S)[1]
    yield DATES
    # For looking at texts that aren't in the game yet.
    for extra in sys.argv[2:]:
        yield Path(extra).read_text('utf8')


def ours():
    """The letters our own two fonts have, as fonts.css says."""
    for ranges in re.findall(r'unicode-range: ([^;]*);', read('src/ui/fonts.css')):
        for part in ranges.split(','):
            a, _, b = part.strip()[2:].partition('-')
            yield from range(int(a, 16), int(b or a, 16) + 1)


def cut(source, letters):
    o = subset.Options()
    o.hinting = False
    o.notdef_outline = True
    # Half-width brackets and stops, for the browsers that close the gap between two of them.
    o.layout_features = ['halt']
    o.name_IDs = [0, 1, 2, 3, 4, 5, 6, 13, 14]
    o.drop_tables += ['BASE', 'STAT', 'vhea', 'vmtx', 'VORG']
    font = subset.load_font(source, o)
    unknown = [c for c in letters if ord(c) not in font.getBestCmap()]
    if unknown:
        sys.exit(f'Noto Sans HK has no {" ".join(unknown)}')
    s = subset.Subsetter(o)
    s.populate(text=letters)
    s.subset(font)
    return font


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    package = Path(sys.argv[1])
    have = set(ours())
    letters = ''.join(sorted(c for c in set(''.join(texts())) if ord(c) not in have and c.isprintable()))
    space = DesignSpaceDocument()
    axis = AxisDescriptor()
    axis.name, axis.tag = 'Weight', 'wght'
    axis.minimum = axis.default = min(WEIGHTS)
    axis.maximum = max(WEIGHTS)
    space.addAxis(axis)
    for weight, name in WEIGHTS.items():
        master = SourceDescriptor()
        master.font = cut(package / name / f'NotoSansHK_{name}.ttf', letters)
        master.location = {'Weight': weight}
        master.familyName, master.styleName = 'Noto Sans HK', name[3:]
        space.addSource(master)
    font, _, _ = varLib.build(space)
    font.flavor = 'woff2'
    OUT.parent.mkdir(exist_ok=True)
    font.save(OUT)
    print(f'{len(letters)} letters, {OUT.stat().st_size / 1000:.0f} KB in {OUT.relative_to(ROOT)}')


main()
