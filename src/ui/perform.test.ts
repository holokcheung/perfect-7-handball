import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { perform } from './perform'
import type { Beat } from './matchTempo'

const show = Array.from({ length: 6 }, (_, match): Beat => ({ match, phase: match % 2 ? 'stand' : 'climb', ms: 300, from: [0, 0], to: match % 2 ? [0, 0] : [30, 28] }))
let clock = 0
beforeEach(() => { clock = 0; vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] }); vi.spyOn(performance, 'now').mockImplementation(() => clock) })
afterEach(() => { vi.restoreAllMocks(); vi.useRealTimers() })

/** Runs it with timers that come `late` milliseconds after their time. */
function run(late: number) {
  const seen: number[] = []
  let ends = 0
  perform(show, { see: (at, part) => { if (!part) seen.push(at) }, begin: () => {}, over: () => { ends++ } })
  for (let i = 0; i < 500 && vi.getTimerCount(); i++) {
    clock += late
    vi.advanceTimersToNextTimer()
  }
  return { seen, ends }
}

it('goes through every beat, also when the browser lets each timer wait for a second', () => {
  const { seen, ends } = run(1000)
  expect(seen).toEqual([0, 1, 2, 3, 4, 5, 6])
  expect(ends).toBe(1)
  // Each beat was as long as its late timer, and none was made up for.
  expect(clock).toBe(6 * 1000)
})

it('does not get longer and longer when timers are a little late', () => {
  // Here the clock runs with the timers.
  vi.restoreAllMocks()
  vi.useRealTimers()
  vi.useFakeTimers()
  const from = Date.now()
  let end = 0
  const real = globalThis.setTimeout
  vi.spyOn(globalThis, 'setTimeout').mockImplementation(((f: () => void, ms = 0) => real(f, ms + 30)) as typeof setTimeout)
  // A beat without a length passes the delay on.
  const gaps = show.flatMap((beat): Beat[] => [beat, { ...beat, ms: 0 }])
  perform(gaps, { see: () => {}, begin: () => {}, over: () => { end = Date.now() } })
  vi.runAllTimers()
  // Six beats of 300 ms, and only the last timer's delay is left over.
  expect(end - from).toBeGreaterThanOrEqual(1800)
  expect(end - from).toBeLessThan(1900)
})

it('leaves no timer behind', () => {
  const player = perform(show, { see: () => {}, begin: () => {}, over: () => {} })
  player.stop()
  expect(vi.getTimerCount()).toBe(0)
})
