import type { Match, Run, Stage } from '../engine/types'

/*
 * How fast the matches come in. All times in milliseconds, all of them here; the spin and the result are in tempo.ts. Up to
 * the moment a score lands they only know the round, the margin and extra time: never who won, and never that this is the
 * last match. Otherwise the wait would tell.
 */

interface Tempo {
  /** Flag and name are laid down. */
  enter: number
  /** The score goes up. */
  climb: number
  /** The last goal of a close match is missing. */
  hang: number
  /** A breath with the result. */
  stand: number
  /** The clock stands at 60:00 or 70:00 and the score is level. */
  clock?: number
  extra?: number
}
export const TEMPO: Record<Exclude<Stage, 'league'>, Tempo> = {
  group: { enter: 400, climb: 450, hang: 450, stand: 450 },
  main: { enter: 450, climb: 550, hang: 550, stand: 500 },
  quarter: { enter: 600, climb: 900, hang: 800, stand: 650, clock: 700, extra: 900 },
  semi: { enter: 700, climb: 1200, hang: 1000, stand: 750, clock: 800, extra: 1000 },
  bronze: { enter: 600, climb: 1000, hang: 800, stand: 650, clock: 700, extra: 900 },
  final: { enter: 900, climb: 2600, hang: 1300, stand: 750, clock: 900, extra: 1200 },
}
/** The very first match shows how it goes: who it is against, the goals, how it ended. The others in the group are quicker. */
export const FIRST: Tempo = { enter: 550, climb: 750, hang: 450, stand: 500 }
/** Before the first match everything is only outlined. */
export const LEAD = 400
/** After the last one the score can be read before the lights change. The horn comes a moment into it. */
export const END = 750
export const HORN = 150
/** So long after the lights went out a switch falls. */
export const DARK = 500
/** One goal of a shoot-out, and all of them together at most. */
export const THROW = 280
export const THROWS = 2000
/** How long a result stands that somebody was in a hurry for. */
export const HURRIED = 250

/** A season has no climbing scores. Its rhythm is in the pauses before each result. */
export const SEASON = {
  each: 220,
  /** Longer after a draw or a defeat, so that the eye catches it. Not for ever: a bad season isn't rubbed in. */
  stain: 160,
  stains: 6,
  half: 200,
  /** Before the last matches, and before the last ones of a season in which everything has been won so far. */
  last: [350, 500, 800],
  unbeaten: [400, 500, 650, 850, 1200],
}

/** Margin 0 or 1: all of it. Margin 2: 60 per cent. 3 or more: none, the climb ends on the final score. */
export const hangFor = (margin: number, hang: number) => (margin < 2 ? hang : margin === 2 ? Math.round(hang * 0.6) : 0)

export type Phase = 'lead' | 'enter' | 'climb' | 'clock60' | 'extra' | 'clock70' | 'throws' | 'hang' | 'stand' | 'end' | 'horn'
export type Goals = readonly [us: number, them: number]
/** One stretch of the show. The score goes from `from` to `to`. A match has landed when its 'stand' or 'end' begins. */
export interface Beat {
  /** Which match, from 0. */
  match: number
  phase: Phase
  ms: number
  from: Goals
  to: Goals
}

/** The score with the last goal missing. Whose goal it was in a draw doesn't matter, so they take turns. */
export const held = ({ us, them, result, n }: Match): Goals => ((result === 'D' ? n % 2 : result === 'W') ? [us - 1, them] : [us, them - 1])

function cupMatch(m: Match, match: number, last: boolean): Beat[] {
  const out: Beat[] = []
  let at: Goals = [0, 0]
  const add = (phase: Phase, ms: number, to = at) => { if (ms > 0) out.push({ match, phase, ms, from: at, to }); at = to }
  const t = match ? TEMPO[m.stage as keyof typeof TEMPO] : FIRST
  const hang = hangFor(Math.abs(m.us - m.them), t.hang)
  const before = hang ? held(m) : ([m.us, m.them] as const)
  // A run saved before there was a `level` goes straight to its score.
  const [sixty, seventy] = m.level ?? []
  add('enter', t.enter)
  if (m.decidedBy && sixty !== undefined && t.clock && t.extra) {
    add('climb', t.climb, [sixty, sixty])
    add('clock60', t.clock)
    if (seventy === undefined) add('extra', t.extra, before)
    else {
      add('extra', t.extra, [seventy, seventy])
      add('clock70', t.clock)
      add('throws', Math.min(THROW * (before[0] + before[1] - 2 * seventy), THROWS), before)
    }
  } else add('climb', t.climb, before)
  add('hang', hang)
  at = [m.us, m.them]
  if (last) ending(add)
  else add('stand', t.stand)
  return out
}

const ending = (add: (phase: Phase, ms: number) => void) => { add('end', HORN); add('horn', END - HORN) }

function season({ matches }: Run): Beat[] {
  let stains = 0
  let won = true
  return matches.flatMap((m, match) => {
    const slow = won ? SEASON.unbeaten : SEASON.last
    const ms = slow[slow.length - (matches.length - match)] ?? SEASON.each
    won &&= m.result === 'W'
    const goals: Goals = [m.us, m.them]
    const out: Beat[] = []
    const add = (phase: Phase, x: number) => { out.push({ match, phase, ms: x, from: goals, to: goals }) }
    add('enter', ms)
    if (match === matches.length - 1) ending(add)
    else add('stand', (m.result !== 'W' && stains++ < SEASON.stains ? SEASON.stain : 0) + (match + 1 === matches.length / 2 ? SEASON.half : 0))
    return out
  })
}

/** The whole way from the big button to the lights. */
export const beats = (run: Run): Beat[] => [
  { match: 0, phase: 'lead', ms: LEAD, from: [0, 0], to: [0, 0] },
  ...(run.kind === 'club' ? season(run) : run.matches.flatMap((m, i) => cupMatch(m, i, i === run.matches.length - 1))),
]

export const landed = ({ phase }: Beat) => phase === 'stand' || phase === 'end' || phase === 'horn'

/** How many results are there. */
export const played = (beat: Beat) => (landed(beat) ? beat.match + 1 : beat.match)

/** The score while it moves. `part` is how far the beat has got, from 0 to 1. In the final the last goals come slower. */
export function scoreAt({ phase, from, to, match }: Beat, part: number, stage?: Stage): Goals {
  const us = to[0] - from[0]
  const them = to[1] - from[1]
  if (phase === 'throws') {
    // One goal after the other, the sides in turn until one of them has all of its own.
    const goals = Math.floor(part * (us + them) + 1e-6)
    const turn = (mine: number, theirs: number) => Math.min(mine, Math.max(Math.ceil(goals / 2), goals - theirs))
    const first = match % 2 ? turn(us, them) : turn(them, us)
    return match % 2 ? [from[0] + first, from[1] + goals - first] : [from[0] + goals - first, from[1] + first]
  }
  const p = 1 - (1 - part) ** (stage === 'final' ? 2 : 1.6)
  return [from[0] + Math.round(us * p), from[1] + Math.round(them * p)]
}

/** What the clock in the hall shows once a match goes on after 60 minutes. The last goal falls in the last minute. */
export function clockAt(show: readonly Beat[], at: number, part: number): string | undefined {
  const { phase, match } = show[at]!
  if (phase === 'clock60') return '60:00'
  if (phase === 'extra') return `${60 + Math.floor(9 * part)}:00`
  if (phase === 'clock70' || phase === 'throws') return '70:00'
  if (phase !== 'hang' || show[at - 1]?.match !== match) return
  const before = show[at - 1]!.phase
  return before === 'extra' ? '69:00' : before === 'throws' || before === 'clock70' ? '70:00' : undefined
}

/** Where a tap leads: to the result of the match that is on, or on to the next one. In a season to the next stop. */
export function hurried(show: readonly Beat[], at: number, run: Run): { at: number; ms?: number } {
  const beat = show[at]
  if (!beat || beat.phase === 'end' || beat.phase === 'horn') return { at: show.length }
  const lands = (match: number) => show.findIndex((b) => b.match === match && landed(b))
  if (run.kind === 'club') {
    const n = run.matches.length
    const stop = [n / 2, n - SEASON.unbeaten.length].find((x) => x > played(beat)) ?? played(beat) + 1
    return { at: lands(stop - 1) }
  }
  if (beat.phase === 'lead' || beat.phase === 'stand') return { at: at + 1 }
  const to = lands(beat.match)
  // After the last match the score is there to be read, however fast somebody was.
  return show[to]!.phase === 'end' ? { at: to } : { at: to, ms: HURRIED }
}
