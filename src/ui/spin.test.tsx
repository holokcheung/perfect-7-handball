// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { newDraft, pick, play, pool, reroll } from '../engine'
import { DECADES, type Draft, type Kind, type Pool, type Spin, type Style } from '../engine/types'

vi.mock('../data/game.json', async () => ({ default: (await import('../engine/fixture')).fixture }))
vi.mock('./shareImage', () => ({ drawShareImage: async () => new Blob(['picture']) }))
const haptic = vi.hoisted(() => vi.fn())
vi.mock('../native', async (original) => ({ ...(await original<typeof import('../native')>()), haptic }))

const { App } = await import('./App')
const { reload } = await import('./store')
const { data } = await import('./data')
const { poolIndex } = await import('../engine/lookup')
const { current } = await import('../i18n')
const { wordsOf } = await import('./words')
const { lasts, reelTo } = await import('./SpinTape')
const { REVEAL, SPARE, wait } = await import('./tempo')

const KEY = 'perfect-seven'
const saved = () => JSON.parse(localStorage.getItem(KEY)!)
const words = wordsOf(current())
const nameOf = (id: string) => data.teams.find((t) => t.id === id)!.name

const alltime = { kind: 'nation', pool: 'alltime' } as const
const eras = (id: string) => poolIndex(data, alltime).eras.get(id) ?? []
const legends = [...poolIndex(data, alltime).legends.keys()]
/** A team with all three decades, one with a single decade, one that also has legends, and one that has nothing else. */
const three = data.teams.find((t) => t.kind === 'nation' && eras(t.id).length === 3)!.id
const both = legends.find((id) => eras(id).length === 3)!
const gone = legends.find((id) => !eras(id).length)!
const had: Spin = { teamId: data.teams.find((t) => t.kind === 'nation' && ![three, both, gone].includes(t.id) && eras(t.id).length)!.id, era: '2000s' }

beforeEach(() => { localStorage.clear(); haptic.mockReset(); window.scrollTo = () => {} })
afterEach(() => { cleanup(); vi.useRealTimers() })

describe('how long a spin takes', () => {
  it.each([
    ['the first one of a draft', three, '2010s', 'first', undefined, 3380],
    ['after a pick', three, '2010s', 'picked', had, 2620],
    ['another team', three, '2010s', 'team', { ...had, era: '2010s' }, 1980],
    ['another decade', three, '2010s', 'era', { teamId: three, era: '2000s' }, 1080],
    ['legends after a pick', both, 'legends', 'picked', had, 3560],
    ['legends right away', both, 'legends', 'first', undefined, 4300],
    ['the legends of a team that has nothing else, after a pick', gone, 'legends', 'picked', had, 3560],
    ['the legends of a team that has nothing else, right away', gone, 'legends', 'first', undefined, 4300],
    ['another team\'s legends', both, 'legends', 'team', { teamId: gone, era: 'legends' }, 1980],
    ['back to a decade since 2000', both, '2010s', 'era', { teamId: both, era: 'legends' }, 1080],
    ['the example on Home', three, '2010s', 'example', undefined, 3080],
  ] as [string, string, Spin['era'], Parameters<typeof reelTo>[3], Spin | undefined, number][])('%s', (_, teamId, era, turn, before, ms) => {
    expect(lasts(reelTo({ teamId, era }, alltime, words, turn, before))).toBe(ms)
  })

  it('with today\'s squads, where no decade follows', () => {
    const now = { teamId: three, era: 'now' } as const
    const last = { teamId: had.teamId, era: 'now' } as const
    const reels = (['first', 'picked', 'team'] as const).map((turn) => reelTo(now, { kind: 'nation', pool: 'now' }, words, turn, turn === 'first' ? undefined : last))
    expect(reels.map(lasts)).toEqual([2900, 2200, 1800])
    for (const r of reels) expect(r.stops.map((s) => s.text)).toEqual([nameOf(three)])
  })
})

describe('what a spin shows', () => {
  it('goes on from the team before, then lands with the bare name, one wrong decade and the right one', () => {
    const r = reelTo({ teamId: three, era: '2010s' }, alltime, words, 'picked', had)
    expect(r.passing[0]).toBe(nameOf(had.teamId))
    expect(r.passing.length).toBe(4)
    expect(r.stops.map((s) => s.text)).toEqual([nameOf(three), expect.stringMatching(new RegExp(`^${nameOf(three)} (2000|2020)s$`)), `${nameOf(three)} 2010s`])
    expect(r.stops.some((s) => s.legends)).toBe(false)
  })

  it('draws who runs past from the draft and the round, so nobody can tell the team from it', () => {
    const at = (seed: string, n: number) => ({ seed, history: Array<Spin>(n).fill(had) })
    const past = (id: string, seed: string, n: number) => reelTo({ teamId: id, era: '2010s' }, alltime, words, 'picked', had, at(seed, n)).passing.slice(1)
    const teams = data.teams.filter((t) => t.kind === 'nation' && eras(t.id).includes('2010s') && t.id !== had.teamId)
    const rows = new Set<string>()
    for (let i = 0; i < 30; i++) {
      for (let n = 1; n < 9; n++) {
        // Whichever team it is, the same names come, except that it can't run past itself.
        const all = teams.map((t) => past(t.id, `past:${i}`, n))
        const names = new Set(all.flat())
        expect(names.size).toBeLessThanOrEqual(4)
        // None of them comes again in the spin after it.
        for (const name of past(three, `past:${i}`, n + 1)) expect(names).not.toContain(name)
        rows.add(past(three, `past:${i}`, n).join())
      }
    }
    expect(rows.size).toBeGreaterThan(200)
  })

  it('says legends only at the very end, unless they were legends before', () => {
    const said = (turn: 'first' | 'picked' | 'team', id: string, before?: Spin) => reelTo({ teamId: id, era: 'legends' }, alltime, words, turn, before).stops.map((s) => s.legends)
    expect(said('first', both)).toEqual([false, false, true])
    expect(said('picked', both, had)).toEqual([false, false, true])
    expect(said('picked', gone, had)).toEqual([false, true])
    expect(said('team', both, { teamId: gone, era: 'legends' })).toEqual([true, true])
    const back = reelTo({ teamId: both, era: '2010s' }, alltime, words, 'era', { teamId: both, era: 'legends' })
    expect(back.stops[0]).toMatchObject({ text: `${nameOf(both)} Legends`, legends: true })
    expect(back.stops.slice(1).some((s) => s.legends)).toBe(false)
  })

  it('never shows a decade the team does not have, never the right one too early, and no name twice', () => {
    for (const kind of ['nation', 'club'] as Kind[]) {
      for (const from of ['alltime', 'now'] as Pool[]) {
        for (let i = 0; i < 60; i++) {
          let d = newDraft({ kind, pool: from, style: 'open' }, `reel:${i}`, data)
          const check = (turn: 'first' | 'picked' | 'team' | 'era', before?: Spin) => {
            const { teamId, era } = d.spin
            const r = reelTo(d.spin, d.mode, words, turn, before)
            const name = nameOf(teamId)
            const real = poolIndex(data, d.mode).eras.get(teamId) ?? []
            const middle = r.stops.slice(1, -1).map((s) => s.text)
            expect(middle.length).toBeLessThanOrEqual(1)
            for (const text of middle) expect(DECADES.filter((e) => e !== era && real.includes(e)).map((e) => `${name} ${e}`)).toContain(text)
            if (from === 'alltime') expect(r.stops.at(-1)!.text).toBe(`${name} ${era === 'legends' ? 'Legends' : era}`)
            const others = [...r.passing.slice(before ? 1 : 0), ...(r.behind ? [r.behind] : [])]
            expect(new Set(others).size).toBe(others.length)
            expect(others).not.toContain(name)
            expect(r.passing.length > 0).toBe(turn !== 'era')
            expect(lasts(r)).toBeGreaterThanOrEqual(turn === 'era' ? 700 : 1700)
            expect(lasts(r)).toBeLessThanOrEqual(4300)
          }
          check('first')
          if (d.rerolls.era) { const before = d.spin; try { d = reroll(d, 'era', data); check('era', before) } catch { /* nowhere to go */ } }
          { const before = d.spin; try { d = reroll(d, 'team', data); check('team', before) } catch { /* nowhere to go */ } }
          const e = pool(d, data).find((x) => x.open.length)!
          const before = d.spin
          d = pick(d, e.card.id, e.open[0]!, data)
          check('picked', before)
        }
      }
    }
  })
})

/** jsdom can't measure the names on the tape. With made-up lengths the spin really runs. */
const svg = SVGElement.prototype as unknown as Record<string, () => number>
const start = (style: Style = 'open') => {
  localStorage.setItem(KEY, JSON.stringify({ v: 1, settings: { kind: 'nation', pool: 'alltime', style } }))
  location.hash = '#/'
  reload()
  render(<App />)
  fireEvent.click(screen.getByRole('button', { name: 'Start draft' }))
}
const ms = (n: number) => act(() => { vi.advanceTimersByTime(n) })
const turning = () => !!document.querySelector('.is-spinning')
const rows = () => [...document.querySelectorAll<HTMLElement>('.players button.row')]
const free = (): Draft => saved().drafts.free
const total = (d: Draft, turn: 'first' | 'picked' | 'team', before?: Spin) => lasts(reelTo(d.spin, d.mode, words, turn, before))

describe('a running spin', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    svg.getTotalLength = () => 40
    svg.getComputedTextLength = () => 5
  })
  afterEach(() => { cleanup(); delete svg.getTotalLength; delete svg.getComputedTextLength })

  it('takes as long as it says, and the safety timer never cuts it short', () => {
    start()
    const all = total(free(), 'first')
    ms(all - 40)
    expect(turning()).toBe(true)
    // The last click of the wheel has come, the list has not: that is the moment to read what it is.
    expect(document.querySelector('.spin-tape')!.textContent).toContain(`${nameOf(free().spin.teamId)} ${free().spin.era}`.slice(0, 8))
    ms(100)
    expect(turning()).toBe(false)
    expect(rows().length).toBeGreaterThan(0)
  })

  it('stops with the team it says in the middle of the line, and nobody else on it', () => {
    start()
    for (const turn of ['first', 'picked'] as const) {
      const d = free()
      const before = d.history.at(-2)
      ms(total(d, turn, before) - 40)
      expect(turning()).toBe(true)
      const names = [...document.querySelectorAll<SVGTextElement>('.spin-tape text:not(.spin-ruler)')]
      // The one behind it is there too, or everybody would see which name is the last.
      expect(names.length).toBe(reelTo(d.spin, d.mode, words, turn, before, d).passing.length + 2)
      const [there, ...more] = names.filter((x) => x.style.opacity !== '0')
      expect(more).toEqual([])
      expect(there!.textContent).toBe(reelTo(d.spin, d.mode, words, turn, before, d).stops.at(-1)!.text)
      expect(there!.textContent!.startsWith(nameOf(d.spin.teamId))).toBe(true)
      // The line is 40 m long. In metres or in per cent, both are the middle.
      expect(['20', '50%']).toContain(there!.querySelector('textPath')!.getAttribute('startOffset'))
      ms(100)
      if (turn === 'picked') break
      fireEvent.click(rows()[0]!)
      fireEvent.click(document.querySelector<HTMLElement>('.confirm .btn-main')!)
    }
  })

  it('tells nobody where it will stop before it does, not even a screen reader', () => {
    /** Everything on the page but the tape itself, which the names have to run over. */
    const page = () => {
      const all = document.querySelector('main')!.cloneNode(true) as HTMLElement
      all.querySelector('.spin-tape')!.remove()
      return all.outerHTML
    }
    const said = () => document.querySelector('[role=status]')!.textContent
    const label = () => document.querySelector('.players ul')!.getAttribute('aria-label')
    // A draft nobody has picked in yet spins when it is opened. Some that begin with legends, and some that go on with them.
    const drafts = Array.from({ length: 200 }, (_, i) => newDraft({ ...alltime, style: 'open' }, `quiet:${i}`, data))
    const next = (d: Draft) => { const e = pool(d, data).find((x) => x.open.length)!; return pick(d, e.card.id, e.card.pos.find((p) => e.open.includes(p))!, data) }
    const [now, later] = [drafts.filter((d) => d.spin.era === 'legends'), drafts.filter((d) => d.spin.era !== 'legends' && next(d).spin.era === 'legends')]
    for (const one of [...now.slice(0, 3), ...later.slice(0, 3), ...drafts.slice(0, 3)]) {
      cleanup()
      localStorage.setItem(KEY, JSON.stringify({ v: 1, drafts: { free: one } }))
      location.hash = '#/draft'
      reload()
      render(<App />)
      expect(turning()).toBe(true)
      expect(page()).not.toContain(nameOf(one.spin.teamId))
      expect(page()).not.toContain('is-legends')
      expect(said()).toBe('')
      fireEvent.click(document.body)
      expect(said()).toBe(words.t.draft.spun(1, words.teamWord(one.spin.teamId), one.spin.era))
      const old = label()
      const who = rows()[0]!.querySelector('.row-name')!.textContent!
      fireEvent.click(rows()[0]!)
      fireEvent.click(document.querySelector<HTMLElement>('.confirm .btn-main')!)
      const two = free()
      // That he is placed is news at once, the team is not.
      expect(said()).toMatch(new RegExp(`^${who} placed (at|in) [a-z ]+\\.$`))
      expect(label()).toBe(old)
      if (two.spin.era === 'legends' && one.spin.era !== 'legends') expect(page()).not.toContain('is-legends')
      fireEvent.click(document.body)
      expect(said()).toContain(words.t.draft.spun(2, words.teamWord(two.spin.teamId), two.spin.era))
      expect(label()).toContain(nameOf(two.spin.teamId))
    }
    expect(now.length).toBeGreaterThan(2)
    expect(later.length).toBeGreaterThan(2)
  })

  it('lands without the animation too, for example in a hidden tab, and not before the animation would', () => {
    // No frame is ever drawn.
    vi.spyOn(window, 'requestAnimationFrame').mockReturnValue(0)
    start()
    ms(total(free(), 'first') + SPARE - 10)
    expect(turning()).toBe(true)
    ms(20)
    expect(turning()).toBe(false)
    expect(rows().length).toBeGreaterThan(0)
    vi.restoreAllMocks()
  })

  it('ends with a tap or a key at every moment, and that tap picks nobody', () => {
    for (const how of ['tap', 'row', 'Enter', ' ', 'Escape']) {
      for (let at = 0; ; at += 260) {
        cleanup()
        localStorage.clear()
        start()
        ms(5000)
        const before = free()
        fireEvent.click(rows()[0]!)
        fireEvent.click(document.querySelector<HTMLElement>('.confirm .btn-main')!)
        const after = free()
        expect(after.round).toBe(2)
        ms(at)
        if (!turning()) { expect(at).toBeGreaterThanOrEqual(total(after, 'picked', before.spin) - 40); break }
        // A row of the old list lies under the finger, or somewhere else on the page.
        if (how === 'tap' || how === 'row') fireEvent.click(how === 'row' ? rows()[1]! : document.querySelector('.spot-GK button')!)
        else fireEvent.keyDown(document.activeElement!, { key: how })
        expect(turning(), `${how} at ${at}`).toBe(false)
        expect(free(), `${how} at ${at}`).toEqual(after)
        expect(document.querySelector('.confirm, [aria-pressed="true"]'), `${how} at ${at}`).toBeNull()
      }
    }
  }, 30_000)

  it('keeps a finger that came down before it stopped from pressing what is there after it', () => {
    start()
    const before = free()
    ms(total(before, 'first') - 60)
    expect(turning()).toBe(true)
    const button = document.querySelector<HTMLElement>('.reroll')!
    fireEvent.pointerDown(button)
    ms(200)
    expect(turning()).toBe(false)
    fireEvent.click(button, { detail: 1, clientX: 300, clientY: 300 })
    expect(free()).toEqual(before)
    // The next one counts, and so does a click without a finger.
    fireEvent.pointerDown(button)
    fireEvent.click(button, { detail: 1, clientX: 10, clientY: 10 })
    expect(free().history.length).toBe(2)
  })

  it('clicks in the hand when the team stands and for every decade, and only once when it is cut short', () => {
    start()
    const stops = reelTo(free().spin, free().mode, words, 'first').stops
    haptic.mockClear()
    ms(2200)
    expect(haptic).not.toHaveBeenCalled()
    ms(3000)
    const legends = stops.at(-1)!.legends
    expect(haptic.mock.calls.map(([x]) => x)).toEqual(stops.map((_, i) => (legends && i === stops.length - 1 ? 'medium' : 'light')))

    fireEvent.click(rows()[0]!)
    fireEvent.click(document.querySelector<HTMLElement>('.confirm .btn-main')!)
    haptic.mockClear()
    ms(500)
    fireEvent.click(document.body)
    expect(haptic).toHaveBeenCalledTimes(1)
    ms(5000)
    expect(haptic).toHaveBeenCalledTimes(1)
  })

  it('does not let the buttons below give the first spin away', () => {
    for (let i = 0; i < 40; i++) {
      cleanup()
      localStorage.clear()
      start()
      expect(document.querySelector('.rerolls')!.classList.contains('is-waiting')).toBe(true)
      expect(document.querySelector('.panel')!.textContent).not.toContain(nameOf(free().spin.teamId))
      fireEvent.click(document.body)
      expect(document.querySelector('.rerolls')!.classList.contains('is-waiting')).toBe(false)
    }
  })
})

it('with reduced motion there is no spin, and one click in the hand', () => {
  const real = window.matchMedia
  window.matchMedia = ((query: string) => ({ matches: query.includes('reduce') })) as unknown as typeof window.matchMedia
  try {
    start()
    expect(turning()).toBe(false)
    haptic.mockClear()
    fireEvent.click(rows()[0]!)
    fireEvent.click(document.querySelector<HTMLElement>('.confirm .btn-main')!)
    expect(turning()).toBe(false)
    // One for the player who was selected, one for placing him, one for the new spin.
    expect(haptic).toHaveBeenCalledTimes(3)
  } finally {
    window.matchMedia = real
  }
})

describe('the other waits', () => {
  const finished = (kind: Kind, seed: string) => {
    let d = newDraft({ kind, pool: 'alltime', style: 'open' }, seed, data)
    while (!d.done) {
      const e = pool(d, data).find((x) => x.open.length)!
      d = pick(d, e.card.id, e.open[0]!, data)
    }
    return play(d, data)
  }
  const sum = (run: ReturnType<typeof play>) => run.matches.reduce((n, m) => n + wait(run, m), 0)

  it('are ten seconds for a World Championship up to the final, and seven and a half for a season', () => {
    const cups = Array.from({ length: 40 }, (_, i) => finished('nation', `cup:${i}`))
    const final = cups.filter((r) => r.matches.at(-1)!.stage === 'final')
    expect(final.length).toBeGreaterThan(0)
    for (const r of final) expect(sum(r)).toBe(9900)
    for (const r of cups) expect(sum(r)).toBeLessThanOrEqual(9900)
    expect(sum(finished('club', 'season'))).toBe(7500)
  })

  it('are just under five seconds for the ratings of Real Baller', () => {
    expect(REVEAL.length).toBe(8)
    expect(REVEAL.reduce((a, b) => a + b)).toBe(4750)
  })
})
