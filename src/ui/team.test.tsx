// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { newDraft, pick, play, pool, POSITIONS, rate, type Draft } from '../engine'
import { current } from '../i18n'
import { TeamMark } from './Badge'
import { Spots } from './court/Spots'
import { data } from './data'
import { Fit, NARROWEST } from './Fit'
import { kitOf } from './kit'
import { PlayerRow } from './PlayerRow'
import { ResultScreen } from './ResultScreen'
import { reelTo, SpinTape, type Reel } from './SpinTape'
import { TeamStrip } from './TeamStrip'
import { wordsOf } from './words'

vi.mock('./shareImage', () => ({ drawShareImage: async () => null }))

afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.restoreAllMocks() })

const team = (id: string) => data.teams.find((t) => t.id === id)!
const strip = (teamId: string, era: '2010s' | 'legends', spinning = false) => {
  render(<TeamStrip ref={null} spinning={spinning} spin={{ teamId, era } as never} />)
  return screen.getByRole('heading', { level: 2 })
}

describe('the strip above the player list', () => {
  it('has the badge, the team and the decade, in the colours of the team', () => {
    const h = strip('gummersbach', '2010s')
    expect([...h.querySelectorAll('.spin-team, .spin-era')].map((x) => x.textContent)).toEqual([team('gummersbach').name, '2010s'])
    expect(h.className).not.toContain('is-legends')
    expect(h.querySelector<HTMLElement>('.strip-floor')!.style.getPropertyValue('--main')).toBe(kitOf('gummersbach').main)
    expect(h.querySelector('.mark svg.badge')).toBeTruthy()
    // The letters of a badge are no words. A screen reader gets the name only.
    expect(h.querySelector('.mark')!.getAttribute('aria-hidden')).toBe('true')
  })
  it('says legends, with the posts, only when it is one', () => {
    const h = strip('gummersbach', 'legends')
    expect(h.className).toContain('is-legends')
    expect(h.querySelector('.spin-era')!.textContent).toBe('Legends')
  })
  it('gives nothing away while the wheel turns, and stays for the keyboard', () => {
    const h = strip('gummersbach', 'legends', true)
    expect(h.innerHTML).toBe('')
    expect(h.className).not.toContain('is-legends')
    expect(h.tabIndex).toBe(-1)
  })
  it('has the letters of a country without a flag', () => {
    expect(strip('GDR', 'legends').querySelector('.mark')!.textContent).toBe('GDR')
  })
})

/** The width axis of a text, in percent. */
const cutOf = (e: Element) => parseFloat((e as HTMLElement).style.fontStretch || '100')

describe('a country without a flag', () => {
  it('is a disc in lines of text, never two stripes, which would be the flag of somebody else', () => {
    const { container } = render(<TeamMark id="YUG" small />)
    expect(container.querySelector('.mark-disc')).toBeTruthy()
    expect(container.textContent).toBe('')
  })
})

describe('names that are too long', () => {
  /** jsdom measures nothing. Here a box is `room` wide and a letter 10 px. */
  const measured = (room: number) => {
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(room)
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
      const lines = this.innerHTML.split('<br>').map((l) => l.length)
      return { width: Math.max(...lines) * 10 * (cutOf(this) / 100) } as DOMRect
    })
  }
  it.each([
    ['fit as they are', 'Hansen', 100, 100, '', 1],
    ['give up some width', 'Kretzschmar', 95, 86, '', 1],
    ['go on two lines before the letters clot', 'SG Flensburg-Handewitt', 171, 90, '', 2],
    ['get smaller after that, not narrower', 'Ostashchenko', 80, 80, '0.83em', 1],
    ['break, with a hyphen, before they are too small to read', 'Karschakewitsch', 64, 80, '', 2],
  ])('%s', (_, name, room, cut, size, lines) => {
    measured(room)
    const { container } = render(<Fit>{name}</Fit>)
    const el = container.querySelector<HTMLElement>('.fit-in')!
    expect(cutOf(el)).toBe(cut)
    expect(el.style.fontSize).toBe(size)
    expect(el.innerHTML.split('<br>').length).toBe(lines)
    expect(el.getBoundingClientRect().width * (parseFloat(size) || 1)).toBeLessThanOrEqual(room)
  })
})

it('leaves a small word its last part of a pixel, so that it never slides under the text', () => {
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(100)
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
    return { width: this.tagName === 'SMALL' ? 20.4 : 79.8 * (cutOf(this) / 100) } as DOMRect
  })
  const { container } = render(<Fit after="勝敗">32-0</Fit>)
  expect(container.querySelector('.fit-in')!.getBoundingClientRect().width).toBeLessThanOrEqual(100 - 20.4)
})

describe('a font that comes after the text', () => {
  /** What is on the page: the letters of the device are 10 px wide, ours are 14. */
  const late = () => {
    let letter = 10
    let loaded = () => {}
    const fonts = Object.assign(new EventTarget(), { ready: Promise.resolve() })
    Object.defineProperty(document, 'fonts', { value: fonts, configurable: true })
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(100)
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
      return { width: this.textContent!.length * letter * (cutOf(this) / 100) } as DOMRect
    })
    return {
      start: () => { fonts.ready = new Promise((done) => { loaded = done }); fonts.dispatchEvent(new Event('loading')) },
      finish: async (say: boolean) => { letter = 14; loaded(); if (say) fonts.dispatchEvent(new Event('loadingdone')); await fonts.ready },
    }
  }
  afterEach(() => { Reflect.deleteProperty(document, 'fonts') })

  // Safari says that it has begun, and never that it is done.
  it.each([['says so', true], ['never says so', false]])('is measured again when the browser %s', async (_, say) => {
    const { start, finish } = late()
    const { container, unmount } = render(<Fit>Hansen A</Fit>)
    const el = container.querySelector<HTMLElement>('.fit-in')!
    expect(cutOf(el)).toBe(100)
    start()
    await finish(say)
    expect(cutOf(el)).toBeLessThan(100)
    expect(el.getBoundingClientRect().width).toBeLessThanOrEqual(100)
    unmount()
    // Nobody listens any more.
    start()
    await finish(say)
  })
})

describe('the tape on the 9 m line', () => {
  let frames: FrameRequestCallback[] = []
  /** Runs what waits for the next frame, at this many milliseconds after the start. */
  const at = (ms: number) => { const now = frames; frames = []; now.forEach((f) => f(1000 + ms)) }
  beforeEach(() => {
    frames = []
    vi.stubGlobal('requestAnimationFrame', (f: FrameRequestCallback) => frames.push(f))
    vi.stubGlobal('cancelAnimationFrame', () => {})
    vi.stubGlobal('matchMedia', () => ({ matches: false }))
    // jsdom has no lengths. A letter is half a metre, and the line is 30 m.
    const proto = SVGElement.prototype as unknown as Record<string, unknown>
    proto.getTotalLength = () => 30
    proto.getComputedTextLength = function (this: SVGElement) { return this.textContent!.length * 0.5 * (cutOf(this) / 100) }
    return () => { delete proto.getTotalLength; delete proto.getComputedTextLength }
  })
  const reel: Reel = {
    teamId: 'gummersbach', passing: ['Kiel', 'Lemgo'], behind: 'Magdeburg',
    stops: [{ text: 'VfL Gummersbach 2000s', legends: false, ms: 100 }, { text: 'VfL Gummersbach legends', legends: true, ms: 100 }],
    before: 100, run: 500,
  }
  const tape = () => document.querySelector('.spin-tape')!
  const state = () => ['is-landed', 'is-legends'].filter((c) => tape().classList.contains(c))
  const names = () => [...tape().querySelectorAll<SVGTextElement>('text:not(.spin-ruler)')]
  /** What can be read, and where the middle of it lies on the line. */
  const seen = () => names().filter((x) => x.style.opacity === '1').map((x) => [x.textContent, x.firstElementChild!.getAttribute('startOffset')])

  it('is yellow while the names pass, puts on the colours of the team, and turns into posts on legends', () => {
    const landed = vi.fn()
    render(<SpinTape reel={reel} onLand={landed} />)
    at(0); at(400)
    expect(state()).toEqual([])
    at(610)
    expect(state()).toEqual(['is-landed'])
    // The name behind it never arrives.
    expect(seen()).toEqual([['VfL Gummersbach 2000s', '50%']])
    expect(names().map((x) => x.textContent)).toEqual([...reel.passing, reel.stops[0]!.text, reel.behind])
    expect(landed).not.toHaveBeenCalled()
    at(710)
    expect(state()).toEqual(['is-landed', 'is-legends'])
    expect(seen()).toEqual([['VfL Gummersbach legends', '50%']])
    at(810)
    expect(landed).toHaveBeenCalledTimes(1)
    expect((tape() as SVGElement).style.getPropertyValue('--main')).toBe(kitOf('gummersbach').main)
  })
  it('has no posts for any other decade', () => {
    render(<SpinTape reel={{ ...reel, stops: [{ text: 'VfL Gummersbach 2010s', legends: false, ms: 200 }] }} />)
    at(0); at(610); at(710)
    expect(state()).toEqual(['is-landed'])
  })
  it('keeps the posts back until it lands when the wheel goes from one team\'s legends to another\'s', () => {
    render(<SpinTape reel={{ ...reel, stops: [{ text: 'VfL Gummersbach', legends: true, ms: 100 }, reel.stops[1]!] }} />)
    at(0); at(400)
    expect(state()).toEqual([])
    at(610)
    expect(state()).toEqual(['is-landed', 'is-legends'])
  })
  it.each([[20, 'the draft'], [10.4, 'Home'], [5, 'a very small floor']])('gives a name that is too long for %s m smaller letters, not narrower ones', (room) => {
    render(<SpinTape reel={reel} room={room} />)
    // The last one gets room for its longest decade.
    for (const [i, name] of [...reel.passing, reel.stops[1]!.text, reel.behind!].entries()) {
      const x = names()[i]!
      const size = Number(/\* ([\d.]+)\)/.exec(x.style.fontSize)![1])
      expect(cutOf(x)).toBeGreaterThanOrEqual(NARROWEST)
      expect(name.length * 0.5 * (cutOf(x) / 100) * size).toBeLessThanOrEqual(room + 1e-6)
    }
  })
})

describe('the colours of a team', () => {
  const main = (e: Element | null) => (e as HTMLElement).style.getPropertyValue('--main')
  const card = (id?: string) => data.cards.find((c) => c.id === id)!

  it('go to the tape of the team that lands, not of the one before', () => {
    const reel = reelTo({ teamId: 'kiel', era: '2010s' }, { kind: 'club', pool: 'alltime' }, wordsOf(current()), 'picked', { teamId: 'flensburg', era: '2010s' })
    expect(reel.teamId).toBe('kiel')
  })
  it('go to every disc on the court', () => {
    const picks = Object.fromEntries(POSITIONS.map((p, i) => [p, data.cards.filter((c) => c.pos.includes(p))[i * 9]!.id])) as Draft['picks']
    const { container } = render(<Spots picks={picks} />)
    const spots = [...container.querySelectorAll('.spots > li')]
    expect(new Set(spots.map(main)).size).toBeGreaterThan(1)
    expect(spots.map(main)).toEqual(POSITIONS.map((p) => kitOf(card(picks[p]).teamId).main))
  })
  it('go to the line under a legend', () => {
    const legend = data.cards.find((c) => c.decade)!
    const { container } = render(<PlayerRow card={legend} showNumbers value={90} />)
    expect(main(container.querySelector('.row-legend'))).toBe(kitOf(legend.teamId).main)
  })
})

it('has a badge for all seven players and every opponent on the result of a club game', () => {
  let d = newDraft({ kind: 'club', pool: 'alltime', style: 'open' }, 'badges', data)
  while (!d.done) {
    const e = pool(d, data).find((x) => x.open.length)!
    d = pick(d, e.card.id, e.open[0]!, data)
  }
  const { container } = render(<ResultScreen finished={{ draft: d, run: play(d, data), rating: rate(d.picks, data), best: false }} slot="free" sharing={false} />)
  const marks = (rows: string) => [...container.querySelectorAll(rows)].map((row) => row.querySelectorAll('.mark').length)
  expect(marks('.seven > li')).toEqual(Array(7).fill(1))
  const others = marks('tbody tr:not(.is-you)')
  expect(others.length).toBeGreaterThan(10)
  expect(others).toEqual(others.map(() => 1))
  // Your own seven plays for no club.
  expect(marks('tbody tr.is-you')).toEqual([0])
})
