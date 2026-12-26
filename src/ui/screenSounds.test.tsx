// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { StrictMode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Draft } from '../engine/types'
import type { How, Sound } from './sound'

// What the screens ask for. That it can be heard is for sound.test.tsx.
const heard = vi.hoisted(() => [] as string[])
/** The same with everything that can be told from it: the note, the strength, and when. */
const told = vi.hoisted(() => [] as { name: string; how: unknown; at: number }[])
/** What the phone does. The real cue() asks for it, so it can be counted next to the sounds. */
const felt = vi.hoisted(() => [] as string[])
vi.mock('../native', async (original) => ({ ...(await original<typeof import('../native')>()), haptic: (how: string) => { felt.push(how) } }))
vi.mock('./sound', async (original) => {
  const real = await original<typeof import('./sound')>()
  const play = (name: string, how?: How) => { heard.push(name); told.push({ name, how, at: Date.now() }) }
  return { ...real, play, cue: (name: Sound, how?: How) => { play(name, how); real.cue(name, how) }, hush: () => play('hush') }
})

const { canReroll, newDraft, pick, pool } = await import('../engine')
const { App } = await import('./App')
const { data } = await import('./data')
const { finish, reload } = await import('./store')
const { lasts, reelTo } = await import('./SpinTape')
const { SPARE } = await import('./tempo')
const { wordsOf } = await import('./words')
const { current } = await import('../i18n')

/** A whole draft that always takes the best, filed as the last free game. */
function draw(style: 'open' | 'memory') {
  let draft = newDraft({ kind: 'nation', pool: 'alltime', style }, 'sounds', data)
  while (!draft.done) {
    const entry = pool(draft, data).find((e) => e.open.length > 0)!
    draft = pick(draft, entry.card.id, entry.open[0]!, data)
  }
  finish('free', draft)
  return JSON.parse(localStorage.getItem('perfect-seven')!).finished.free.run
}
const OUTCOMES = ['perfect', 'cup', 'cheer', 'groan']
const button = (name: string) => screen.getByRole('button', { name })
const at = (hash: string) => { cleanup(); location.hash = hash; render(<StrictMode><App /></StrictMode>) }
/** What the back button does, or an address: the app stays open. */
const leaveTo = (hash: string) => act(() => { location.hash = hash; window.dispatchEvent(new HashChangeEvent('hashchange')) })
const saved = () => JSON.parse(localStorage.getItem('perfect-seven')!)
/** How many of the seven discs on the result show their rating. */
const turned = () => [...document.querySelectorAll('.result .disc')].filter((x) => /^\d/.test(x.textContent!)).length

beforeEach(() => { localStorage.clear(); reload(); vi.useFakeTimers(); window.scrollTo = () => {} })
afterEach(() => { cleanup(); vi.useRealTimers(); location.hash = '' })

it('lets a tournament be heard to its end, and the outcome once', () => {
  const run = draw('open')
  at('#/run')
  heard.length = 0
  fireEvent.click(button('Play the World Championship'))
  expect(heard).toEqual(['hush', 'whistle'])
  act(() => { vi.advanceTimersByTime(30_000) })
  expect(heard.filter((x) => x === 'horn')).toHaveLength(1)
  expect(heard.filter((x) => x === 'goal').length).toBeLessThanOrEqual(run.matches.length)
  const last = heard.lastIndexOf('horn')
  expect(heard.slice(last).filter((x) => OUTCOMES.includes(x))).toHaveLength(1)
  // On the way to the result it rings on, and there only the grade is new.
  const before = heard.length
  fireEvent.click(button('See your result'))
  act(() => { vi.advanceTimersByTime(10_000) })
  expect(heard.slice(before)).toEqual(['grade'])
})

it('plays the outcome once for somebody who skips, and then the grade, not both at once', () => {
  draw('open')
  at('#/run')
  fireEvent.click(button('Play the World Championship'))
  act(() => { vi.advanceTimersByTime(1500) })
  heard.length = 0
  fireEvent.click(button('Skip'))
  expect(heard).toHaveLength(2)
  act(() => { vi.advanceTimersByTime(299) })
  expect(heard).toHaveLength(2)
  act(() => { vi.advanceTimersByTime(30_000) })
  expect(heard).toEqual(['hush', expect.toSatisfy((x: string) => OUTCOMES.includes(x)), 'grade'])
})

it('turns seven ratings and the grade, and is silent when the result is opened again', () => {
  draw('memory')
  at('#/run')
  fireEvent.click(button('Play the World Championship'))
  fireEvent.click(button('Skip'))
  heard.length = 0
  for (let ms = 0; ms < 6000; ms += 20) act(() => { vi.advanceTimersByTime(20) })
  expect(heard).toEqual([...Array<string>(7).fill('turn'), 'grade'])
  at('#/result')
  heard.length = 0
  act(() => { vi.advanceTimersByTime(10_000) })
  expect(heard).toEqual([])
})

it('takes no sound along to Home, from the matches or from the result', () => {
  draw('memory')
  at('#/run')
  fireEvent.click(button('Play the World Championship'))
  act(() => { vi.advanceTimersByTime(1500) })
  heard.length = 0
  leaveTo('#/')
  expect(document.querySelector('.home')).toBeTruthy()
  expect(heard).toEqual(['hush'])
  act(() => { vi.advanceTimersByTime(60_000) })
  expect(heard).toEqual(['hush'])

  leaveTo('#/run')
  fireEvent.click(button('Play the World Championship'))
  fireEvent.click(button('Skip'))
  act(() => { vi.advanceTimersByTime(1000) })
  heard.length = 0
  leaveTo('#/')
  expect(document.querySelector('.home')).toBeTruthy()
  expect(heard).toEqual(['hush'])
  act(() => { vi.advanceTimersByTime(60_000) })
  expect(heard).toEqual(['hush'])
})

it('has its button on the line-up, in the matches and on the result, and there it does nothing else', () => {
  draw('memory')
  at('#/run')
  const press = (on: boolean) => {
    const sound = button('Sound')
    // With the keyboard, because two quick taps in one place would count as one.
    fireEvent.keyDown(sound, { key: 'Enter' })
    fireEvent.click(sound)
    expect(sound.getAttribute('aria-pressed')).toBe(String(on))
    expect(saved().sound !== false).toBe(on)
  }
  press(false)
  expect(document.querySelector('.lineup')).toBeTruthy()
  press(true)
  fireEvent.click(button('Play the World Championship'))
  const rows = () => document.querySelector('.run-list')!.innerHTML
  const before = rows()
  press(false)
  press(true)
  expect(rows()).toBe(before)
  fireEvent.click(button('Skip'))
  for (let ms = 0; ms < 1400; ms += 50) act(() => { vi.advanceTimersByTime(50) })
  expect(turned()).toBe(2)
  // The ratings go on turning over one by one.
  press(false)
  expect(turned()).toBe(2)
  press(true)
  expect(turned()).toBe(2)
  act(() => { vi.advanceTimersByTime(450) })
  expect(turned()).toBe(3)
  // Any other tap shows them all.
  fireEvent.click(document.body, { detail: 1 })
  expect(turned()).toBe(7)
})

describe('the spin', () => {
  const svg = SVGElement.prototype as unknown as Record<string, () => number>
  beforeEach(() => { svg.getTotalLength = () => 40; svg.getComputedTextLength = () => 5 })
  afterEach(() => { cleanup(); vi.restoreAllMocks(); delete svg.getTotalLength; delete svg.getComputedTextLength })
  const ms = (n: number) => { for (let i = 0; i < n; i += 10) act(() => { vi.advanceTimersByTime(10) }) }
  const turning = () => !!document.querySelector('.is-spinning')
  const free = (): Draft => saved().drafts.free
  /** Opens a draft nobody has picked in yet, which spins at once. */
  const spin = (legends: boolean, fits: (d: Draft) => boolean = () => true) => {
    const mode = { kind: 'nation', pool: 'alltime', style: 'memory' } as const
    const draft = Array.from({ length: 400 }, (_, i) => newDraft(mode, `heard:${i}`, data)).find((d) => (d.spin.era === 'legends') === legends && fits(d))!
    localStorage.setItem('perfect-seven', JSON.stringify({ v: 1, drafts: { free: draft } }))
    reload()
    heard.length = felt.length = told.length = 0
    at('#/draft')
    expect(turning()).toBe(true)
    return reelTo(draft.spin, mode, wordsOf(current()), 'first', undefined, draft)
  }
  const place = () => {
    fireEvent.click(document.querySelector<HTMLElement>('.players button.row')!)
    fireEvent.click(document.querySelector<HTMLElement>('.confirm .btn-main')!)
  }
  const LANDINGS = ['land', 'legend']
  const many = (name: string) => heard.filter((x) => x === name).length

  it.each([false, true])('ticks for every name that runs past, clicks for the team and the decades, and lands once (legends: %s)', (legends) => {
    const reel = spin(legends)
    ms(lasts(reel) + SPARE + 1000)
    // The first name stands there from the start, and the one behind the team never arrives.
    const names = reel.passing.length - 1
    expect(names).toBe(5)
    expect(heard).toEqual([...Array<string>(names).fill('tick'), ...Array<string>(reel.stops.length - 1).fill('click'), legends ? 'legend' : 'land'])
    // The hand feels the clicks only, and each of them once.
    expect(felt).toEqual([...Array<string>(reel.stops.length - 1).fill('light'), legends ? 'medium' : 'light'])
  })

  it('goes on from the team before after a pick', () => {
    ms(lasts(spin(false)) + 100)
    heard.length = felt.length = 0
    place()
    // One for choosing him, one for placing him.
    expect(heard).toEqual(['pick', 'place'])
    expect(felt).toHaveLength(2)
    ms(5000)
    expect(many('tick')).toBe(3)
    expect(heard.filter((x) => LANDINGS.includes(x))).toHaveLength(1)
  })

  it('has no names to tick for when only the decade is new', () => {
    ms(lasts(spin(false, (d) => canReroll(d, 'era', data))) + 100)
    const before = free().spin
    heard.length = 0
    fireEvent.click([...document.querySelectorAll<HTMLButtonElement>('.reroll')].at(-1)!)
    expect(free().spin).toMatchObject({ teamId: before.teamId })
    expect(free().spin.era).not.toBe(before.era)
    ms(5000)
    expect(many('tick')).toBe(0)
    expect(heard.filter((x) => LANDINGS.includes(x))).toHaveLength(1)
  })

  it('lands once at whatever moment it is cut short, and says no more', () => {
    for (const legends of [false, true]) {
      for (let when = 0; when < 4300; when += 390) {
        spin(legends)
        ms(when)
        if (!turning()) { expect(when).toBeGreaterThan(3000); break }
        const before = heard.filter((x) => x === 'tick' || x === 'click')
        fireEvent.click(document.body)
        expect(turning()).toBe(false)
        ms(6000)
        expect(heard.filter((x) => LANDINGS.includes(x)), `at ${when}`).toEqual([legends ? 'legend' : 'land'])
        expect(heard.filter((x) => x === 'tick' || x === 'click'), `at ${when}`).toEqual(before)
        expect(felt.filter((x) => x === 'medium')).toHaveLength(legends ? 1 : 0)
        cleanup()
      }
    }
  })

  it('lands once in a tab that draws nothing, and with reduced motion', () => {
    vi.spyOn(window, 'requestAnimationFrame').mockReturnValue(0)
    ms(lasts(spin(false)) + SPARE + 1000)
    expect(heard).toEqual(['land'])
    expect(felt).toEqual(['light'])
    vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener() {}, removeEventListener() {} }))
    ms(100)
    heard.length = felt.length = 0
    place()
    ms(5000)
    vi.unstubAllGlobals()
    expect(heard.filter((x) => x !== 'pick')).toEqual(['place', expect.toSatisfy((x: string) => LANDINGS.includes(x))])
  })

  it('is over when you leave in the middle of it', () => {
    spin(false)
    ms(900)
    expect(many('tick')).toBeGreaterThan(0)
    act(() => { location.hash = '#/'; window.dispatchEvent(new HashChangeEvent('hashchange')) })
    expect(document.querySelector('.home')).toBeTruthy()
    const left = heard.length
    expect(heard.at(-1)).toBe('hush')
    // Home has a spin of its own, which runs the same way and is silent.
    ms(8000)
    expect(heard).toHaveLength(left)
    expect(felt).toEqual([])
  })

  /** A whole Real Baller draft with the same taps, and the result until just before the grade: everything there is to hear and to feel. */
  const game = () => {
    spin(false)
    const since = Date.now()
    ms(5500)
    while (location.hash === '#/draft') {
      place()
      ms(5500)
    }
    const { picks } = saved().finished.free.draft as Draft
    const { rating, run } = saved().finished.free
    const draft = told.map(({ at, ...x }) => ({ ...x, at: at - since }))
    const hand = [...felt]
    fireEvent.click(button('Play the World Championship'))
    fireEvent.click(button('Skip'))
    told.length = felt.length = 0
    const opened = Date.now()
    ms(6000)
    const result = told.map(({ at, ...x }) => ({ ...x, at: at - opened }))
    return { picks, rating, run, draft, hand, result }
  }

  it('gives no rating away in Real Baller: the same taps sound the same, whoever is good', () => {
    const real = game()
    const ratings = data.cards.map((c) => c.ovr)
    cleanup()
    localStorage.clear()
    try {
      // Now the best are the worst.
      data.cards.forEach((c) => { c.ovr = 160 - c.ovr })
      const turnedRound = game()
      expect(turnedRound.picks).toEqual(real.picks)
      expect(turnedRound.rating.players).not.toEqual(real.rating.players)
      expect(real.draft.filter((x) => x.name === 'pick')).toHaveLength(7)
      expect(real.draft.filter((x) => LANDINGS.includes(x.name))).toHaveLength(7)
      expect(turnedRound.draft).toEqual(real.draft)
      expect(turnedRound.hand).toEqual(real.hand)
      // The ratings turn over with seven notes that only go up, at the same moments. The grade at the end is what may differ.
      expect(real.result.map((x) => x.name)).toEqual([...Array<string>(7).fill('turn'), 'grade'])
      expect(turnedRound.result.slice(0, 7)).toEqual(real.result.slice(0, 7))
      expect(turnedRound.result[7]!.at).toBe(real.result[7]!.at)
    } finally {
      data.cards.forEach((c, i) => { c.ovr = ratings[i]! })
    }
  })

  it('still lets the sound be switched off when the wheel stops under the finger', () => {
    spin(false)
    ms(3000)
    expect(turning()).toBe(true)
    fireEvent.pointerDown(button('Sound'))
    ms(3000)
    expect(turning()).toBe(false)
    fireEvent.click(button('Sound'), { detail: 1, clientX: 360, clientY: 40 })
    expect(saved().sound).toBe(false)
    fireEvent.click(button('Sound'))
    expect(saved().sound).not.toBe(false)
  })

  it('goes on when the sound is switched off or on', () => {
    const { spin: before } = (spin(false), free())
    ms(700)
    fireEvent.click(button('Sound'), { detail: 1 })
    expect(turning()).toBe(true)
    expect(saved().sound).toBe(false)
    ms(5000)
    expect(turning()).toBe(false)
    expect(free().spin).toEqual(before)
    fireEvent.click(button('Sound'), { detail: 1 })
  })
})
