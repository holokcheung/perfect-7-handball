import { spawnSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterAll, describe, expect, it } from 'vitest'
import type { Card, GameData, Pos } from '../engine/types'
import { LANGS } from '../i18n/app'

/** scripts/build-data.mjs, run on small made-up projects. */
const SCRIPT = fileURLToPath(new URL('../../scripts/build-data.mjs', import.meta.url))
const made: string[] = []
/** The script has a list of its own. It has to be the one of the app without English. */
const OTHERS = LANGS.filter((l) => l !== 'en')
afterAll(() => made.forEach((dir) => rmSync(dir, { recursive: true })))

type Player = { qid: string; name: string; pos: Pos[]; ovr: number; fact?: string; legend?: unknown; [more: string]: unknown }
type Files = Record<string, unknown>

const SHAPE: Pos[] = ['GK', 'LW', 'LB', 'CB', 'RB', 'RW', 'PV', 'GK', 'LB', 'CB', 'PV']
const squad = (team: string, era: string, ovr = 80): Player[] =>
  SHAPE.map((pos, i) => ({
    qid: `x-${team.toLowerCase()}-${era}-${i}`, name: `${team} ${era} ${i}`, pos: [pos], ovr, src: 'https://example.com',
    ...(pos === 'GK' ? { sav: ovr, out: ovr } : { att: ovr, ply: ovr, def: ovr, spd: ovr }),
  }))
/** A squad from the 1980s with these players marked as legends. */
const old = (team: string, marked: number, change: Partial<Player> = {}): Player[] =>
  squad(team, '1980s', 90).map((p, i) => (i < marked ? { ...p, legend: true, fact: `Great number ${i}`, ...(i === 0 && change) } : p))

/** Two nations and the 17 clubs of the league. `change` replaces or adds files. */
function build(change: Files = {}, ...flags: string[]) {
  const root = mkdtempSync(join(tmpdir(), 'perfect7-'))
  made.push(root)
  const clubs = Array.from({ length: 17 }, (_, i) => `club${i}`)
  const teams = [
    ...['AAA', 'BBB'].map((id) => ({ id, kind: 'nation', name: `Land ${id}`, short: id, colors: ['#000000', '#FFFFFF'], alltime: true, now: true })),
    ...clubs.map((id) => ({ id, kind: 'club', name: `HC ${id}`, short: 'HC', colors: ['#000000', '#FFFFFF'], alltime: false, now: true })),
  ]
  const files: Files = {
    'data/teams.json': teams,
    'data/wc.json': Array.from({ length: 8 }, (_, g) => ({ id: 'ABCDEFGH'[g], teams: [0, 1, 2, 3].map((i) => ({ id: g + i ? `W${g}${i}` : 'AAA', name: 'Land', short: 'L', strength: 80 })) })),
    'data/league.json': clubs.map((id) => ({ id, strength: 85 })),
    ...Object.fromEntries(teams.map((t) => [`data/rosters/${t.id}.json`, { team: t.id, eras: { now: squad(t.id, 'now'), ...(t.alltime && { '2000s': squad(t.id, '2000s') }) } }])),
    ...change,
  }
  for (const [path, content] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true })
    writeFileSync(join(root, path), typeof content === 'string' ? content : JSON.stringify(content))
  }
  mkdirSync(join(root, 'src/data'), { recursive: true })
  const { status, stdout, stderr } = spawnSync(process.execPath, [SCRIPT, ...flags], { env: { ...process.env, DATA_ROOT: root }, encoding: 'utf8' })
  const read = (path: string) => (existsSync(join(root, path)) ? JSON.parse(readFileSync(join(root, path), 'utf8')) : undefined)
  return { ok: status === 0, out: stdout + stderr, read, game: read('src/data/game.json') as GameData }
}
/** The real project, built somewhere else. The public copy has no data/candidates. */
function again(candidates = true) {
  const root = mkdtempSync(join(tmpdir(), 'perfect7-'))
  made.push(root)
  cpSync('data', join(root, 'data'), { recursive: true, filter: (from) => candidates || from !== join('data', 'candidates') })
  mkdirSync(join(root, 'src/data'), { recursive: true })
  const { stdout, stderr } = spawnSync(process.execPath, [SCRIPT], { env: { ...process.env, DATA_ROOT: root }, encoding: 'utf8' })
  return { root, out: stdout + stderr }
}
const nation = (id: string, eras: Record<string, Player[]>) => ({ [`data/rosters/${id}.json`]: { team: id, eras: { now: squad(id, 'now'), '2000s': squad(id, '2000s'), ...eras } } })

it('was run after the last change to a squad, an opponent or a translation. If not: npm run data', () => {
  const { root, out } = again()
  expect(out).toContain(', 0 errors')
  const written = readdirSync(join(root, 'src/data')).map((file) => `src/data/${file}`)
  expect(written).toContain('src/data/game.json')
  for (const file of [...written, 'data/i18n/facts.en.json']) {
    expect(readFileSync(join(root, file), 'utf8') === readFileSync(file, 'utf8'), `${file} is up to date`).toBe(true)
  }
})

it('can be run in the public copy, which has no list of who is known to have played', () => {
  const { root, out } = again(false)
  expect(existsSync(join(root, 'data/candidates'))).toBe(false)
  expect(out).toContain(', 0 errors')
  expect(out).toMatch(/warning .*no data\/candidates here/)
  expect(readFileSync(join(root, 'src/data/game.json'), 'utf8') === readFileSync('src/data/game.json', 'utf8')).toBe(true)
})

describe('building the player data', () => {
  it('ships marked legends as an era of their own, and nobody else from before 2000', () => {
    const { ok, out, game } = build(nation('AAA', { '1980s': old('AAA', 4) }))
    expect(out).toContain('4 legends in 1 teams')
    expect(ok).toBe(true)
    const legends = game.cards.filter((c: Card) => c.era === 'legends')
    expect(legends.map((c) => c.id)).toEqual([0, 1, 2, 3].map((i) => `AAA:legends:x-aaa-1980s-${i}`))
    expect(legends[0]).toMatchObject({ decade: '1980s', fact: 'Great number 0', ovr: 90, teamId: 'AAA' })
    expect(new Set(game.cards.map((c) => c.era))).toEqual(new Set(['2000s', 'now', 'legends']))
    expect(JSON.stringify(game)).not.toContain('"legend":')
  })

  it('lets an old list hold nothing but legends, but not half a squad', () => {
    expect(build(nation('AAA', { '1980s': old('AAA', 3).slice(0, 3) })).ok).toBe(true)
    const half = build(nation('AAA', { '1980s': old('AAA', 3).slice(0, 5) }))
    expect(half.ok).toBe(false)
    expect(half.out).toContain('AAA 1980s: 5 players, needs 7 to 16')
  })

  it('asks for a source for everybody the lists of known players do not have', () => {
    const now = squad('AAA', 'now').map((p, i) => (i ? p : { ...p, src: undefined }))
    const file = { 'data/candidates/BBB.json': [] }
    const { ok, out } = build({ ...nation('AAA', { now }), ...file })
    expect(ok).toBe(false)
    expect(out).toContain('AAA now AAA now 0: not a known Land AAA player, needs src')
  })

  it('uses a throwing hand known from one roster on all his cards', () => {
    const [, wing, ...rest] = squad('AAA', 'now')
    const { game } = build(nation('AAA', { now: [squad('AAA', 'now')[0]!, { ...wing!, hand: 'L' }, ...rest], '2000s': [...squad('AAA', '2000s'), wing!] }))
    expect(game.cards.filter((c) => c.personId === wing!.qid).map((c) => c.hand)).toEqual(['L', 'L'])
  })

  it('keeps players who have left a squad apart, for drafts that still have them', () => {
    const [gone] = squad('AAA', 'now').map((p) => ({ ...p, team: 'AAA', era: 'now', qid: 'x-gone', name: 'Gone', fact: 'Gone for good' }))
    const { ok, game, read } = build({ 'data/retired.json': [gone] })
    expect(ok).toBe(true)
    expect(game.cards.some((c) => c.personId === 'x-gone')).toBe(false)
    expect(game.retired).toHaveLength(1)
    expect(game.retired![0]).toMatchObject({ id: 'AAA:now:x-gone', name: 'Gone', pos: ['GK'], ovr: 80, price: 5, fact: 'Gone for good' })
    expect(Object.keys(game.retired![0]!)).toEqual(Object.keys({ ...game.cards[0], fact: '' }))
    // His fact is still read by somebody, so it is still translated.
    expect(read('data/i18n/facts.en.json')).toContain('Gone for good')
    expect(build().game.retired).toBeUndefined()

    const back = build({ 'data/retired.json': [{ ...gone, qid: 'x-aaa-now-0' }, { ...gone, team: 'XXX' }, { ...gone, ovr: undefined }] })
    expect(back.ok).toBe(false)
    expect(back.out).toContain('retired: Gone is in the squad AAA now again')
    expect(back.out).toContain('retired: Gone played for XXX now, which is not in the game')
    expect(back.out).toContain('retired: Gone has no ovr')
  })

  it('only warns when nobody is marked yet', () => {
    const { ok, out, game } = build(nation('AAA', { '1980s': old('AAA', 0) }))
    expect(ok).toBe(true)
    expect(out).toMatch(/warning .*no roster has a card marked/)
    expect(game.cards.some((c) => c.era === 'legends')).toBe(false)
  })

  it.each([
    ['two legends', { '1980s': old('AAA', 2) }, '2 legends, needs 3 to 8'],
    ['nine legends', { '1980s': old('AAA', 9) }, '9 legends, needs 3 to 8'],
    ['an overall of 87', { '1980s': old('AAA', 3, { ovr: 87, sav: 87 }) }, 'needs an overall of 88'],
    ['no fact', { '1980s': old('AAA', 3, { fact: undefined }) }, 'needs a fact'],
    ['a mark that is not true', { '1980s': old('AAA', 4, { legend: 'yes' }) }, 'can only be true'],
    ['a legend from the 2000s', { '2000s': old('AAA', 3) }, 'before 2000'],
    ['a legend in the squad of today', { now: old('AAA', 3) }, 'before 2000'],
    ['one person as two legends', { '1980s': old('AAA', 3), '1990s': squad('AAA', '1990s', 90).map((p, i) => (i ? p : { ...old('AAA', 1)[0]! })) }, 'two legend cards'],
    ['a fact of 61 characters', { '2000s': squad('AAA', '2000s').map((p) => ({ ...p, fact: 'x'.repeat(61) })) }, 'max 60'],
  ])('refuses %s and writes nothing', (_, eras, message) => {
    const { ok, out, game } = build(nation('AAA', eras))
    expect(out).toContain(message)
    expect(ok).toBe(false)
    expect(game).toBeUndefined()
  })
})

describe('building the translations', () => {
  const cup = Object.fromEntries(Array.from({ length: 32 }, (_, i) => [i ? `W${Math.floor(i / 4)}${i % 4}` : 'AAA', `Name ${i}`]))
  const facts = Object.fromEntries([0, 1, 2].map((i) => [`Great number ${i}`, `Größe ${i}`]))
  const all = (teams: unknown, lines: unknown): Files => Object.fromEntries(OTHERS.flatMap((l) => [[`data/i18n/${l}/teams.json`, teams], [`data/i18n/${l}/facts.json`, lines]]))
  const legends = nation('AAA', { '1980s': old('AAA', 3) })
  const names = { ...cup, BBB: 'Land B' }

  it('lists the facts to translate and counts what is missing', () => {
    const { ok, out, read } = build(legends)
    expect(ok).toBe(true)
    expect(read('data/i18n/facts.en.json')).toEqual(['Great number 0', 'Great number 1', 'Great number 2'])
    expect(read('src/data/de.json')).toEqual({ teams: {}, facts: {}, names: {} })
    for (const lang of OTHERS) {
      expect(out).toContain(`${lang}: 3 facts not translated`)
      expect(out).toContain(`${lang}: 32 teams in the World Championship without a name`)
      expect(out).toContain(`${lang}: 1 other nations without a name: BBB`)
    }
  })

  it('fails on a missing translation with --strict only', () => {
    const { ['Great number 2']: _, ...two } = facts
    const files = { ...legends, ...all(names, two) }
    expect(build(files).ok).toBe(true)
    const strict = build(files, '--strict')
    expect(strict.out).toMatch(/ERROR .*de: 1 facts not translated/)
    expect(strict.ok).toBe(false)
    expect(build({ ...legends, ...all(names, facts) }, '--strict').ok).toBe(true)
  })

  it('ships only what is in the game and warns about leftovers', () => {
    const { ok, out, read } = build({ ...legends, ...all({ ...names, club3: 'HK Klub 3', ZZZ: 'Weg' }, { ...facts, 'Old fact': 'Alt' }) }, '--strict')
    expect(ok).toBe(true)
    expect(out).toContain("de: 1 names of unknown teams: ZZZ")
    expect(out).toContain("de: 1 translated facts that aren't in the game any more")
    expect(read('src/data/fr.json')).toEqual({ teams: { ...names, club3: 'HK Klub 3' }, facts, names: {} })
  })

  it('takes the spelling a language uses for a player, and notices one for nobody', () => {
    const files = { ...legends, 'data/i18n/de/names.json': { 'x-aaa-now-1': 'Lawrow', 'x-nobody': 'Niemand' } }
    const { ok, out, read } = build(files)
    expect(ok).toBe(true)
    expect(read('src/data/de.json').names).toEqual({ 'x-aaa-now-1': 'Lawrow' })
    expect(out).toContain('de: 1 spellings for unknown players: x-nobody')
  })

  it('refuses long translations and broken files with --strict, and carries on without', () => {
    const long = { ...legends, ...all(names, { ...facts, 'Great number 0': 'x'.repeat(76) }) }
    expect(build(long).ok).toBe(true)
    expect(build(long, '--strict')).toMatchObject({ ok: false, out: expect.stringContaining('max 75') })
    // A Chinese, Japanese or Korean letter is as wide as two.
    const wide = (letter: string, n: number) => build({ ...legends, ...all(names, { ...facts, 'Great number 0': letter.repeat(n) }) }, '--strict')
    for (const letter of ['冠', 'カ', '우']) {
      expect(wide(letter, 37).ok, letter).toBe(true)
      expect(wide(letter, 38), letter).toMatchObject({ ok: false, out: expect.stringContaining('76 characters, max 75') })
    }
    const broken = { ...legends, ...all(names, '{"Great') }
    expect(build(broken)).toMatchObject({ ok: true, out: expect.stringContaining('not valid JSON') })
    expect(build(broken, '--strict').ok).toBe(false)
  })
})
