// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { newDraft, pick, play, pool, rate } from '../engine'
import type { Draft } from '../engine/types'
import type { Texts } from '../i18n/en'

vi.mock('../data/game.json', async () => ({ default: (await import('../engine/fixture')).fixture }))
vi.mock('./shareImage', () => ({ drawShareImage: async () => new Blob(['picture']) }))

/*
 * A stand-in for German, so that these tests don't depend on what the translators write: some sentences changed, every
 * team called "Land ...", every fact "Auf Deutsch: ..." and every player "Hans" with his name turned around.
 */
const file = vi.hoisted(() => ({ broken: false }))
const local = vi.hoisted(() => (name: string) => `Hans ${[...name.toLowerCase().replace(/[^\p{L}]/gu, '')].reverse().join('')}`)
vi.mock('../i18n/load', async () => {
  const { default: en } = await import('../i18n/en')
  const { fixture } = await import('../engine/fixture')
  const german: Texts = {
    ...en,
    locale: 'de-DE',
    title: { ...en.title, home: 'Startseite', draft: 'Draft auf Deutsch' },
    description: 'Beschreibung',
    home: { ...en.home, start: 'Draft starten', resume: 'Weiter draften' },
    draft: { ...en.draft, round: (n) => `Runde ${n} von 7` },
  }
  return {
    loadTexts: async (lang: string) => { if (file.broken) throw new Error('offline'); return lang === 'de' ? german : en },
    loadNames: async (lang: string) => (lang === 'de' ? {
      // One team is missing on purpose: it has to keep its English name.
      teams: Object.fromEntries([...fixture.teams, ...fixture.wc.flatMap((g) => g.teams)].filter((t) => t.id !== fixture.teams[0]!.id).map((t) => [t.id, `Land ${t.name}`])),
      facts: Object.fromEntries(fixture.cards.flatMap((c) => (c.fact ? [[c.fact, `Auf Deutsch: ${c.fact}`]] : []))),
      players: Object.fromEntries(fixture.cards.map((c) => [c.personId, local(c.name)])),
    } : { teams: {}, facts: {}, players: {} }),
  }
})

const { App } = await import('./App')
const { reload, startLanguage } = await import('./store')
const { data } = await import('./data')
const { current, LANG_NAME, LANGS, pretend, use } = await import('../i18n')
const { wordsOf } = await import('./words')

const KEY = 'perfect-seven'
const saved = () => JSON.parse(localStorage.getItem(KEY)!)
const device = (...languages: string[]) => vi.spyOn(navigator, 'languages', 'get').mockReturnValue(languages)
const menu = () => screen.getByRole('combobox', { name: 'Language' }) as HTMLSelectElement
const choose = (lang: string) => act(async () => { fireEvent.change(menu(), { target: { value: lang } }) })
/** Starts the app the way main.tsx does. */
const open = async (at = '#/') => { cleanup(); location.hash = at; reload(); await startLanguage(); render(<App />) }

/** A finished all-time draft of nations that has a legend in it, and at least one team with a translated name. */
function finished(): Draft {
  for (let i = 0; i < 200; i++) {
    let d = newDraft({ kind: 'nation', pool: 'alltime', style: 'open' }, `language-${i}`, data)
    while (!d.done) {
      const e = pool(d, data).find((x) => x.open.length)!
      d = pick(d, e.card.id, e.open[0]!, data)
    }
    if (Object.values(d.picks).some((id) => id!.includes(':legends:'))) return d
  }
  throw new Error('no legends in 200 drafts')
}

beforeEach(async () => {
  file.broken = false
  localStorage.clear()
  window.scrollTo = () => {}
  await use('en')
})
afterEach(() => { cleanup(); vi.restoreAllMocks() })

describe('the language', () => {
  it('is the one of the device at first, and nothing is saved for that', async () => {
    document.head.innerHTML = '<meta name="description" content="">'
    device('sv', 'de-CH', 'en')
    await open()
    expect(screen.getByRole('button', { name: 'Draft starten' })).toBeTruthy()
    expect(document.documentElement.lang).toBe('de')
    expect(document.title).toBe('Startseite')
    expect(document.querySelector('meta')!.content).toBe('Beschreibung')
    expect(menu().value).toBe('de')
    expect(localStorage.getItem(KEY) ?? '').not.toContain('"lang"')
  })

  it('is the chosen one from then on, whatever the device says', async () => {
    device('en')
    await open()
    expect(within(menu()).getAllByRole('option').map((o) => o.textContent)).toEqual(LANGS.map((l) => LANG_NAME[l]))
    await choose('de')
    expect(screen.getByRole('button', { name: 'Draft starten' })).toBeTruthy()
    expect(document.documentElement.lang).toBe('de')
    expect(saved().lang).toBe('de')
    await use('en')
    await open()
    expect(menu().value).toBe('de')
    expect(screen.getByRole('button', { name: 'Draft starten' })).toBeTruthy()
  })

  it('changes in the middle of a draft and leaves the draft alone', async () => {
    device('en')
    await open()
    fireEvent.click(screen.getByRole('button', { name: 'Start draft' }))
    act(() => { document.body.click() })
    expect(screen.getByText('Round 1 of 7')).toBeTruthy()
    const before = saved().drafts.free
    await act(() => use('de'))
    expect(screen.getByText('Runde 1 von 7')).toBeTruthy()
    expect(document.title).toBe('Draft auf Deutsch')
    fireEvent.click(screen.getByRole('button', { name: 'Back to start' }))
    await screen.findByRole('combobox', { name: 'Language' })
    await choose('en')
    fireEvent.click(screen.getByRole('button', { name: 'Continue draft' }))
    expect(saved().drafts.free).toEqual(before)
  })

  it('stays as it is and says so when the new one does not load', async () => {
    device('en')
    await open()
    file.broken = true
    await choose('de')
    expect(screen.getByRole('alert').textContent).toMatch(/didn't load/)
    // Above the choices it would push the sentence there onto the tape.
    expect(screen.getByRole('alert').closest('.choices')).toBeTruthy()
    expect(menu().value).toBe('en')
    expect(document.documentElement.lang).toBe('en')
    file.broken = false
    await choose('de')
    expect(screen.queryByRole('alert')).toBeNull()
    expect(menu().value).toBe('de')
  })

  it('is the one in the address of a language folder, which then goes out of the address again', async () => {
    device('en')
    history.replaceState(null, '', '/?lang=de#/how')
    await open('#/how')
    expect(current().lang).toBe('de')
    expect(saved().lang).toBe('de')
    expect(location.search).toBe('')
    expect(location.hash).toBe('#/how')
    // Not one of ours.
    history.replaceState(null, '', '/?lang=sv')
    await open()
    expect(current().lang).toBe('de')
  })

  it('starts in English when the saved one does not load', async () => {
    localStorage.setItem(KEY, JSON.stringify({ v: 1, lang: 'de' }))
    file.broken = true
    await open()
    expect(screen.getByRole('button', { name: 'Start draft' })).toBeTruthy()
  })

  it('is the last one asked for when two are loading at once', async () => {
    await Promise.all([use('de'), use('fr')])
    expect(current().lang).toBe('fr')
  })

  it('is Chinese on a device from Hong Kong, also with a save from before, and the page says so for the font', async () => {
    device('zh-HK', 'en')
    const settings = { kind: 'club', pool: 'now', style: 'budget' }
    localStorage.setItem(KEY, JSON.stringify({ v: 1, settings }))
    await open()
    expect(menu().value).toBe('zh')
    expect(document.documentElement.lang).toBe('zh-Hant-HK')
    expect(screen.getByRole<HTMLInputElement>('radio', { name: /Clubs/ }).checked).toBe(true)
  })

  it('is Simplified Chinese on a device from China, and stays that on the next visit', async () => {
    device('zh-CN', 'en')
    await open()
    expect(menu().value).toBe('cn')
    expect(document.documentElement.lang).toBe('zh-Hans-CN')
    await use('en')
    await open()
    expect(menu().value).toBe('cn')
  })

  it('stays Traditional for whoever got that before there was a Simplified one', async () => {
    device('zh-CN', 'en')
    localStorage.setItem(KEY, JSON.stringify({ v: 1, settings: { kind: 'club', pool: 'now', style: 'budget' } }))
    await open()
    expect(menu().value).toBe('zh')
    expect(saved()).toMatchObject({ lang: 'zh', settings: { kind: 'club' } })
    await open()
    expect(menu().value).toBe('zh')
    await choose('cn')
    await open()
    expect(menu().value).toBe('cn')
  })

  it.each([['zh', 'zh-CN'], ['cn', 'zh-HK'], ['en', 'ja'], ['fr', 'ko-KR']])('stays %s once it was chosen, also on a device that says %s', async (lang, says) => {
    device(says)
    localStorage.setItem(KEY, JSON.stringify({ v: 1, lang }))
    await open()
    expect(menu().value).toBe(lang)
  })

  it('is Simplified Chinese on the next visit when it did not load at first, also with a draft begun in English', async () => {
    device('zh-CN')
    file.broken = true
    await open()
    expect(menu().value).toBe('en')
    fireEvent.click(screen.getByRole('button', { name: 'Start draft' }))
    expect(saved().drafts.free).toBeTruthy()
    file.broken = false
    await open()
    expect(menu().value).toBe('cn')
  })

  it('ignores a saved language the game does not speak', async () => {
    device('da')
    localStorage.setItem(KEY, JSON.stringify({ v: 1, lang: 'xx' }))
    await open()
    expect(current().lang).toBe('da')
  })
})

describe('names and facts', () => {
  const draft = finished()
  const run = play(draft, data)
  const rating = rate(draft.picks, data)
  const cards = Object.values(draft.picks).map((id) => data.cards.find((c) => c.id === id)!)
  const teams = new Map([...data.wc.flatMap((g) => g.teams), ...data.teams].map((t) => [t.id, t.name]))
  const land = (id: string) => (id === data.teams[0]!.id ? '' : 'Land ') + teams.get(id)

  it('are translated on the result: players, legends, matches and tables', async () => {
    localStorage.setItem(KEY, JSON.stringify({ v: 1, lang: 'de', finished: { free: { draft, run, rating, best: false } } }))
    await open('#/result')
    const seven = document.querySelector('.seven')!.textContent!
    for (const c of cards) expect(seven).toContain(land(c.teamId))
    const legends = cards.filter((c) => c.decade)
    expect(legends.length).toBeGreaterThan(0)
    for (const c of legends) expect(seven).toContain(`${c.decade} Auf Deutsch: ${c.fact}`)
    const matches = [...document.querySelectorAll('.match')].map((m) => m.textContent!)
    run.matches.forEach((m, i) => expect(matches[i]).toContain(land(m.opponent.id)))
    const tables = [...document.querySelectorAll('tbody tr')].map((r) => r.querySelector('th')!.textContent)
    expect(tables).toEqual(run.tables.flatMap((t) => t.rows.map((r) => (r.you ? 'Your seven' : land(r.id)))))
  })

  it('are translated in the draft: the strip, the list and what a screen reader hears', async () => {
    const start = newDraft({ kind: 'nation', pool: 'alltime', style: 'open' }, 'names', data)
    const c = data.cards.find((x) => x.era === 'legends' && x.teamId !== data.teams[0]!.id)!
    localStorage.setItem(KEY, JSON.stringify({ v: 1, lang: 'de', drafts: { free: { ...start, spin: { teamId: c.teamId, era: 'legends' } } } }))
    await open('#/draft')
    act(() => { document.body.click() })
    expect(document.querySelector('.spin-team')!.textContent).toBe(land(c.teamId))
    const row = screen.getByRole('button', { name: new RegExp(`^${local(c.name)},`) })
    expect(row.textContent).toContain(`Auf Deutsch: ${c.fact}`)
    expect(row.getAttribute('aria-label')).toContain(`Auf Deutsch: ${c.fact}`)
    expect(document.querySelector('.legends-say')!.textContent).toContain(land(c.teamId))
  })

  it('that have no translation yet are marked as English, so that a screen reader reads them with the right voice', async () => {
    const start = newDraft({ kind: 'nation', pool: 'alltime', style: 'open' }, 'names', data)
    const star = data.cards.find((x) => x.fact && x.era !== 'legends' && x.era !== 'now' && data.teams.some((t) => t.id === x.teamId && t.kind === 'nation'))!
    const legend = data.cards.find((x) => x.era === 'legends' && data.teams.some((t) => t.id === x.teamId && t.kind === 'nation'))!
    for (const [c, at] of [[star, '.confirm .fact'], [legend, '.row-legend [lang], .row-legend > span']] as const) {
      localStorage.setItem(KEY, JSON.stringify({ v: 1, lang: 'de', drafts: { free: { ...start, spin: { teamId: c.teamId, era: c.era } } } }))
      await open('#/draft')
      act(() => { document.body.click() })
      fireEvent.click(screen.getByRole('button', { name: new RegExp(`^${local(c.name)},`) }))
      expect(document.querySelector(at)!.textContent).toContain('Auf Deutsch: ')
      expect(document.querySelector('.draft [lang]')).toBeNull()
      act(() => pretend((t) => t, { facts: {} }))
      const marked = [...document.querySelectorAll('.draft [lang]')]
      expect(marked.length).toBeGreaterThan(0)
      expect(marked.every((x) => x.getAttribute('lang') === 'en' && x.textContent === c.fact)).toBe(true)
    }
    await use('en')
    expect(document.querySelector('.draft [lang]')).toBeNull()
  })

  it('are translated in the notes, and the shared text comes in the same language', async () => {
    await use('de')
    const w = wordsOf(current())
    const team = data.teams[1]!
    const said = w.note({ id: 'together', good: true, who: ['LB', 'RB'], wording: 0, where: { teamId: team.id, era: '2010s' } }, draft.picks)
    expect(said).toContain(`Land ${team.name}`)
    const lines = w.shareText(draft, rating, run, 'https://seven.example').split('\n')
    expect(lines.length).toBeLessThanOrEqual(5)
    expect(lines.at(-1)).toBe('https://seven.example')
    // Without an address the last line is left out, not empty.
    expect(w.shareText(draft, rating, run, '')).not.toMatch(/\n$/)
  })
})

describe('players who are spelled differently in another language', () => {
  const english = data.cards.map((c) => c.name)
  /** Everything a player can read or hear, menus included. */
  const page = () => `${document.body.textContent} ${[...document.querySelectorAll('[aria-label]')].map((x) => x.getAttribute('aria-label')).join(' ')}`
  const nobodyInEnglish = () => { for (const name of english) expect(page()).not.toContain(name) }
  const labels = () => within(screen.getByRole('list', { name: /^Players/ })).getAllByRole('button').map((b) => b.getAttribute('aria-label')!.split(',')[0]!)
  const begin = async (style: 'open' | 'memory') => {
    const draft = newDraft({ kind: 'nation', pool: 'now', style }, 'spelling', data)
    localStorage.setItem(KEY, JSON.stringify({ v: 1, lang: 'de', drafts: { free: draft } }))
    await open('#/draft')
    act(() => { document.body.click() })
  }

  it('have that spelling everywhere in the draft: list, buttons, court and what is read out', async () => {
    await begin('open')
    const [name] = labels()
    expect(name).toMatch(/^Hans /)
    fireEvent.click(within(screen.getByRole('list', { name: /^Players/ })).getAllByRole('button')[0]!)
    expect(screen.getByRole('region', { name })).toBeTruthy()
    expect(screen.getByRole('status').textContent).toContain(`${name} can play`)
    nobodyInEnglish()
    fireEvent.click(screen.getAllByRole('button', { name: /^Place at|^Place in/ })[0]!)
    act(() => { document.body.click() })
    expect(screen.getByRole('status').textContent).toContain(`${name} placed`)
    // The disc has the surname under it, the button says the whole name.
    expect(name).toContain(screen.getByRole('button', { name: new RegExp(`: ${name}, \\d+`) }).querySelector('.fit-in')!.textContent!)
    nobodyInEnglish()
  })

  it('are sorted by that spelling from the menu, but the order in Real Baller stays what it was', async () => {
    await begin('open')
    fireEvent.change(screen.getByRole('combobox', { name: 'Sort by' }), { target: { value: 'name' } })
    const free = labels()
    expect(free.length).toBeGreaterThan(4)
    expect(free).toEqual([...free].sort((a, b) => a.localeCompare(b, 'de')))
    await begin('memory')
    const order = pool(saved().drafts.free, data).filter((e) => e.open.length).map((e) => local(e.card.name))
    expect(labels()).toEqual(order)
    expect(order).not.toEqual([...order].sort((a, b) => a.localeCompare(b, 'de')))
  })

  it('have it on the result, in the notes and in what is shared', async () => {
    const draft = finished()
    const run = play(draft, data)
    const rating = rate(draft.picks, data)
    localStorage.setItem(KEY, JSON.stringify({ v: 1, lang: 'de', finished: { free: { draft, run, rating, best: false } } }))
    await open('#/result')
    const cards = Object.values(draft.picks).map((id) => data.cards.find((c) => c.id === id)!)
    for (const place of ['.spots', '.seven']) for (const c of cards) expect(document.querySelector(place)!.textContent).toContain(local(c.name))
    nobodyInEnglish()
    const w = wordsOf(current())
    const keeper = cards.find((c) => c.id === draft.picks.GK)!
    const said = w.note({ id: 'gk-wins', good: true, who: ['GK'], wording: 0 }, draft.picks)
    expect(said.toLowerCase()).toContain(local(keeper.name).split(' ')[1])
    const shared = w.shareText(draft, rating, run, '')
    expect(cards.some((c) => shared.includes(local(c.name).split(' ')[1]!))).toBe(true)
  })

  it('leaves the game itself alone', async () => {
    const draft = finished()
    const before = [play(draft, data), rate(draft.picks, data)]
    await use('de')
    const w = wordsOf(current())
    expect([play(draft, w.data), rate(draft.picks, w.data)]).toEqual(before)
    await use('en')
    expect(wordsOf(current()).data).toEqual(data)
  })
})
