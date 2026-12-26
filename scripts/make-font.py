"""Cuts the four Noto Sans fonts down to the letters the game shows in Japanese, Korean and the two kinds of Chinese,
and writes src/ui/fonts/noto-sans-{jp,kr,hk,sc}.woff2. There is one for each language, because the same letter is drawn
differently in Tokyo, Hong Kong and Beijing.

Run it again whenever a text, fact, team or name in one of them has changed. `npm test` says so if a letter is missing.

    mkdir somewhere-else && cd somewhere-else
    npm install @expo-google-fonts/noto-sans-{jp,kr,hk,sc}
    python3 scripts/make-font.py somewhere-else/node_modules/@expo-google-fonts

It cuts the ones it finds there. Needs fontTools and brotli (pip install fonttools brotli). The fonts are under the SIL
Open Font License, which public/licences.txt has in full. Latin letters and digits are left out: they stay in our own fonts.
"""
import json
import re
import sys
from pathlib import Path

from fontTools import subset, varLib
from fontTools.designspaceLib import AxisDescriptor, DesignSpaceDocument, SourceDescriptor

ROOT = Path(__file__).resolve().parent.parent
# The language, its font, and what the browser writes itself in it: dates and lists.
FONTS = {
    'ja': ('JP', '年月日曜火水木金土、または'),
    'ko': ('KR', '년월일요화수목금토및또는'),
    'zh': ('HK', '年月日星期週周一二三四五六、和及與或'),
    'cn': ('SC', '年月日星期周一二三四五六、和或'),
}
# The lightest and the heaviest cut the game uses. Both have the same points, so everything in between comes for free.
WEIGHTS = {500: '500Medium', 900: '900Black'}

read = lambda p: (ROOT / p).read_text('utf8')


def texts(lang):
    """Everything the game can say in this language. Comments for translators don't count."""
    code = read(f'src/i18n/{lang}.ts')
    yield re.sub(r'^\s*//.*$|\s//\s.*$', '', re.sub(r'/\*.*?\*/', '', code, flags=re.S), flags=re.M)
    for part in json.loads(read(f'src/data/{lang}.json')).values():
        yield from part.values()
    yield from re.findall(rf"{lang}: '([^']*)'", read('src/i18n/app.ts'))
    # The app shows the privacy and support pages in a sheet.
    for page in sorted((ROOT / 'public' / lang).glob('*.html')):
        yield re.search(r'<main>(.*)</main>', page.read_text('utf8'), re.S)[1]
    yield FONTS[lang][1]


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
        sys.exit(f'{source} has no {" ".join(unknown)}')
    s = subset.Subsetter(o)
    s.populate(text=letters)
    s.subset(font)
    return font


def build(lang, place, package):
    have = set(ours())
    if lang == 'cn':
        have -= {ord(c) for c in '“”'}  # as wide as a letter there, see 'Seven SC Quotes' in fonts.css
    letters = ''.join(sorted(c for c in set(''.join(texts(lang))) if ord(c) not in have and c.isprintable()))
    space = DesignSpaceDocument()
    axis = AxisDescriptor()
    axis.name, axis.tag = 'Weight', 'wght'
    axis.minimum = axis.default = min(WEIGHTS)
    axis.maximum = max(WEIGHTS)
    space.addAxis(axis)
    for weight, name in WEIGHTS.items():
        master = SourceDescriptor()
        master.font = cut(package / name / f'NotoSans{place}_{name}.ttf', letters)
        master.location = {'Weight': weight}
        master.familyName, master.styleName = f'Noto Sans {place}', name[3:]
        space.addSource(master)
    font, _, _ = varLib.build(space)
    font.flavor = 'woff2'
    out = ROOT / f'src/ui/fonts/noto-sans-{place.lower()}.woff2'
    font.save(out)
    print(f'{lang}: {len(letters)} letters, {out.stat().st_size / 1000:.0f} KB in {out.relative_to(ROOT)}')


if len(sys.argv) != 2:
    sys.exit(__doc__)
for lang, (place, _) in FONTS.items():
    package = Path(sys.argv[1]) / f'noto-sans-{place.lower()}'
    if package.exists():
        build(lang, place, package)
