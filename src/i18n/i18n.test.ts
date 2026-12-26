import { describe, expect, it, vi } from 'vitest'
import game from '../data/game.json'
import { NOTE_IDS, POSITIONS, type NoteId } from '../engine/types'
import { LANG_NAME, LANGS } from './app'
import en from './en'
import { detect } from './index'
import { loadNames, loadTexts } from './load'
import type { MatchWords, NoteWords, TeamWord } from './types'

const texts = async (lang: (typeof LANGS)[number]) => (lang === 'en' ? en : loadTexts(lang))

/** Every text and function in a catalogue with its address: "home.kind.nation.label". */
const walk = (x: unknown, at = ''): [string, unknown][] =>
  typeof x === 'object' && x !== null ? Object.entries(x).flatMap(([k, v]) => walk(v, at ? `${at}.${k}` : k)) : [[at, x]]

describe('the language of the device', () => {
  it('takes the first one the game speaks', () => {
    expect(detect(['de-AT', 'en'])).toBe('de')
    expect(detect(['sv-SE', 'da-DK', 'en-GB'])).toBe('da')
    expect(detect(['FR'])).toBe('fr')
    expect(detect(['en-US', 'de'])).toBe('en')
  })
  it('is Chinese for every kind of Chinese', () => {
    for (const code of ['zh-HK', 'zh-Hant', 'zh-Hant-HK', 'zh-TW', 'zh-CN', 'zh-Hans-CN', 'zh', 'yue', 'yue-Hant-HK']) expect(detect([code, 'en']), code).toBe('zh')
  })
  it('is English when there is none', () => {
    expect(detect(['is', 'es-ES'])).toBe('en')
    expect(detect([])).toBe('en')
    expect(detect(undefined)).toBe('en')
    // Not every code that starts with "da" or "de" is Danish or German.
    expect(detect(['dak', 'den'])).toBe('en')
  })
})

it('names every language in itself', () => {
  expect(LANGS.map((l) => LANG_NAME[l])).toEqual(['English', 'Deutsch', 'Français', 'Dansk', '繁體中文'])
})

describe.each(LANGS)('the catalogue %s', (lang) => {
  const words: NoteWords = {
    a: 'Þorgeirsson', b: 'Šego', at: 'LW', main: 'CB', team: { id: 'DEN', kind: 'nation', name: 'Denmark' }, era: '2010s', count: 4, us: 28, them: 29,
  }

  it('has a sentence for every note, and names the players it needs', async () => {
    const t = await texts(lang)
    expect(Object.keys(t.notes).sort()).toEqual([...NOTE_IDS].sort())
    for (const id of NOTE_IDS) for (const [i, say] of t.notes[id].entries()) {
      const said = say(words)
      // A Chinese sentence says as much in half the letters.
      expect(said, `${id} ${i}`).toMatch(lang === 'zh' ? /\S.{5,}/ : /\S.{10,}/)
      expect(said, `${id} ${i}`).not.toMatch(/undefined|\[object|NaN/)
      // Which players the English sentence names is what the others have to name too, in either wording.
      const named = (all: readonly ((n: NoteWords) => string)[], who: string) => all.some((s) => s(words).includes(who))
      for (const who of [words.a, words.b]) if (named([en.notes[id][0]], who)) expect(said, `${id} ${i} leaves out ${who}`).toContain(who)
    }
  })

  it('never names the player at a thin spot, but always his position', async () => {
    const [say] = (await texts(lang)).notes['thin-spot']
    const all = POSITIONS.map((at) => say({ ...words, at }))
    expect(all.join()).not.toMatch(/Þorgeirsson|Šego/)
    expect(new Set(all).size).toBe(7)
  })

  it('says "both played" for a decade and "play together" only for the squads of today', async () => {
    const t = await texts(lang)
    const [say] = t.notes['together' satisfies NoteId]
    const decade = say(words)
    const now = say({ ...words, era: 'now' })
    expect(decade).not.toBe(now)
    if (lang === 'en') {
      expect(decade).toBe('Þorgeirsson and Šego both played for Denmark in the 2010s')
      expect(now).toBe('Þorgeirsson and Šego play together for Denmark')
    }
  })

  it('has every text, and none is empty', async () => {
    const t = await texts(lang)
    // The number of wordings for a note is up to the translator.
    const keys = (x: unknown) => walk(x).map(([k]) => k).filter((k) => !k.startsWith('notes.')).sort()
    expect(keys(t)).toEqual(keys(en))
    // Only the small word next to the record may be missing.
    for (const [k, v] of walk(t)) if (typeof v !== 'function' && k !== 'recordWord') expect(v, k).toMatch(/\S/)
  })

  it('keeps the record whole in the big question', async () => {
    const t = await texts(lang)
    for (const w of [9, 34]) {
      const record = t.record({ w, d: 0, l: 0 })
      expect(t.home.ask(record).split(record).length).toBe(2)
    }
  })

  it('takes the number of coins from the game', async () => {
    const t = await texts(lang)
    for (const say of [t.home.style.budget.hint, t.how.budget]) {
      expect(say(90)).toMatch(/\b90[ \u2009]?\p{L}/u)
      expect(say(90)).not.toContain('100')
    }
  })

  it('says who the opponent was, home and away', async () => {
    const t = await texts(lang)
    const opponent: TeamWord = { id: 'kiel', kind: 'club', name: 'THW Kiel' }
    const match: MatchWords = { stage: 'league', us: 31, them: 30, result: 'W', opponent }
    const said = [undefined, true, false].map((home) => t.matchAloud({ ...match, home }))
    for (const s of said) expect(s).toMatch(/THW Kiel.*31.30/)
    expect(new Set(said).size).toBe(3)
  })

  it('says a perfect run aloud with its own marks', async () => {
    const { result } = await texts(lang)
    const run = { w: 9, d: 0, l: 0, finish: 'champion' } as const
    const said = result.aloud({ ...run, perfect: true })
    expect(said.startsWith(result.perfect)).toBe(true)
    expect(said.endsWith(result.aloud(run))).toBe(true)
    if (lang === 'zh') expect(said).not.toMatch(/[.,]/)
  })

  it('writes dates and lists its own way', async () => {
    const t = await texts(lang)
    expect(() => new Intl.DateTimeFormat(t.locale)).not.toThrow()
    expect(t.daily.date('2027-01-13')).toMatch(/13/)
    const all = t.draft.selected('Šego', [...POSITIONS])
    expect(all).toContain('Šego')
  })
})

describe('the record', () => {
  const said = async (w: number, d: number, l: number) => Promise.all(LANGS.map(async (lang) => {
    const t = await texts(lang)
    return `${t.record({ w, d, l })} ${t.recordWord}`.trim()
  })).then((all) => all.slice(0, LANGS.indexOf('zh')))
  it('is wins and losses, but wins out of matches in French', async () => {
    expect(await said(9, 0, 0)).toEqual(['9-0', '9:0 Siege', '9/9', '9-0 i sejre'])
    expect(await said(8, 1, 0)).toEqual(['8-0', '8:0 Siege', '8/9', '8-0 i sejre'])
    expect(await said(26, 3, 5)).toEqual(['26-5', '26:5 Siege', '26/34', '26-5 i sejre'])
  })
  it('has its figures in Chinese, too', async () => {
    const { record } = await texts('zh')
    expect(record({ w: 9, d: 0, l: 0 })).toBe('9-0')
    expect(record({ w: 26, d: 3, l: 5 })).toBe('26-5')
  })
  it('never looks like the score of a match in a French sentence', async () => {
    const t = await texts('fr')
    for (const [k, v] of walk(t)) if (typeof v === 'string') expect(v, k).not.toMatch(/\b(9|34)-0\b/)
  })
})

it('counts points in a table the way the country does', async () => {
  const row = { w: 28, d: 1, l: 5, pts: 57 }
  const said = (stage: 'group' | 'league') => Promise.all(LANGS.map(async (lang) => (await texts(lang)).result.points({ ...row, stage })))
  // A German league table has minus points too, the World Championship doesn't.
  expect(await said('league')).toEqual(['57', '57:11', '57', '57', '57'])
  expect(await said('group')).toEqual(['57', '57', '57', '57', '57'])
})

it('gives a German opponent his article', async () => {
  const t = await texts('de')
  const against = (id: string, name: string) => t.matchAloud({ stage: 'group', us: 31, them: 30, result: 'W', opponent: { id, kind: 'nation', name } })
  expect(against('DEN', 'Dänemark')).toBe('Vorrunde gegen Dänemark, 31:30 gewonnen')
  expect(against('SUI', 'Schweiz')).toContain('gegen die Schweiz,')
  expect(against('kiel', 'THW Kiel')).toContain('gegen den THW Kiel,')
})

describe('the notes about a match', () => {
  const GER: TeamWord = { id: 'GER', kind: 'nation', name: '' }
  const say = async (lang: (typeof LANGS)[number], id: NoteId, team: TeamWord, us: number, them: number) =>
    (await texts(lang)).notes[id][0]({ a: '', b: '', at: 'GK', main: 'GK', era: 'now', count: 0, team, us, them })
  const germany = { en: 'Germany', de: 'Deutschland', fr: 'Allemagne', da: 'Tyskland', zh: '德國' }
  const all = (id: NoteId, us: number, them: number, langs: readonly (typeof LANGS)[number][] = LANGS.filter((l) => l !== 'zh')) => Promise.all(langs.map((lang) => say(lang, id, { ...GER, name: germany[lang] }, us, them)))

  it('count the goals', async () => {
    expect(await all('match-goals', 28, 29)).toEqual([
      'One goal short against Germany', 'Gegen Deutschland hat ein Tor gefehlt', "Défaite d'un but contre l'Allemagne", 'Der manglede ét mål mod Tyskland',
    ])
    expect(await all('match-goals', 28, 30)).toEqual([
      'Two goals short against Germany', 'Gegen Deutschland haben zwei Tore gefehlt', "Défaite de deux buts contre l'Allemagne", 'Der manglede to mål mod Tyskland',
    ])
  })

  it('count them in Chinese, with the team', async () => {
    for (const [them, by] of [[29, 1], [30, 2]] as const) for (const id of ['match-goals', 'match-title'] as const) {
      const [said] = await all(id, 28, them, ['zh'])
      expect(said).toContain('德國')
      expect(said, id).toMatch(id === 'match-title' ? new RegExp(`28:${them}`) : new RegExp(`${by}\\s?球`))
    }
  })

  it('write the score of a match the way the country does', async () => {
    for (const id of ['match-only', 'match-title'] as const) {
      const [en, de, fr, da] = await all(id, 28, 29)
      expect([en, fr, da].every((s) => s!.includes('28-29'))).toBe(true)
      expect(de).toContain('28:29')
    }
  })

  it('give a country its article', async () => {
    const lost = (lang: (typeof LANGS)[number], id: string, name: string) => say(lang, 'match-extra', { id, kind: 'nation', name }, 30, 31)
    expect(await lost('en', 'USA', 'United States')).toBe('Lost to the United States after extra time')
    expect(await lost('de', 'SUI', 'Schweiz')).toBe('Erst in der Verlängerung gegen die Schweiz verloren')
    expect(await lost('fr', 'DEN', 'Danemark')).toBe('Défaite en prolongation contre le Danemark')
    expect(await lost('fr', 'NOR', 'Norvège')).toBe('Défaite en prolongation contre la Norvège')
    expect(await lost('fr', 'FRO', 'Îles Féroé')).toBe('Défaite en prolongation contre les Îles Féroé')
    expect(await lost('fr', 'BRN', 'Bahreïn')).toBe('Défaite en prolongation contre Bahreïn')
  })

  it('know the French article of every opponent at the World Championship', async () => {
    const { teams } = await loadNames('fr')
    for (const { id, name } of game.wc.flatMap((g) => g.teams)) {
      const said = await say('fr', 'match-draw', { id, kind: 'nation', name: teams[id] ?? name }, 28, 28)
      if (id !== 'BRN') expect(said, id).toMatch(/contre (l[ae] (?![AEIOUYÉÎ])|les |l'[AEIOUÉÎ])/)
    }
  })
})

it('has no Memory in it, which is a brand', async () => {
  for (const lang of LANGS) {
    const t = await texts(lang)
    const all = [...walk(t).filter(([, v]) => typeof v === 'string').map(([, v]) => v), t.mode({ kind: 'nation', pool: 'now', style: 'memory' })]
    expect(all.join(' ')).not.toMatch(/\bmemory\b/i)
  }
})

it('claims no more than is true', async () => {
  // Every honour was checked a second time, but mostly on Wikipedia, which is also where most of them come from.
  for (const lang of LANGS) expect((await texts(lang)).about.sources1.match(/Wikip[eé]dia/g), lang).toHaveLength(2)
  // The wheel skips a team without a player for the open spots, so the last spins of a day can differ.
  const skips = { en: /skips/, de: /überspringt/, fr: /saute/, da: /springer/, zh: /[跳略]過/ }
  for (const lang of LANGS) expect((await texts(lang)).how.daily1).toMatch(skips[lang])
})

it('loads the texts and the names of a language side by side', async () => {
  vi.resetModules()
  const asked: string[] = []
  const load = (what: string) => () => { asked.push(what); return new Promise(() => {}) }
  vi.doMock('./load', () => ({ loadTexts: load('texts'), loadNames: load('names') }))
  void (await import('./index')).use('de')
  vi.doUnmock('./load')
  expect(asked).toEqual(['texts', 'names'])
})

it('finds the names of teams and players in the other languages', async () => {
  for (const lang of ['de', 'fr', 'da', 'zh'] as const) {
    const names = await loadNames(lang)
    for (const x of Object.values({ ...names.teams, ...names.facts, ...names.players })) expect(x).toMatch(/\S/)
  }
  // The data build calls them `names`.
  vi.resetModules()
  vi.doMock('../data/de.json', () => ({ default: { names: { Q1: 'Andrej Lawrow' } } }))
  expect(await (await import('./load')).loadNames('de')).toEqual({ teams: {}, facts: {}, players: { Q1: 'Andrej Lawrow' } })
  vi.doUnmock('../data/de.json')
})
