"""Builds data/candidates/*.json from raw Wikipedia and Wikidata downloads.

Usage: python3 -I scripts/wiki-candidates.py RAW_DIR
RAW_DIR holds raw.json (Wikidata) and en.json / de.json (article lead sections).
With --links it only prints the most common club link targets, to help fill in aliases.
"""
import collections, json, os, re, sys

raw_dir = sys.argv[1]
here = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
POS = [('goal', 'GK'), ('keeper', 'GK'), ('torwart', 'GK'), ('torhüter', 'GK'),
       ('left wing', 'LW'), ('linksaußen', 'LW'), ('linksaussen', 'LW'), ('right wing', 'RW'), ('rechtsaußen', 'RW'),
       ('left back', 'LB'), ('rückraum links', 'LB'), ('linker rückraum', 'LB'), ('right back', 'RB'), ('rückraum rechts', 'RB'), ('rechter rückraum', 'RB'),
       ('cent', 'CB'), ('middle', 'CB'), ('playmaker', 'CB'), ('rückraum mitte', 'CB'), ('mittlerer rückraum', 'CB'), ('spielmacher', 'CB'),
       ('pivot', 'PV'), ('line player', 'PV'), ('kreis', 'PV')]


def positions(s):
    s = re.sub(r'\[\[(?:[^|\]]*\|)?([^\]]*)\]\]', r'\1', s or '').lower()
    hits = sorted((s.find(k), p) for k, p in POS if k in s)
    out = []
    for _, p in hits:
        if p not in out:
            out.append(p)
    return out


def link(s):
    m = re.search(r'\[\[([^|\]#]+)', s)
    return (m.group(1) if m else re.sub(r"[\[\]{}']|<.*", '', s)).strip()


def years(s):
    s = s or ''
    y = [int(x) for x in re.findall(r'(?:19|20)\d\d', s)]
    if not y:
        return None
    if len(y) > 1:
        return y[0], y[-1]
    return (y[0], 2026) if re.search(r'[-–—]\s*(?:$|\D*$)', s) else (y[0], y[0])


def num(s):
    s = re.sub(r'\[\[(?:[^|\]]*\|)?([^\]]*)\]\]|<.*', r'\1', s or '')
    m = re.search(r'\d+', s.replace(',', ''))
    return int(m.group()) if m else None


def fields(w):
    return {k: v.strip() for k, v in re.findall(r'^\s*\|\s*([a-zA-ZäöüÄÖÜß_ ]+?\d*)\s*=[ \t]*(.*)$', w, re.M)}


people = {}


def person(q):
    return people.setdefault(q, {'qid': q, 'name': None, 'born': None, 'pos': [], 'hand': None, 'spells': [], 'medals': collections.Counter(), 'fame': 0})


rawd = json.load(open(f'{raw_dir}/raw.json'))
Q = lambda u: u.rsplit('/', 1)[-1]
for r in rawd['info']:
    p = person(Q(r['p']))
    p['name'] = p['name'] or r['pl'] or r['mul']
    p['born'] = p['born'] or (int(r['y']) if r['y'] else None)
    p['fame'] = int(r['sl'] or 0)
for r in rawd['spells']:
    if r['tl']:
        person(Q(r['p']))['spells'].append({'team': r['tl'], 'y': (int(r['sy']), int(r['ey']) if r['ey'] else 2026) if r['sy'] else None, 'src': 'wikidata',
                                            'caps': None, 'goals': None})
for r in rawd['pos']:
    q = person(Q(r['p']))
    for x in positions(r['pos']):
        if x not in q['pos']:
            q['pos'].append(x)

MEDAL = re.compile(r'\{\{\s*Medal(Gold|Silver|Bronze)\s*\|([^\n]*)', re.I)
for q, a in json.load(open(f'{raw_dir}/en.json')).items():
    p, w = person(q), a['w']
    f = fields(w)
    p['name'] = re.sub(r'\s*\(.*\)$', '', a['t'])
    if positions(f.get('position')):
        p['pos'] = positions(f.get('position'))
    for k, v in f.items():
        m = re.fullmatch(r'clubs(\d+)', k)
        if m and v:
            p['spells'].append({'team': link(v), 'y': years(f.get('years' + m[1])), 'src': 'enwiki', 'caps': None, 'goals': None})
        m = re.fullmatch(r'national_?team(\d*)', k)
        if m and v:
            n = m[1]
            g = lambda x: f.get(f'national_{x}{n}') or f.get(f'national{x}{n}')
            p['spells'].append({'team': link(v), 'y': years(g('years')), 'src': 'enwiki', 'caps': num(g('caps')), 'goals': num(g('goals'))})
    for metal, rest in MEDAL.findall(w):
        r = rest.lower()
        ev = 'Olympics' if 'olympic' in r else 'World Championship' if 'world' in r else 'EHF Euro' if 'europe' in r else None
        if ev and 'junior' not in r and 'youth' not in r:
            p['medals'][f'{ev} {metal.lower()}'] += 1

if os.path.exists(f'{raw_dir}/de.json'):
    CODE = {'TW': 'GK', 'TH': 'GK', 'LA': 'LW', 'RA': 'RW', 'RL': 'LB', 'RM': 'CB', 'RR': 'RB', 'KR': 'PV', 'KM': 'PV', 'KL': 'PV'}

    def target(v):
        """Article name behind {{ESP|Article|Label}}, {{DEU|Ziel=Article}} or {{SWE|#}} [[Article]]."""
        m = re.search(r'\[\[([^|\]#]+)', v) or re.search(r'Ziel\s*=\s*([^|}]+)', v) or re.search(r'\{\{[A-Z0-9-]+\|([^|}#=]{3,})', v)
        return (m.group(1) if m else re.sub(r'\{\{[^}]*\}\}|<.*', '', v)).strip()

    def codes(v):
        out = [CODE[c] for c in re.findall(r'\b[A-Z]{2}\b', v or '') if c in CODE]
        return list(dict.fromkeys(out)) or positions(v)

    for q, a in json.load(open(f'{raw_dir}/de.json')).items():
        p, w = person(q), a['w']
        f = fields(w)
        p['name'] = p['name'] or re.sub(r'\s*\(.*\)$', '', a['t'])
        for x in codes(f.get('position')) + codes(f.get('zweitposition')):
            if x not in p['pos']:
                p['pos'].append(x)
        h = f.get('wurfhand', '').lower()
        p['hand'] = 'L' if h.startswith('link') else 'R' if h.startswith('recht') else p['hand']
        yr = lambda k: (lambda m: int(m.group()) if m else None)(re.search(r'(?:19|20)\d\d', f.get(k, '')))
        now = 2026 if target(f.get('jetztverein', '')) else None
        start, last = yr('karrierebeginn'), None
        for n in range(1, 25):
            v = target(f.get(f'verein{n}', ''))
            if not v and f'verein{n}' not in f:
                break
            end = yr(f'bis_jahr{n}')
            if v:
                e = end or now
                p['spells'].append({'team': v, 'y': (start or e, e) if e else None, 'src': 'dewiki', 'caps': None, 'goals': None})
            start, last = end or start, end or last
        if now:
            p['spells'].append({'team': target(f['jetztverein']), 'y': (start or 2026, 2026), 'src': 'dewiki', 'caps': None, 'goals': None})
        br = lambda k: re.split(r'<br\s*/?>', re.sub(r'<ref.*?(?:/>|</ref>)', '', f.get(k, '')))
        deb, caps = br('debuet'), br('länderspiele (tore)')
        for i, v in enumerate(br('nationalmannschaft')):
            t = 'East Germany men\'s national handball team' if re.search(r'\{\{(?:DDR|GDR)', v) else target(v)
            if not t or re.search(r'U-?\d\d|Junior|Jugend', t):
                continue
            d = re.search(r'(?:19|20)\d\d', deb[i] if i < len(deb) else '')
            c = re.search(r'(\d+)\s*(?:\((\d+)\))?', caps[i].replace('.', '') if i < len(caps) else '')
            end = now or last
            # The article gives the debut only. The end of his career is the latest it can have ended.
            p['spells'].append({'team': t, 'y': (int(d.group()), max(end, int(d.group()))) if d and end else None, 'src': 'dewiki (debut to end of career)',
                                'caps': int(c[1]) if c else None, 'goals': int(c[2]) if c and c[2] else None})

if '--links' in sys.argv:
    c = collections.Counter(s['team'] for p in people.values() for s in p['spells'])
    print('\n'.join(f'{n}\t{t}' for t, n in c.most_common(420)))
    sys.exit()

teams = json.load(open(f'{here}/data/teams.json'))
alias = {}
for t in teams:
    for a in t['aliases']:
        assert alias.get(a.lower(), t['id']) == t['id'], a
        alias[a.lower()] = t['id']
ERAS = [('1970s', 1970, 1979), ('1980s', 1980, 1989), ('1990s', 1990, 1999), ('2000s', 2000, 2009), ('2010s', 2010, 2019), ('2020s', 2020, 2026)]
by = collections.defaultdict(dict)
for q, p in people.items():
    for s in p['spells']:
        t = alias.get(s['team'].lower())
        if not t:
            continue
        e = by[t].setdefault(q, {'qid': q, 'name': p['name'], 'born': p['born'], 'pos': p['pos'], 'hand': p['hand'], 'fame': p['fame'], 'medals': dict(p['medals']),
                                 'years': [], 'approx': [], 'caps': None, 'goals': None, 'src': []})
        key = 'approx' if 'debut' in s['src'] else 'years'
        if s['y'] and list(s['y']) not in e[key]:
            e[key].append(list(s['y']))
        e['caps'] = e['caps'] or s['caps']
        e['goals'] = e['goals'] if e['goals'] is not None else s['goals']
        if s['src'] not in e['src']:
            e['src'].append(s['src'])
os.makedirs(f'{here}/data/candidates', exist_ok=True)
for t in teams:
    rows = []
    for e in by[t['id']].values():
        # Estimated national team years only count when nothing exact is known.
        e['estimated'] = not e['years'] and bool(e['approx'])
        e['years'] = e['years'] or e['approx']
        del e['approx']
        # A single overlapping summer (joined or left in the first or last year of a decade) still counts, but is marked weak.
        e['eras'] = sorted({n for n, a, b in ERAS for y in e['years'] if y[0] <= b and y[1] >= a})
        rows.append(e)
    rows.sort(key=lambda e: (-(e['caps'] or 0) / 10 - e['fame'] - 5 * sum(e['medals'].values())))
    with open(f"{here}/data/candidates/{t['id']}.json", 'w') as fh:  # one player per line
        fh.write('[\n' + ',\n'.join(json.dumps(r, ensure_ascii=False, separators=(',', ':')) for r in rows) + '\n]\n')
    c = collections.Counter(x for r in rows for x in r['eras'])
    gk = collections.Counter(x for r in rows for x in r['eras'] if 'GK' in r['pos'])
    print(f"{t['id']:<6}{len(rows):>5}  " + '  '.join(f'{n[:4]}:{c[n]}/{gk[n]}' for n, _, _ in ERAS))
