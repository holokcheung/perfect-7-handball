import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Match, Run } from '../engine/types'

const heard = vi.hoisted(() => [] as [number, string, object | undefined][])
vi.mock('./sound', () => {
  const play = (name: string, how?: object) => { heard.push([Date.now(), name, how]) }
  return { play, cue: play, hush: () => play('hush') }
})
const haptics = vi.hoisted(() => [] as string[])
vi.mock('../native', () => ({ haptic: (x: string) => { haptics.push(x) } }))

const { finale, listener, outcome } = await import('./matchSounds')
const { perform } = await import('./perform')
const { beats, END, HORN, hurried, scoreAt } = await import('./matchTempo')

const cup = (finish: Run['finish'], ...matches: Partial<Match>[]) => {
  const all = matches.map((m, i) => { const x = { n: i + 1, stage: 'group', us: 30, them: 25, ...m }; return { ...x, result: x.us > x.them ? 'W' : x.us < x.them ? 'L' : 'D' } })
  const count = (r: string) => all.filter((m) => m.result === r).length
  return { kind: 'nation', finish, perfect: false, matches: all, tables: [], w: count('W'), d: count('D'), l: count('L') } as unknown as Run
}
/** Plays a run the way RunScreen does. */
function watch(run: Run) {
  const show = beats(run)
  const ear = listener(run)
  return perform(show, {
    see: (at, part) => { const beat = show[at]; if (beat && part) ear.score(beat, scoreAt(beat, part, run.matches[beat.match]!.stage)) },
    begin: ear.begin,
    over: () => finale(run),
  })
}
const names = () => heard.map((x) => x[1])

beforeEach(() => { heard.length = 0; haptics.length = 0; vi.useFakeTimers({ now: 0 }) })
afterEach(() => { vi.useRealTimers() })

describe('what a World Championship sounds like', () => {
  const run = cup('silver', {}, { us: 28, them: 28 }, { stage: 'semi', us: 31, them: 30 }, { stage: 'final', us: 29, them: 30 })

  it('has a whistle for the big matches, a goal that decides, and the outcome once with the lights', () => {
    watch(run)
    vi.runAllTimers()
    expect(names().filter((n) => n !== 'bounce')).toEqual(['cheer', 'goal', 'whistle', 'goal', 'cheer', 'whistle', 'goal', 'horn', 'cheer'])
    const at = (name: string, i = 0) => heard.filter((x) => x[1] === name).at(i)![0]
    expect(at('horn') - at('goal', -1)).toBe(HORN)
    expect(at('cheer', -1) - at('goal', -1)).toBe(END)
    // Their goal is lower. Whose it was in a draw takes turns, and says nothing.
    expect(heard.filter((x) => x[1] === 'goal').map((x) => x[2])).toEqual([{ step: -3, soft: 3 }, {}, { step: -3, soft: 3 }])
  })

  it('has a ball on the floor while the goals go up, never in a rattle', () => {
    watch(run)
    vi.runAllTimers()
    const balls = heard.filter((x) => x[1] === 'bounce').map((x) => x[0])
    expect(balls.length).toBeGreaterThan(8)
    balls.slice(1).forEach((t, i) => expect(t - balls[i]!).toBeGreaterThanOrEqual(110))
  })

  it('sounds the same until a score lands, whoever wins', () => {
    const until = (r: Run) => {
      heard.length = 0
      vi.setSystemTime(0)
      watch(r)
      vi.runAllTimers()
      return JSON.stringify(heard.slice(0, heard.findIndex((x) => x[1] === 'goal')))
    }
    expect(until(cup('champion', { stage: 'final', us: 31, them: 30 }))).toBe(until(cup('silver', { stage: 'final', us: 30, them: 31 })))
  })

  it('doesn\'t make up for what somebody jumped over, and stops with the screen', () => {
    const show = beats(run)
    const { jump, stop } = watch(run)
    vi.advanceTimersByTime(500)
    heard.length = 0
    jump((at) => hurried(show, at, run))
    expect(names()).toEqual(['cheer'])
    stop()
    vi.runAllTimers()
    expect(names()).toEqual(['cheer'])
  })
})

it('hears a season as one ball after the other', () => {
  const run = { ...cup('league', ...Array.from({ length: 34 }, (_, i) => ({ us: i === 3 ? 20 : i === 9 ? 25 : 30 }))), kind: 'club', place: 1 } as Run
  watch(run)
  vi.runAllTimers()
  expect(names()).toEqual([...Array<string>(34).fill('bounce'), 'horn', 'cup'])
  expect(heard[3]![2]).toEqual({ step: -6, soft: 3 })
  expect(heard[9]![2]).toEqual({ step: -3 })
})

it('ends with a sound and a tap of the phone that fit how it ended', () => {
  const league = (place: number) => ({ ...cup('league', {}, { us: 20 }), kind: 'club', place }) as Run
  expect(outcome({ ...cup('champion', {}), perfect: true } as Run)).toEqual(['perfect'])
  expect(outcome(cup('champion', {}, { us: 25 }))).toEqual(['cup'])
  expect(outcome(cup('bronze', {}, { us: 20 }))).toEqual(['cheer', { size: 4 }])
  expect(outcome(cup('group', { us: 20 }, {}))).toEqual(['groan', { size: 4 }])
  expect(outcome(league(1))).toEqual(['cup'])
  expect(outcome(league(3))).toEqual(['cheer', { size: 1 }])
  expect(outcome(league(9))).toBeNull()
  for (const run of [cup('champion', {}, { us: 25 }), cup('group', { us: 20 }), league(9)]) finale(run)
  expect(haptics).toEqual(['win', 'loss', 'medium'])
})
