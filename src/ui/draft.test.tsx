// @vitest-environment jsdom
import { act, cleanup, createEvent, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { readFileSync } from 'node:fs'
import { StrictMode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Card, GameData, Pos, Run, Team } from '../engine/types'

// A tiny game: two nations and two clubs with one squad each, so the tests don't depend on the real player lists.
vi.mock('../data/game.json', () => {
  const teams: Team[] = [
    { id: 'AAA', kind: 'nation', name: 'Aland', short: 'AAA', colors: ['#C8102E', '#FFFFFF'] },
    { id: 'BBB', kind: 'nation', name: 'Bergen', short: 'BBB', colors: ['#FFFFFF', '#111111'] },
    { id: 'ccc', kind: 'club', name: 'Cadiz', short: 'CCC', colors: ['#FFD100', '#111111'] },
    { id: 'ddd', kind: 'club', name: 'Dover', short: 'DDD', colors: ['#003DA5', '#FFFFFF'] },
  ]
  const squad: [string, Pos[], number][] = [
    ['Keeper', ['GK'], 90], ['Second Keeper', ['GK'], 80], ['Leftwing', ['LW'], 88], ['Leftback', ['LB', 'CB'], 95],
    ['Centre', ['CB', 'LB'], 87], ['Rightback', ['RB'], 86], ['Rightwing', ['RW'], 85], ['Pivot', ['PV'], 84],
  ]
  const cards: Card[] = teams.flatMap((t) => squad.map(([name, pos, ovr], i): Card => {
    const gk = pos[0] === 'GK'
    return {
      id: `${t.id}:2010s:${t.id}${i}`, personId: `${t.id}${i}`, name: `${t.name} ${name}`, teamId: t.id, era: '2010s', pos, hand: i === 3 || i === 6 ? 'R' : null, ovr,
      att: gk ? 0 : ovr, ply: gk ? 0 : 71, def: gk ? 0 : 72, spd: gk ? 0 : 73, sav: gk ? ovr : 0, out: gk ? 74 : 0, price: ovr - 78,
      ...(i === 3 && { fact: 'Olympic champion 2012' }),
    }
  }))
  const wc = [...'ABCDEFGH'].map((id) => ({
    id, teams: [90, 82, 76, 65].map((strength, i) => ({ id: `${id}${i}`, name: `Team ${id}${i}`, short: `${id}${i}`, strength })),
  }))
  const league = Array.from({ length: 17 }, (_, i) => ({ id: `L${i}`, name: `Club ${i}`, short: `L${i}`, strength: 70 + i }))
  // Was in the squad once. Nobody can draw him any more, but somebody may still have him.
  const retired: Card[] = [{ ...cards[0]!, id: 'AAA:2010s:old', personId: 'old', name: 'Aland Veteran' }]
  return { default: { teams, cards, wc, league, retired } as unknown as GameData }
})

// jsdom has no share sheet and can't draw the picture. Each test says what the phone answers.
const phone = vi.hoisted(() => ({ share: vi.fn(), isNative: false }))
vi.mock('../native', async (original) => ({
  ...(await original<typeof import('../native')>()),
  share: phone.share,
  get isNative() { return phone.isNative },
}))
vi.mock('./shareImage', () => ({ drawShareImage: async () => new Blob(['picture']) }))
/** Loads the page again after an update. When it does that is in renew.test.ts. */
const renew = vi.hoisted(() => vi.fn())
vi.mock('./renew', () => ({ renew }))

const { App } = await import('./App')
const { MatchList } = await import('./MatchList')
const { reload } = await import('./store')
const { use } = await import('../i18n')
const { data } = await import('./data')
const { pool, rate, reserve } = await import('../engine')
const { COINS } = await import('../engine/tuning')
const { REVEAL } = await import('./tempo')

const list = () => within(screen.getByRole('list', { name: /^Players/ }))
const rows = () => list().getAllByRole('button')
const court = (name: RegExp) => screen.getByRole('button', { name })
const saved = () => JSON.parse(localStorage.getItem('perfect-seven')!)

/** The first tap after a spin only skips the animation. */
const skipSpin = () => { act(() => { document.body.click() }) }
const begin = () => { render(<App />); fireEvent.click(screen.getByRole('button', { name: 'Start draft' })); skipSpin() }
/** The version without a single number. */
const baller = () => {
  render(<App />)
  fireEvent.click(screen.getByRole('radio', { name: 'Real Baller' }))
  fireEvent.click(screen.getByRole('button', { name: 'Start draft' }))
  skipSpin()
}
/** What the back button does, or a typed address: the app stays open. */
const walk = (to: string) => act(() => { location.hash = to; window.dispatchEvent(new HashChangeEvent('hashchange')) })
/** Close the app and open it again at an address. */
const reopen = (at = '#/') => { cleanup(); location.hash = at; reload(); render(<App />) }
/** Takes the first player on the list who can still be placed. */
const pickFirst = () => {
  fireEvent.click(rows()[0]!)
  fireEvent.click(screen.getAllByRole('button', { name: /^Place at|^Place in/ })[0]!)
}

/** jsdom can't measure the names on the tape. With made-up lengths the spin really runs. */
const withTape = (test: () => void) => {
  const svg = SVGElement.prototype as unknown as Record<string, () => number>
  svg.getTotalLength = () => 40
  svg.getComputedTextLength = () => 10
  try { test() } finally {
    delete svg.getTotalLength
    delete svg.getComputedTextLength
  }
}

const finishDraft = () => { while (location.hash.startsWith('#/draft')) { pickFirst(); if (location.hash.startsWith('#/draft')) skipSpin() } }
/** From the line-up to the matches. */
const kickOff = () => fireEvent.click(screen.getByRole('button', { name: /^Play the/ }))
const toResult = () => { kickOff(); fireEvent.click(screen.getByRole('button', { name: /^Skip|^See your (result|score)/ })) }
/** How many of the seven discs on the result show their rating. */
const turned = () => [...document.querySelectorAll('.result .disc')].filter((x) => /^\d/.test(x.textContent!)).length
/** One tap of a finger at a place on the glass. The keyboard and screen readers click without one. */
const tap = (el: Element, x = 195, y = 760) => fireEvent.click(el, { detail: 1, clientX: x, clientY: y })
const startDaily = () => { fireEvent.click(screen.getByRole('button', { name: "Play today's draw" })); skipSpin() }
/** What another tab does: it saves, and the browser tells this one. */
const otherTab = (save: unknown) => act(() => {
  localStorage.setItem('perfect-seven', JSON.stringify(save))
  window.dispatchEvent(new StorageEvent('storage', { key: 'perfect-seven' }))
})

beforeEach(() => {
  phone.share.mockReset().mockResolvedValue('unsupported')
  phone.isNative = false
  renew.mockReset()
  localStorage.clear()
  location.hash = '#/'
  reload()
  window.scrollTo = () => {}
})
afterEach(() => { cleanup(); vi.useRealTimers() })

describe('home', () => {
  it('fetches the letters of rare names ahead of time, for somebody who loses the connection later', async () => {
    const asked: string[] = []
    const fonts = { ready: Promise.resolve(), status: 'loaded', addEventListener() {}, removeEventListener() {}, load: async (font: string, text: string) => { asked.push(`${font} ${text}`); return [] } }
    Object.defineProperty(document, 'fonts', { configurable: true, value: fonts })
    try {
      render(<App />)
      await waitFor(() => expect(asked).toHaveLength(2))
      // One file each. fonts.css says which letters are in it.
      const rare = [...readFileSync('src/ui/fonts.css', 'utf8').matchAll(/font-family: '([^']+)';[^}]*latin-ext[^}]*unicode-range: ([^;]+);/g)]
      for (const [, family, range] of rare) {
        const text = asked.find((x) => x.includes(family!))!.at(-1)!.codePointAt(0)!
        expect(range!.split(', ').some((r) => { const [a, b = a] = r.slice(2).split('-').map((x) => parseInt(x, 16)); return a! <= text && text <= b! }), family).toBe(true)
      }
      expect(rare).toHaveLength(2)
    } finally { delete (document as { fonts?: unknown }).fonts }
  })

  it('asks for 34-0 when clubs are chosen', () => {
    render(<App />)
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Can you go 9-0?')
    fireEvent.click(screen.getByRole('radio', { name: 'Clubs' }))
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Can you go 34-0?')
    expect(saved().settings.kind).toBe('club')
  })
})

describe('privacy and support', () => {
  it('open inside the game, lead to each other, and close to where they were opened', async () => {
    reopen('#/about')
    const about = screen.getByRole('dialog', { name: 'About' })
    fireEvent.click(screen.getByRole('link', { name: 'Privacy policy' }))
    const sheet = await screen.findByRole('dialog', { name: 'Privacy policy' })
    expect(await within(sheet).findByRole('heading', { name: 'What stays on your device' })).toBeTruthy()
    // The way back to the game is the cross. The page's own link would load the app a second time.
    expect(within(sheet).queryByText('Back to the game')).toBeNull()
    expect(within(sheet).getByRole('link', { name: 'support page' }).getAttribute('href')).toBe('#/support')
    fireEvent.click(within(sheet).getByRole('button', { name: 'Close' }))
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Privacy policy' })).toBeNull())
    expect(location.hash).toBe('#/about')
    // Still the same sheet, so it is still scrolled to where the link stands.
    expect(about.isConnected).toBe(true)
  })

  it('say so when they do not load, and lead to the plain page', async () => {
    const path = '../../public/privacy.html?raw'
    vi.doMock(path, () => { throw new Error('offline') })
    reopen('#/privacy')
    const sheet = screen.getByRole('dialog', { name: 'Privacy policy' })
    expect((await within(sheet).findByRole('alert')).textContent).toMatch(/^The text didn't load\./)
    expect(within(sheet).getByRole('link', { name: 'Privacy policy' }).getAttribute('href')).toBe('./privacy.html')
    expect(renew).toHaveBeenCalledTimes(1)
    vi.doUnmock(path)
    reopen('#/privacy')
    expect(await screen.findByRole('heading', { name: 'What stays on your device' })).toBeTruthy()
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('says so when the licences do not load, and has them the next time', async () => {
    const path = '../../public/licences.txt?raw'
    vi.doMock(path, () => { throw new Error('offline') })
    reopen('#/about')
    const box = document.querySelector<HTMLElement>('.licences')!
    fireEvent(box, new Event('toggle'))
    await waitFor(() => expect(box.textContent).toContain("The licences didn't load."))
    expect(renew).toHaveBeenCalledTimes(1)
    vi.doMock(path, () => ({ default: 'SIL Open Font License' }))
    fireEvent(box, new Event('toggle'))
    await waitFor(() => expect(box.textContent).toContain('SIL Open Font License'))
    vi.doUnmock(path)
  })

  it('copies the support address, and selects it where copying is blocked', async () => {
    const writeText = vi.fn(async (_: string) => {})
    vi.stubGlobal('navigator', Object.assign(Object.create(navigator), { clipboard: { writeText } }))
    reopen('#/support')
    const sheet = screen.getByRole('dialog', { name: 'Support and contact' })
    const copy = await within(sheet).findByRole('button', { name: 'Copy address' })
    const address = sheet.querySelector('.mail')!.textContent!
    fireEvent.click(copy)
    expect(await within(sheet).findByText('Address copied')).toBeTruthy()
    expect(writeText).toHaveBeenCalledWith(address)
    expect(getSelection()!.toString()).toBe('')
    writeText.mockRejectedValueOnce(new Error('blocked'))
    fireEvent.click(copy)
    expect(await within(sheet).findByText(/Copying is blocked/)).toBeTruthy()
    expect(getSelection()!.toString()).toBe(address)
    vi.unstubAllGlobals()
  })
})

describe('draft', () => {
  it('hides the list during the spin and shows it after a tap', () => {
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Start draft' }))
    expect(screen.getByText('Round 1 of 7')).toBeTruthy()
    // jsdom can't measure the 9 m line, so the tape lands straight away there. Skipping must do no harm.
    skipSpin()
    expect(rows().length).toBe(8)
  })

  it('lights the open spots of a selected player and places him from the button', () => {
    begin()
    fireEvent.click(rows()[0]!)
    expect(screen.getByText('Olympic champion 2012')).toBeTruthy()
    expect(document.querySelectorAll('.is-lit').length).toBe(2)
    expect(saved().drafts.free.round).toBe(1)
    fireEvent.click(screen.getByRole('button', { name: /^Place at centre back/ }))
    skipSpin()
    expect(screen.getByText('Round 2 of 7')).toBeTruthy()
    expect(saved().drafts.free.picks.CB).toMatch(/3$/)
  })

  it('names the only position when there is just one', () => {
    begin()
    fireEvent.click(list().getByRole('button', { name: /Pivot, pivot/ }))
    expect(screen.getAllByRole('button', { name: /^Place at/ }).map((b) => b.textContent)).toEqual(['Place at pivot'])
  })

  it('places him with a tap on a lit spot too, and moves him later', () => {
    begin()
    fireEvent.click(rows()[0]!)
    fireEvent.click(court(/^Place .* at left back$/))
    skipSpin()
    fireEvent.click(court(/^Left back: .*Select to move him$/))
    // The lit spot and the button below say the same thing. Both work, this takes the button.
    fireEvent.click(screen.getByText('Move to centre back'))
    expect(Object.keys(saved().drafts.free.picks)).toEqual(['CB'])
  })

  it('filters by position from the court', () => {
    begin()
    fireEvent.click(court(/^Goalkeeper: open/))
    expect(rows().length).toBe(2)
    fireEvent.click(court(/^Goalkeeper: open/))
    expect(rows().length).toBe(8)
  })

  it('shows a name and positions in Real Baller, and nothing else', () => {
    baller()
    expect(document.querySelectorAll('.row-stats, .row-ovr, .row-end').length).toBe(0)
    fireEvent.click(list().getByRole('button', { name: /Leftback/ }))
    expect(document.querySelector('.confirm')!.textContent).toMatch(/^\w+ LeftbackPlace at left backPlace at centre back$/)
    // The same player in Easy, to be sure that there was something to hide.
    reopen()
    fireEvent.click(screen.getByRole('radio', { name: 'Easy' }))
    fireEvent.click(screen.getByRole('button', { name: 'Start draft' }))
    skipSpin()
    fireEvent.click(list().getByRole('button', { name: /Leftback/ }))
    expect(document.querySelector('.confirm')!.textContent).toMatch(/^\w+ LeftbackRight-handedOlympic champion 2012Place at left backPlace at centre back 2 points less$/)
  })

  it('leaves no trace of a rating anywhere in the page in Real Baller', () => {
    baller()
    const numbers = new Set(data.cards.flatMap((c) => [c.ovr, c.att, c.ply, c.def, c.spd, c.sav, c.out]).filter(Boolean))
    // Text, labels and every other attribute.
    const leaks = () => [
      ...(document.body.innerHTML.match(/(?<![\d.])\d\d(?![\d.])/g) ?? []).filter((n) => numbers.has(Number(n))),
      ...(document.body.innerHTML.match(/handed|points less|overall|coins?\b|Olympic/g) ?? []),
    ]
    for (let i = 0; i < 6; i++) {
      expect(leaks()).toEqual([])
      fireEvent.click(rows()[0]!)
      expect(leaks()).toEqual([])
      fireEvent.click(screen.getAllByRole('button', { name: /^Place at|^Place in/ })[0]!)
      skipSpin()
    }
  })

  it('has its own order in Real Baller, and keeps it whatever you do on the screen', () => {
    baller()
    // Only players: when the filter leaves nobody, there is a button to show all.
    const names = () => [...document.querySelectorAll('.players button.row')].map((r) => r.getAttribute('aria-label')!.split(',')[0])
    const drawn = () => pool(saved().drafts.free, data).map((e) => e.card.name)
    const seen: string[] = []
    for (let i = 0; i < 6; i++) {
      const order = names()
      expect(order).toEqual(drawn().filter((n) => order.includes(n)))
      // Without the team, because both teams have the same players here.
      seen.push(drawn().map((n) => n.split(' ').slice(1).join(' ')).join())
      // Looking at a player and closing him, and filtering by a position and back.
      fireEvent.click(rows().at(-1)!)
      fireEvent.keyDown(window, { key: 'Escape' })
      expect(names()).toEqual(order)
      fireEvent.change(screen.getByRole('combobox', { name: 'Show' }), { target: { value: 'PV' } })
      expect(names()).toEqual(order.filter((n) => /Pivot/.test(n!)))
      fireEvent.change(screen.getByRole('combobox', { name: 'Show' }), { target: { value: 'all' } })
      expect(names()).toEqual(order)
      reopen('#/draft')
      expect(names()).toEqual(order)
      // Nobody can ask for a better one.
      expect(screen.queryByRole('combobox', { name: 'Sort by' })).toBeNull()
      pickFirst()
      skipSpin()
    }
    // Eight players can stand in 40320 orders, so two rounds may be the same once in a blue moon.
    expect(new Set(seen).size).toBeGreaterThan(4)
  })

  it('keeps the position on the disc of a player in Real Baller, because a team mark can look the same', () => {
    baller()
    const discs = () => [...document.querySelectorAll('.disc')].map((x) => x.textContent)
    const empty = discs()
    expect(empty).toEqual(['GK', 'LW', 'LB', 'CB', 'RB', 'RW', 'PV'])
    pickFirst()
    skipSpin()
    expect(document.querySelectorAll('.is-filled').length).toBe(1)
    expect(discs()).toEqual(empty)
  })

  it('shows coins and prices in budget mode', () => {
    render(<App />)
    fireEvent.click(screen.getByRole('radio', { name: 'Budget' }))
    fireEvent.click(screen.getByRole('button', { name: 'Start draft' }))
    skipSpin()
    expect(screen.getByText(`${COINS} coins`)).toBeTruthy()
    fireEvent.click(rows()[0]!)
    fireEvent.click(screen.getByRole('button', { name: 'Place at left back' }))
    expect(screen.getByText(`${COINS - 17} coins`)).toBeTruthy()
  })

  it('survives a reload in the middle', async () => {
    begin()
    pickFirst()
    cleanup()
    location.hash = '#/'
    reload()
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Continue draft' }))
    expect(await screen.findByText('Round 2 of 7')).toBeTruthy()
  })

  it('plays the matches after the seventh pick and files the result', () => {
    begin()
    for (let i = 0; i < 7; i++) { pickFirst(); if (i < 6) skipSpin() }
    expect(location.hash).toBe('#/run')
    kickOff()
    fireEvent.click(screen.getByRole('button', { name: /^Skip|^See your result/ }))
    expect(location.hash).toBe('#/result')
    expect(screen.getByRole('button', { name: 'Share' })).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Your seven' })).toBeTruthy()
    expect(saved().drafts.free).toBeUndefined()
    expect(Object.keys(saved().best).length).toBe(1)
  })
})

describe('saved data', () => {
  it('drops a draft with players who are no longer in the game', () => {
    begin()
    pickFirst()
    const s = saved()
    s.drafts.free.picks = { GK: 'AAA:2010s:gone' }
    localStorage.setItem('perfect-seven', JSON.stringify(s))
    cleanup()
    location.hash = '#/draft'
    reload()
    render(<App />)
    expect(screen.getByRole('button', { name: 'Start draft' })).toBeTruthy()
  })

  it('keeps a draft and a result with a player who has left his squad, but never draws him again', () => {
    begin()
    expect(rows().some((r) => /Veteran/.test(r.textContent!))).toBe(false)
    fireEvent.click(rows().find((r) => /Aland Keeper|Bergen Keeper/.test(r.textContent!))!)
    fireEvent.click(screen.getByRole('button', { name: 'Place in goal' }))
    const s = saved()
    s.drafts.free.picks.GK = 'AAA:2010s:old'
    s.drafts.free.order = ['AAA:2010s:old']
    localStorage.setItem('perfect-seven', JSON.stringify(s))
    reopen('#/draft')
    expect(court(/Veteran/)).toBeTruthy()
    finishDraft()
    toResult()
    expect(document.querySelector('.result')!.textContent).toContain('Veteran')
    reopen('#/result')
    expect(document.querySelector('.result')!.textContent).toContain('Veteran')
  })

  it('starts clean when the save is unreadable', () => {
    localStorage.setItem('perfect-seven', '{nonsense')
    reload()
    render(<App />)
    expect(screen.getByRole('button', { name: 'Start draft' })).toBeTruthy()
  })

  it('drops a draft that new player data left with nobody to pick', () => {
    begin()
    pickFirst()
    const s = saved()
    // The team is still in the game, but this decade was taken out.
    s.drafts.free.spin = { teamId: 'AAA', era: '1970s' }
    localStorage.setItem('perfect-seven', JSON.stringify(s))
    reopen('#/draft')
    expect(screen.getByRole('button', { name: 'Start draft' })).toBeTruthy()
  })

  it('takes over what another tab saved instead of overwriting it', () => {
    begin()
    pickFirst()
    const elsewhere = saved()
    cleanup()
    localStorage.clear()
    reopen()
    otherTab(elsewhere)
    expect(screen.getByRole('button', { name: 'Continue draft' })).toBeTruthy()
    fireEvent.click(screen.getByRole('radio', { name: 'Clubs' }))
    expect(saved().drafts.free.round).toBe(2)
  })

  it('keeps a finished result as it was when ratings and opponents change later', () => {
    begin()
    finishDraft()
    toResult()
    const before = document.querySelector('.result')!.textContent
    const strengths = data.wc.map((g) => g.teams.map((t) => t.strength))
    const ratings = data.cards.map((c) => c.ovr)
    try {
      data.wc.forEach((g) => g.teams.forEach((t) => { t.strength = t.strength > 80 ? 10 : 200 }))
      data.cards.forEach((c) => { c.ovr -= 20 })
      reopen('#/result')
      const seen = (text: string | null) => text!.replace(/Your seven(?=Goalkeeper).*?(?=Matches)/, '')
      expect(seen(document.querySelector('.result')!.textContent)).toBe(seen(before))
    } finally {
      data.wc.forEach((g, i) => g.teams.forEach((t, j) => { t.strength = strengths[i]![j]! }))
      data.cards.forEach((c, i) => { c.ovr = ratings[i]! })
    }
  })
})

describe('a damaged save', () => {
  /** What is left of a save after somebody, or an old version, broke one thing in it. */
  const after = (part: 'drafts' | 'finished', breaks: (x: Record<string, any>) => void) => {
    begin()
    if (part === 'finished') { finishDraft(); reopen(); fireEvent.click(screen.getByRole('button', { name: 'Start draft' })); skipSpin() }
    pickFirst()
    const s = saved()
    breaks(s[part].free)
    localStorage.setItem('perfect-seven', JSON.stringify(s))
    reopen(part === 'drafts' ? '#/draft' : '#/result')
  }

  it.each([
    ['a spin in the history', (d: any) => { d.history[0] = null }],
    ['a decade in the history', (d: any) => { d.history[0].era = '1890s' }],
    ['the order of the picks', (d: any) => { d.order = [7] }],
    ['the coins', (d: any) => { d.coins = 'many' }],
    ['the rerolls', (d: any) => { d.rerolls = {} }],
    ['the choices', (d: any) => { d.mode.style = 'upside-down' }],
    ['the day of its draw', (d: any) => { d.mode.daily = 'yesterday' }],
  ])('drops only the draft without %s', (_, breaks) => {
    after('drafts', breaks)
    expect(screen.getByRole('button', { name: 'Start draft' })).toBeTruthy()
  })

  it.each([
    ['a match', (f: any) => { f.run.matches[0] = null }],
    ['an opponent', (f: any) => { delete f.run.matches[0].opponent }],
    ['the score of a match', (f: any) => { f.run.matches[0].us = '31' }],
    ['the score after 60 minutes', (f: any) => { f.run.matches[0].level = 24 }],
    ['a row of a table', (f: any) => { f.run.tables[0].rows[0] = null }],
    ['a line of the team', (f: any) => { delete f.rating.lines.pace }],
    ['the rating of a player', (f: any) => { delete f.rating.players.GK }],
    ['the place in the league', (f: any) => { f.run.finish = 'league'; delete f.run.place }],
  ])('drops only the result without %s', (_, breaks) => {
    after('finished', breaks)
    expect(saved().drafts.free.round).toBe(2)
    expect(document.querySelector('.home')).toBeTruthy()
  })
})

describe('the daily draw', () => {
  it('can be played once, even when the finished draft can no longer be shown', () => {
    render(<App />)
    startDaily()
    finishDraft()
    toResult()
    reopen()
    expect(screen.getByText(/^Done: /)).toBeTruthy()
    expect(screen.queryByRole('button', { name: "Play today's draw" })).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'See result' }))
    expect(location.hash).toBe('#/result/daily')

    const s = saved()
    delete s.finished.daily
    localStorage.setItem('perfect-seven', JSON.stringify(s))
    reopen()
    expect(screen.getByText(/^Done: /)).toBeTruthy()
    expect(screen.queryByRole('button', { name: "Play today's draw" })).toBeNull()
  })

  it('is over in this tab too once another tab has finished it', () => {
    render(<App />)
    startDaily()
    const halfway = saved()
    finishDraft()
    toResult()
    const done = saved()
    localStorage.setItem('perfect-seven', JSON.stringify(halfway))
    reopen('#/draft/daily')
    expect(screen.getByText('Round 1 of 7')).toBeTruthy()
    otherTab(done)
    expect(screen.queryByText('Round 1 of 7')).toBeNull()
    expect(screen.getByText(/^Done: /)).toBeTruthy()
  })

  it('offers the new draw when the app comes back the next morning', () => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date(2027, 0, 13, 22) })
    render(<App />)
    startDaily()
    finishDraft()
    reopen()
    expect(screen.getByText('Wednesday 13 January')).toBeTruthy()
    vi.setSystemTime(new Date(2027, 0, 14, 8))
    act(() => { document.dispatchEvent(new Event('visibilitychange')) })
    expect(screen.getByText('Thursday 14 January')).toBeTruthy()
    startDaily()
    expect(saved().drafts.daily.mode.daily).toBe('2027-01-14')
  })

  it('never throws away another draft you are in the middle of', () => {
    begin()
    pickFirst()
    const { seed } = saved().drafts.free
    reopen()
    startDaily()
    finishDraft()
    toResult()
    fireEvent.click(screen.getByRole('button', { name: 'Continue draft' }))
    expect(location.hash).toBe('#/draft')
    expect(saved().drafts.free).toMatchObject({ seed, round: 2 })
  })
})

describe('the matches', () => {
  /** Timers of the app. jsdom sends its own events with timers of 0 ms, so those go first. */
  const leftRunning = () => { act(() => { vi.advanceTimersByTime(0) }); return vi.getTimerCount() }
  const toMatches = () => {
    render(<StrictMode><App /></StrictMode>)
    fireEvent.click(screen.getByRole('button', { name: 'Start draft' }))
    skipSpin()
    finishDraft()
  }

  /** Lets the matches run until something is true. No single one takes ten seconds. */
  const until = (done: () => boolean) => {
    for (let ms = 0; ms < 10_000 && !done(); ms += 10) act(() => { vi.advanceTimersByTime(10) })
    expect(done()).toBe(true)
  }

  it('come in one at a time, also in strict mode, and stop when you leave', () => {
    vi.useFakeTimers()
    toMatches()
    const played = () => document.querySelectorAll('.match:not(.is-next)').length
    kickOff()
    // The whole way to the final is there from the start.
    expect(document.querySelectorAll('.match').length).toBe(9)
    expect(played()).toBe(0)
    until(() => played() === 1)
    // Every result is said once, and the goals on the way to it aren't.
    const said = screen.getByRole('status').textContent
    expect(said).toBe(document.querySelector('.match .sr')!.textContent)
    until(() => document.querySelectorAll('.match.is-now').length === 1)
    expect(screen.getByRole('status').textContent).toBe(said)
    until(() => played() === 2)
    fireEvent.click(screen.getByRole('button', { name: 'Skip' }))
    // The grade is stamped a moment after the result opens. The matches would have gone on for much longer.
    act(() => { vi.advanceTimersByTime(300) })
    expect(leftRunning()).toBe(0)
  })

  it('of a season keep the newest one in sight above the button, on a small screen too', () => {
    vi.useFakeTimers()
    // jsdom has no layout, so it has no scrolling either.
    const seen: Element[] = []
    Element.prototype.scrollIntoView = function () { seen.push(this) }
    render(<App />)
    fireEvent.click(screen.getByRole('radio', { name: 'Clubs' }))
    fireEvent.click(screen.getByRole('button', { name: 'Start draft' }))
    skipSpin()
    finishDraft()
    kickOff()
    for (let n = 1; n <= 34; n++) {
      until(() => document.querySelectorAll('.cell:not(.is-next)').length === n)
      expect(seen.at(-1), `match ${n}`).toBe(document.querySelectorAll('.cell')[n - 1])
    }
    delete (Element.prototype as Partial<Element>).scrollIntoView
  })

  it('can be hurried by a tap or a key, one step at a time, and the button for the sound doesn\'t do that', () => {
    vi.useFakeTimers()
    toMatches()
    kickOff()
    const played = () => document.querySelectorAll('.match:not(.is-next)').length
    const main = document.querySelector('main')!
    fireEvent.click(screen.getByRole('button', { name: 'Sound' }))
    expect(document.querySelector('.match.is-now .match-who')).toBeNull()
    expect(saved().sound).toBe(false)
    fireEvent.click(main)
    expect(document.querySelector('.match-who')!.textContent).toMatch(/^Team/)
    expect(played()).toBe(0)
    fireEvent.keyDown(document.body, { key: 'Enter' })
    expect(played()).toBe(1)
    // It ends where it would have ended anyway.
    for (let i = 0; i < 40 && !screen.queryByRole('button', { name: 'See your result' }); i++) fireEvent.click(main)
    expect(document.querySelectorAll('.match-score:not(:empty)').length).toBe(saved().finished.free.run.matches.length)
    // Half a second later a switch falls, if the lights went out.
    act(() => { vi.advanceTimersByTime(500) })
    expect(leftRunning()).toBe(0)
  })

  it.each(['Easy', 'Real Baller', 'Budget'])('keep their secret and lose nothing when the game is closed in the middle of them, in %s', (style) => {
    vi.useFakeTimers()
    render(<App />)
    fireEvent.click(screen.getByRole('radio', { name: style }))
    fireEvent.click(screen.getByRole('button', { name: 'Start draft' }))
    skipSpin()
    finishDraft()
    kickOff()
    const played = () => document.querySelectorAll('.match:not(.is-next)').length
    until(() => played() === 2)
    const { finished } = saved()
    const { run, rating } = finished.free
    reopen('#/run')
    expect(saved().finished).toEqual(finished)
    // The line-up again, with no word about how it went. In Real Baller not about the ratings either.
    expect(document.querySelector('.lineup')).toBeTruthy()
    expect(document.querySelector('.match, [data-mood="cup"], [data-mood="perfect"], [data-mood="out"]')).toBeNull()
    if (style === 'Real Baller') expect(document.body.textContent).not.toMatch(new RegExp(Object.values<number>(rating.players).join('|')))
    act(() => { location.hash = '#/'; window.dispatchEvent(new HashChangeEvent('hashchange')) })
    expect(document.querySelector('.home')!.textContent).not.toMatch(new RegExp(`${run.w}-\u2060?${run.l}|Your best|You went`))
    fireEvent.click(document.querySelector('.start a')!)
    act(() => { location.hash = '#/run'; window.dispatchEvent(new HashChangeEvent('hashchange')) })
    kickOff()
    expect(played()).toBe(0)
    until(() => played() === 1)
    // Only where the ratings are still a secret does the button promise a score.
    for (let i = 0; i < 60 && screen.queryByRole('button', { name: 'Skip' }); i++) fireEvent.keyDown(document.body, { key: 'Enter' })
    expect(document.querySelector('.run-foot button')!.textContent).toBe(style === 'Real Baller' ? 'See your score' : 'See your result')
    fireEvent.click(document.querySelector('.run-foot button')!)
    expect(saved().finished.free).toMatchObject({ run, rating })
    expect(saved().finished.free.unseen).toBeUndefined()
  })

  it.each([['National teams', 147], ['Clubs', 0]])('go back up to the record only as far as the last score of a tournament stays above the button: %s', (kind, top) => {
    vi.useFakeTimers()
    render(<App />)
    fireEvent.click(screen.getByRole('radio', { name: kind }))
    fireEvent.click(screen.getByRole('button', { name: 'Start draft' }))
    skipSpin()
    finishDraft()
    kickOff()
    // A low phone: scrolled down by 100, and the last row ends 47 px below the upper edge of the button.
    const real = Element.prototype.getBoundingClientRect
    Element.prototype.getBoundingClientRect = function () {
      const [y, bottom] = this.matches('.is-last') ? [557, 623] : this.matches('.run-foot') ? [576, 664] : [0, 0]
      return { ...real.call(this), top: y, bottom }
    }
    vi.stubGlobal('scrollY', 100)
    const tops = vi.fn()
    window.scrollTo = tops
    try {
      for (let i = 0; i < 80 && !screen.queryByRole('button', { name: 'See your result' }); i++) fireEvent.click(document.querySelector('.run')!)
      expect(tops.mock.calls).toEqual([[{ top, behavior: 'smooth' }]])
    } finally {
      Element.prototype.getBoundingClientRect = real
      vi.unstubAllGlobals()
    }
  })

  it('call the last one the bronze match as soon as the semi-final is lost, and not before', () => {
    const stages = ['group', 'group', 'group', 'main', 'main', 'main', 'quarter', 'semi', 'bronze'] as const
    const match = (stage: string, i: number) => ({ n: i + 1, stage, opponent: { id: 'A0', name: 'Team A0', short: 'A0' }, us: 30, them: i === 7 ? 31 : 20, result: i === 7 ? 'L' : 'W' })
    const run = { kind: 'nation', matches: stages.map(match), tables: [] } as unknown as Run
    const last = (upTo: number) => {
      const { container, unmount } = render(<MatchList run={run} upTo={upTo} />)
      const row = [...container.querySelectorAll('.match')].at(-1)!
      const said = [row.querySelector('.match-stage')!.textContent, row.querySelector('.match-who')!.textContent, /match-(final|bronze)/.exec(row.className)![1]]
      unmount()
      return said
    }
    expect([0, 5, 7].map(last)).toEqual(Array(3).fill(['Final', '', 'final']))
    // Against whom is only said when it begins.
    expect(last(8)).toEqual(['Bronze match', '', 'bronze'])
    // Out in the quarter-final: the rest of the way stays as it was.
    const out = { ...run, matches: run.matches.slice(0, 7) }
    const { container } = render(<MatchList run={out} upTo={7} />)
    expect([...container.querySelectorAll('.match-stage')].slice(-2).map((x) => x.textContent)).toEqual(['Semi-final', 'Final'])
  })

  it('explain a single letter for home and away, but not a whole word', async () => {
    const match = { n: 1, stage: 'league', opponent: { id: 'L1', name: 'Club 1', short: 'L1' }, us: 30, them: 20, result: 'W', home: true }
    const run = { kind: 'club', matches: [match], tables: [] } as unknown as Run
    const key = () => { const { container, unmount } = render(<MatchList run={run} />); const said = container.querySelector('.key')!.textContent!; unmount(); return said }
    expect(key()).toContain('H Home A Away')
    await act(() => use('ko'))
    // The cells say 홈 and 원정 themselves.
    expect(key()).not.toMatch(/홈|원정/)
    await act(() => use('en'))
  })

  it('don\'t start again when another tab saves something', () => {
    vi.useFakeTimers()
    toMatches()
    kickOff()
    const played = () => document.querySelectorAll('.match:not(.is-next)').length
    until(() => played() === 2)
    act(() => { reload() })
    expect(played()).toBe(2)
  })

  it('go back to the record when they are over, and then leave the keys alone', () => {
    vi.useFakeTimers()
    const seen: Element[] = []
    const tops = vi.fn()
    Element.prototype.scrollIntoView = function () { seen.push(this) }
    toMatches()
    kickOff()
    window.scrollTo = tops
    const press = () => { const e = new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true }); act(() => { document.body.dispatchEvent(e) }); return e.defaultPrevented }
    expect(press()).toBe(true)
    expect(tops).not.toHaveBeenCalled()
    for (let i = 0; i < 40 && !screen.queryByRole('button', { name: 'See your result' }); i++) press()
    expect(seen.length).toBeGreaterThan(2)
    expect(tops).toHaveBeenCalledTimes(1)
    expect(tops).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' })
    expect(press()).toBe(false)
    delete (Element.prototype as Partial<Element>).scrollIntoView
  })

  it('are all there at once for somebody who wants no motion', () => {
    vi.useFakeTimers()
    vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener() {}, removeEventListener() {} }))
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Start draft' }))
    finishDraft()
    kickOff()
    expect(screen.getByRole('button', { name: 'See your result' })).toBeTruthy()
    expect(document.querySelectorAll('.match-score:not(:empty)').length).toBe(saved().finished.free.run.matches.length)
    vi.unstubAllGlobals()
  })

  it('leave no spin running when you go back in the middle of one', () => {
    vi.useFakeTimers()
    // jsdom can't measure a path, and without a length the tape doesn't move.
    const svg = SVGElement.prototype as unknown as Record<string, () => number>
    svg.getTotalLength = () => 40
    svg.getComputedTextLength = () => 10
    render(<StrictMode><App /></StrictMode>)
    fireEvent.click(screen.getByRole('button', { name: 'Start draft' }))
    act(() => { vi.advanceTimersByTime(200) })
    expect(document.querySelector('.spin-tape')).toBeTruthy()
    // Home has a tape of its own. It may run there, but not in this count.
    delete svg.getTotalLength
    delete svg.getComputedTextLength
    act(() => { location.hash = '#/'; window.dispatchEvent(new HashChangeEvent('hashchange')) })
    expect(leftRunning()).toBe(0)
    fireEvent.click(screen.getByRole('radio', { name: 'Clubs' }))
    expect((screen.getByRole('radio', { name: 'Clubs' }) as HTMLInputElement).checked).toBe(true)
  })

  it('files a finished seven once, however often its last button is hit', () => {
    begin()
    for (let i = 0; i < 6; i++) { pickFirst(); skipSpin() }
    fireEvent.click(rows()[0]!)
    const last = screen.getAllByRole('button', { name: /^Place at|^Place in/ })[0]!
    fireEvent.click(last)
    const once = saved()
    fireEvent.click(last)
    expect(saved()).toEqual(once)
  })
})

describe('the result', () => {
  it('only says what won it when you won', () => {
    render(<App />)
    fireEvent.click(screen.getByRole('radio', { name: 'Clubs' }))
    fireEvent.click(screen.getByRole('button', { name: 'Start draft' }))
    skipSpin()
    finishDraft()
    const s = saved()
    expect(s.finished.free.run.matches.length).toBe(34)
    toResult()
    expect(document.querySelectorAll('.result .grid .cell').length).toBe(34)
    for (const [place, title] of [[1, 'What won it'], [9, 'What worked']] as const) {
      s.finished.free.run = { ...s.finished.free.run, place, perfect: false }
      localStorage.setItem('perfect-seven', JSON.stringify(s))
      reopen('#/result')
      expect(screen.getAllByRole('heading').map((h) => h.textContent)).toContain(title)
    }
  })

  it('is kinder about the weak spots the better it went', () => {
    begin()
    finishDraft()
    toResult()
    const s = saved()
    s.finished.free.rating.notes = [{ id: 'def-nobody', good: false, who: [], wording: 0 }, { id: 'pace-slow', good: false, who: [], wording: 0 }]
    const lost = { perfect: false, finish: 'quarter-final' }
    for (const [how, title, notes] of [[lost, 'What cost you', 2], [{ perfect: false, finish: 'champion' }, 'Where it was close', 2], [{ perfect: true, finish: 'champion' }, 'If we have to be picky', 1]] as const) {
      Object.assign(s.finished.free.run, how)
      localStorage.setItem('perfect-seven', JSON.stringify(s))
      reopen('#/result')
      expect(within(screen.getByRole('heading', { name: title }).closest('section')!).getAllByRole('listitem').length, title).toBe(notes)
    }
  })

  it('names the match that got away, and opens again with it', () => {
    begin()
    finishDraft()
    toResult()
    const s = saved()
    const match = { n: 7, stage: 'quarter', opponent: { id: 'A0', name: 'Team A0', short: 'A0' }, us: 28, them: 29, result: 'L' }
    const said = (note: object) => {
      s.finished.free.rating.notes = [{ good: false, who: [], wording: 0, ...note }]
      s.finished.free.run.perfect = false
      localStorage.setItem('perfect-seven', JSON.stringify(s))
      reopen('#/result')
      return screen.queryAllByRole('listitem').map((li) => li.textContent)
    }
    expect(said({ id: 'match-goals', match })).toContain('One goal short against Team A0')
    expect(said({ id: 'match-shootout', match: { ...match, decidedBy: 'shoot-out' } })).toContain('Lost the shoot-out against Team A0')
    // Without its match there is nothing to say, so the result is dropped like any other broken one.
    said({ id: 'match-goals' })
    expect(document.querySelector('.result')).toBeNull()
  })

  it('turns the ratings of a Real Baller draft over one by one, but only the first time', () => {
    baller()
    finishDraft()
    const { rating } = saved().finished.free
    vi.useFakeTimers()
    kickOff()
    expect(document.querySelector('main')!.textContent).not.toMatch(/overall/)
    fireEvent.click(screen.getByRole('button', { name: 'Skip' }))
    const open = () => [...document.querySelectorAll('.result .disc')].map((x) => x.textContent!).filter((x) => /^\d/.test(x)).map(Number)
    const worstFirst = (Object.values(rating.players) as number[]).sort((a, b) => a - b)
    const grade = () => document.querySelector('.grade')!.textContent
    expect(open()).toEqual([])
    REVEAL.slice(0, 7).forEach((ms, i) => {
      act(() => { vi.advanceTimersByTime(ms - 1) })
      expect(open().length).toBe(i)
      act(() => { vi.advanceTimersByTime(1) })
      expect(open().sort((a, b) => a - b)).toEqual(worstFirst.slice(0, i + 1))
      // Not even a screen reader hears the grade before it is there.
      expect(grade()).toBe('')
      expect(document.querySelector('.is-veiled')).toBeTruthy()
    })
    act(() => { vi.advanceTimersByTime(REVEAL[7]!) })
    expect(grade()).toContain(rating.grade)
    expect(grade()).toContain(String(rating.ovr))
    expect(document.querySelector('.is-veiled')).toBeNull()
    reopen('#/result')
    expect(open().length).toBe(7)
    expect(grade()).toContain(rating.grade)
  })

  it('shows all the ratings at once after a tap', () => {
    baller()
    finishDraft()
    vi.useFakeTimers()
    toResult()
    for (const ms of REVEAL.slice(0, 2)) act(() => { vi.advanceTimersByTime(ms) })
    expect(turned()).toBe(2)
    // A finger that comes down to scroll is no tap.
    fireEvent.pointerDown(document.querySelector('.result-panel')!)
    expect(turned()).toBe(2)
    // The button to this page was where "Play again" is now. The tap means the ratings, not the button.
    tap(screen.getByRole('button', { name: 'Play again' }), 290)
    expect(turned()).toBe(7)
    expect(document.querySelector('.grade')!.textContent).not.toBe('')
    expect(location.hash).toBe('#/result')
    expect(saved().drafts.free).toBeUndefined()
    tap(screen.getByRole('button', { name: 'Play again' }), 290, 700)
    expect(location.hash).toBe('#/draft')
  })

  it('shows them with Enter, Space or Escape too, but not with a key that leads to a button', () => {
    baller()
    finishDraft()
    vi.useFakeTimers()
    toResult()
    for (const ms of REVEAL.slice(0, 2)) act(() => { vi.advanceTimersByTime(ms) })
    const again = screen.getByRole('button', { name: 'Play again' })
    /** True means the browser goes on and does what the key does there. */
    for (const key of ['Tab', 'Shift', 'ArrowDown', 'PageDown', 'a']) {
      expect(fireEvent.keyDown(again, { key }), key).toBe(true)
      expect(turned(), key).toBe(2)
    }
    expect(fireEvent.keyDown(screen.getByRole('button', { name: 'Sound' }), { key: 'Enter' })).toBe(true)
    expect(turned()).toBe(2)
    // The key means the ratings, not the button it stands on.
    expect(fireEvent.keyDown(again, { key: 'Enter' })).toBe(false)
    expect(turned()).toBe(7)
    expect(location.hash).toBe('#/result')
    expect(fireEvent.keyDown(again, { key: 'Enter' })).toBe(true)
  })

  it.each([' ', 'Escape'])('shows them with the key "%s"', (key) => {
    baller()
    finishDraft()
    toResult()
    expect(turned()).toBe(0)
    fireEvent.keyDown(document.activeElement!, { key })
    expect(turned()).toBe(7)
  })

  it('does not lose the ratings of a Real Baller draft to a double tap on the button that leads to them', () => {
    baller()
    finishDraft()
    kickOff()
    const button = screen.getByRole('button', { name: 'Skip' })
    fireEvent.pointerDown(button)
    tap(button)
    fireEvent.pointerDown(screen.getByRole('button', { name: 'Play again' }))
    tap(screen.getByRole('button', { name: 'Play again' }), 197, 762)
    expect(location.hash).toBe('#/result')
    expect(turned()).toBe(0)
    expect(document.querySelector('.is-veiled')).toBeTruthy()
  })

  it('stays a secret until the matches have been watched, wherever you go in between', async () => {
    baller()
    finishDraft()
    const { run } = saved().finished.free
    const link = () => document.querySelector('.start a')!
    const secret = () => {
      expect(document.querySelector('.home')!.textContent).not.toMatch(new RegExp(`${run.w}-\u2060?${run.l}|Your best|You went`))
      expect(link().textContent).toBe('Play the World Championship')
    }
    reopen()
    secret()
    // Halfway through the matches is not enough either.
    const lineUp = async () => { fireEvent.click(link()); await screen.findByText('Your seven', { selector: '.lineup *' }) }
    await lineUp()
    kickOff()
    reopen()
    secret()
    await lineUp()
    toResult()
    expect(turned()).toBe(0)
    reopen()
    expect(document.querySelector('.home')!.textContent).toMatch(/Your best|You went/)
    expect(link().textContent).toBe('See your last result')
    fireEvent.click(link())
    await screen.findByRole('button', { name: 'Play again' })
    expect(turned()).toBe(7)
  })

  it('leads to the line-up instead when the back button or an address gets there before the matches are over', () => {
    begin()
    finishDraft()
    toResult()
    fireEvent.click(screen.getByRole('button', { name: 'Play again' }))
    skipSpin()
    finishDraft()
    const { finished } = saved()
    expect(finished.free.unseen).toBe(true)
    const secret = (where: string) => {
      expect(location.hash, where).toBe('#/run')
      expect(document.querySelector('.lineup'), where).toBeTruthy()
      expect(document.querySelector('.result'), where).toBeNull()
      expect(saved().finished, where).toEqual(finished)
    }
    // The first game's result is still behind the draft of the second one. Its address is the same.
    kickOff()
    walk('#/')
    walk('#/result')
    secret('back')
    kickOff()
    walk('#/share')
    secret('the shared picture')
    for (const address of ['#/result', '#/share']) { reopen(address); secret(address) }
    // And after the matches it opens like any other, also with back.
    toResult()
    expect(document.querySelector('.result')).toBeTruthy()
    walk('#/')
    walk('#/result')
    expect(document.querySelector('.result')).toBeTruthy()
  })

  it('stays a secret after the daily draw too', async () => {
    render(<App />)
    startDaily()
    finishDraft()
    reopen()
    expect(screen.queryByText(/^Done: /)).toBeNull()
    expect(screen.queryByRole('button', { name: "Play today's draw" })).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Play the World Championship' }))
    expect(location.hash).toBe('#/run/daily')
    await screen.findByText('Your seven', { selector: '.lineup *' })
    toResult()
    reopen()
    expect(screen.getByText(/^Done: /)).toBeTruthy()
  })

  it('is open in a save from before there was a secret', () => {
    begin()
    finishDraft()
    const s = saved()
    delete s.finished.free.unseen
    localStorage.setItem('perfect-seven', JSON.stringify(s))
    reopen()
    expect(document.querySelector('.start a')!.textContent).toBe('See your last result')
    expect(screen.getByText(/^Your best|^You went/)).toBeTruthy()
  })

  it('says in the shared text that it was Real Baller, and only then', async () => {
    for (const [style, said] of [['Real Baller', true], ['Easy', false], ['Budget', false]] as const) {
      reopen()
      fireEvent.click(screen.getByRole('radio', { name: style }))
      fireEvent.click(screen.getByRole('button', { name: 'Start draft' }))
      skipSpin()
      finishDraft()
      toResult()
      // The first tap after Real Baller only shows the ratings.
      if (said) fireEvent.click(document.body)
      phone.share.mockReset().mockResolvedValue('cancelled')
      await act(async () => screen.getByRole('button', { name: 'Share' }).click())
      expect(/Real Baller/.test(phone.share.mock.calls[0]![0] as string), style).toBe(said)
    }
  })

  it('closes the share sheet with back, like any other screen', async () => {
    begin()
    finishDraft()
    toResult()
    URL.createObjectURL = () => 'blob:x'
    URL.revokeObjectURL = () => {}
    await act(async () => screen.getByRole('button', { name: 'Share' }).click())
    expect(location.hash).toBe('#/share')
    expect(document.querySelector('.result dialog')).toBeTruthy()
    act(() => { location.hash = '#/result'; window.dispatchEvent(new HashChangeEvent('hashchange')) })
    expect(document.querySelector('dialog')).toBeNull()
  })

  it('says the round in words to a screen reader, which would read "第1/7轮" as a fraction', async () => {
    begin()
    await act(() => use('cn'))
    const title = screen.getByRole('heading', { level: 1 })
    expect(title.textContent).toBe('第1/7轮')
    expect(title.getAttribute('aria-label')).toMatch(/^[^/]*1[^/]*7[^/]*$/)
    await act(() => use('en'))
  })

  it('gives out the shared text without the marks for the screen when somebody copies it by hand', async () => {
    begin()
    finishDraft()
    toResult()
    URL.createObjectURL = () => 'blob:x'
    URL.revokeObjectURL = () => {}
    await act(async () => screen.getByRole('button', { name: 'Share' }).click())
    const text = document.querySelector('.share-text')!
    expect(text.textContent).toMatch(/[\u2060\u00A0]/)
    getSelection()!.selectAllChildren(text)
    const copy = createEvent.copy(text)
    const setData = vi.fn()
    Object.defineProperty(copy, 'clipboardData', { value: { setData } })
    fireEvent(text, copy)
    expect(copy.defaultPrevented).toBe(true)
    expect(setData).toHaveBeenCalledWith('text/plain', phone.share.mock.calls[0]![0])
  })

  it('opens the share sheet once for two quick taps', async () => {
    let answer = (_: string) => {}
    phone.share.mockImplementation(() => new Promise((done) => { answer = done }))
    begin()
    finishDraft()
    toResult()
    const button = screen.getByRole('button', { name: 'Share' })
    await act(async () => { button.click(); button.click() })
    expect(phone.share).toHaveBeenCalledTimes(1)
    await act(async () => answer('cancelled'))
    expect(document.querySelector('dialog')).toBeNull()
    await act(async () => button.click())
    expect(phone.share).toHaveBeenCalledTimes(2)
  })

  it('offers to save the picture on the web only, because the iPhone app has no downloads', async () => {
    begin()
    finishDraft()
    toResult()
    URL.createObjectURL = () => 'blob:x'
    URL.revokeObjectURL = () => {}
    await act(async () => screen.getByRole('button', { name: 'Share' }).click())
    expect(screen.getByText('Save image')).toBeTruthy()
    phone.isNative = true
    reopen('#/result')
    await act(async () => screen.getByRole('button', { name: 'Share' }).click())
    expect(screen.getByText('Copy text')).toBeTruthy()
    expect(screen.queryByText('Save image')).toBeNull()
  })

  it('reads out the same rating it shows for a player out of position', () => {
    begin()
    // The left back also plays centre back, where he is worth two points less.
    fireEvent.click(list().getByRole('button', { name: /Leftback/ }))
    fireEvent.click(screen.getByRole('button', { name: /^Place at centre back/ }))
    skipSpin()
    finishDraft()
    toResult()
    const { draft } = saved().finished.free
    expect(rate(draft.picks, data).players.CB).toBe(93)
    const row = [...document.querySelectorAll('.seven .row')].find((r) => /Leftback/.test(r.textContent!) && /Centre back:/.test(r.textContent!))!
    expect(row.querySelector('.row-ovr')!.textContent).toBe('93')
    expect(row.querySelector('.sr')!.textContent).toContain('overall 93')
  })
})

describe('a double tap', () => {
  it('on the last button of the matches keeps the result on the screen', () => {
    begin()
    finishDraft()
    kickOff()
    tap(screen.getByRole('button', { name: /^Skip|^See your result/ }), 290)
    tap(screen.getByRole('button', { name: 'Play again' }), 292, 762)
    expect(location.hash).toBe('#/result')
    expect(saved().drafts.free).toBeUndefined()
  })

  it('on a player leaves him selected', () => {
    begin()
    skipSpin()
    const row = rows()[0]!
    tap(row)
    tap(row, 197, 762)
    expect(row.getAttribute('aria-pressed')).toBe('true')
  })

  it('on a player low in the list selects him and does not place him', () => {
    begin()
    tap(rows()[0]!, 100, 805)
    tap(screen.getByRole('button', { name: /^Place at centre back/ }), 101, 806)
    expect(saved().drafts.free.round).toBe(1)
    expect(document.querySelectorAll('.is-lit').length).toBe(2)
  })

  it('on the seventh Place button does not run on into the matches', () => {
    begin()
    for (let i = 0; i < 6; i++) { pickFirst(); skipSpin() }
    fireEvent.click(rows()[0]!)
    tap(screen.getAllByRole('button', { name: /^Place at|^Place in/ })[0]!)
    expect(location.hash).toBe('#/run')
    tap(document.querySelector('.run-foot button')!)
    expect(screen.getByRole('button', { name: /^Play the/ })).toBeTruthy()
  })

  it('is two taps when it hits two places, or takes its time', async () => {
    begin()
    const [first, second] = rows()
    tap(first!, 100, 500)
    tap(second!, 100, 560)
    expect(second!.getAttribute('aria-pressed')).toBe('true')
    await new Promise((r) => setTimeout(r, 520))
    tap(second!, 100, 560)
    expect(second!.getAttribute('aria-pressed')).toBe('false')
  })
})

describe('a third tap', () => {
  const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))
  const pressed = () => rows()[0]!.getAttribute('aria-pressed')

  it('right behind a double tap does not count either, but nobody who keeps tapping waits for long', async () => {
    begin()
    tap(rows()[0]!)
    await wait(350)
    tap(rows()[0]!)
    // More than half a second after the first, but it still belongs to it.
    await wait(200)
    tap(rows()[0]!)
    expect(pressed()).toBe('true')
    // The fourth counts, however fast they come.
    await wait(200)
    tap(rows()[0]!)
    expect(pressed()).toBe('false')
  })
})

describe('a finger that taps on and on', () => {
  const place = () => screen.getAllByRole('button', { name: /^Place at|^Place in/ })[0]!

  it('places nobody, because nobody has looked at the button', () => {
    begin()
    // With times of its own, because finding a button takes the test longer than a finger needs.
    let now = new Event('now').timeStamp - 5000
    const next = (el: Element, ms: number) => {
      const click = createEvent.click(el, { detail: 1, clientX: 60, clientY: 700 })
      Object.defineProperty(click, 'timeStamp', { value: (now += ms) })
      fireEvent(el, click)
    }
    // The first one selects somebody, and from then on the button lies under the finger.
    next(rows()[0]!, 0)
    for (const ms of [160, 160, 160, 160, 160, 250, 250, 250, 290]) next(place(), ms)
    expect(rows()[0]!.getAttribute('aria-pressed')).toBe('true')
    expect(saved().drafts.free.round).toBe(1)
    // One short stop, and the next tap counts.
    next(place(), 520)
    expect(saved().drafts.free.round).toBe(2)
  })

  it('does not stand in the way of a quick tap somewhere else, or of the keyboard', () => {
    begin()
    tap(rows()[0]!, 195, 500)
    tap(place(), 195, 760)
    expect(saved().drafts.free.round).toBe(2)
    skipSpin()
    fireEvent.click(rows()[0]!)
    fireEvent.click(place())
    expect(saved().drafts.free.round).toBe(3)
  })
})

describe('Enter held down', () => {
  const press = (el: Element, repeat = false) => fireEvent.keyDown(el, { key: 'Enter', repeat })

  it('selects a player and stops there', () => {
    begin()
    // True means the browser goes on and presses the button.
    expect(press(rows()[0]!)).toBe(true)
    fireEvent.click(rows()[0]!)
    const place = screen.getAllByRole('button', { name: /^Place at|^Place in/ })[0]!
    expect(document.activeElement).toBe(place)
    expect(press(place, true)).toBe(false)
    expect(press(place)).toBe(true)
  })

  it('does not run on into the next spin', () => {
    begin()
    withTape(() => {
      pickFirst()
      const spinning = () => document.querySelector('.draft')!.classList.contains('is-spinning')
      expect(spinning()).toBe(true)
      press(document.activeElement!, true)
      expect(spinning()).toBe(true)
      press(document.activeElement!)
      expect(spinning()).toBe(false)
    })
  })
})

describe('a half-done draft', () => {
  const half = () => { begin(); pickFirst(); skipSpin(); reopen('#/') }

  it('is only thrown away after a question', () => {
    half()
    const before = saved().drafts.free
    fireEvent.click(screen.getByRole('button', { name: 'Start a new draft' }))
    expect(screen.getByText('You are in round 2. A new draft deletes that one.')).toBeTruthy()
    expect(saved().drafts.free).toEqual(before)
    fireEvent.click(screen.getByRole('button', { name: 'Keep my draft' }))
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Continue draft' }))
    fireEvent.click(screen.getByRole('button', { name: 'Start a new draft' }))
    fireEvent.click(screen.getByRole('button', { name: 'Start a new one' }))
    expect(saved().drafts.free.round).toBe(1)
    expect(saved().drafts.free.seed).not.toBe(before.seed)
  })

  it('does not stand in the way of the choices: the big button plays what they say', async () => {
    half()
    fireEvent.click(screen.getByRole('radio', { name: 'Clubs' }))
    expect(document.querySelector('.start .btn-main')!.textContent).toBe('Start draft')
    fireEvent.click(screen.getByRole('button', { name: 'Continue draft' }))
    expect(saved().drafts.free.mode.kind).toBe('nation')
    expect(await screen.findByText('Round 2 of 7')).toBeTruthy()
  })
})

describe('the spin', () => {
  it('leaves the old list in its place, out of reach, until the new team is there', () => {
    begin()
    withTape(() => {
      const before = list().getAllByRole('button').length
      pickFirst()
      const players = document.querySelector('.players')!
      expect(players.hasAttribute('inert')).toBe(true)
      expect(players.querySelectorAll('button.row').length).toBe(before)
      skipSpin()
      expect(players.hasAttribute('inert')).toBe(false)
    })
  })

  it('takes the keyboard along: from the row to his button, back with Escape, and on to the next list', () => {
    begin()
    const row = rows()[0]!
    fireEvent.click(row)
    expect(document.activeElement!.textContent).toMatch(/^Place at/)
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(document.activeElement).toBe(row)
    pickFirst()
    skipSpin()
    expect(document.activeElement).toBe(rows()[0])
  })
})

describe('out of position', () => {
  it('shows what he is worth there before he is placed, and again on his disc', () => {
    begin()
    fireEvent.click(rows()[0]!)
    // Aland Leftback, 95, who can also play in the centre.
    expect([...document.querySelectorAll('.is-lit .disc')].map((x) => x.textContent)).toEqual(['95', '93'])
    expect(screen.getAllByRole('button', { name: /^Place at/ }).map((b) => b.textContent)).toEqual(['Place at left back', 'Place at centre back 2 points less'])
    fireEvent.click(screen.getByRole('button', { name: /^Place at centre back/ }))
    skipSpin()
    expect(document.querySelector('.spot-CB .disc')!.textContent).toBe('93')
  })

  it('says so too when a right-handed man loses a point in his own place on the right side', () => {
    begin()
    const row = rows().find((r) => /Rightwing/.test(r.textContent!))!
    expect(row.querySelector('.row-ovr')!.textContent).toBe('85')
    fireEvent.click(row)
    expect(screen.getAllByRole('button', { name: /^Place (at|on)/ }).map((b) => b.textContent)).toEqual(['Place at right wing 1 point less'])
    expect(document.querySelector('.is-lit .disc')!.textContent).toBe('84')
  })
})

describe('moving a player', () => {
  it('puts the whole list back, because the position that was filtered may be taken now', () => {
    begin()
    fireEvent.click(rows()[0]!)
    fireEvent.click(court(/^Place .* at left back$/))
    skipSpin()
    fireEvent.click(court(/^Centre back: open/))
    fireEvent.click(court(/^Left back: .*Select to move him$/))
    fireEvent.click(screen.getByText('Move to centre back'))
    expect((screen.getByLabelText('Show') as HTMLSelectElement).value).toBe('all')
  })
})

describe('a new best', () => {
  it('is only news when there was a result to beat', () => {
    begin()
    finishDraft()
    const first = saved()
    expect(first.finished.free.best).toBe(false)
    expect(Object.keys(first.best)).toEqual(['best:nation:alltime:open'])
    toResult()
    expect(screen.queryByText('New best')).toBeNull()

    // Make the old one so bad that any other beats it.
    Object.values(first.best as Record<string, { w: number; l: number; finish: string; matches: { us: number }[] }>).forEach((run) => { run.w = 0; run.l = 9; run.finish = 'group'; run.matches.forEach((m) => { m.us = 0 }) })
    localStorage.setItem('perfect-seven', JSON.stringify(first))
    reopen()
    fireEvent.click(screen.getByRole('button', { name: 'Start draft' }))
    skipSpin()
    finishDraft()
    expect(saved().finished.free.best).toBe(true)
  })
})

describe('budget', () => {
  it('says how much to keep, as the rules count it', () => {
    render(<App />)
    fireEvent.click(screen.getByRole('radio', { name: 'Budget' }))
    fireEvent.click(screen.getByRole('button', { name: 'Start draft' }))
    skipSpin()
    const keep = reserve(saved().drafts.free, data)
    // Six open positions at 2 coins, the cheapest player in this game, would be 12. Only a goalkeeper costs that.
    expect(keep).toBeGreaterThan(12)
    expect(screen.getByText(`keep ${keep} for the rest`)).toBeTruthy()
  })
})
