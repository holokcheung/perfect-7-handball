import type { Match, Run } from '../engine/types'
import { haptic } from '../native'
import { mood } from './mood'
import { cue, play, type How, type Sound } from './sound'
import { hangFor, held, type Beat, type Goals } from './matchTempo'

/* What the matches sound like. Nothing here waits for anything or changes anything: it is told what the eye sees. */

const SIZE: Partial<Record<Match['stage'], How['size']>> = { group: 1, main: 2, quarter: 3, semi: 4 }
/** The rounds that begin with a whistle. */
const WHISTLED: readonly Match['stage'][] = ['quarter', 'semi', 'bronze', 'final']
/** A ball every so many goals, and at most one in so many milliseconds. */
const GOALS = { climb: 5, extra: 2 }
const APART = 110

const theirs = (soft: number): How => ({ step: -3, soft: 3 + soft })

/** Only a goal that decides can be heard: the one that was missing. */
const lastGoal = (m: Match): How | undefined => (hangFor(Math.abs(m.us - m.them), 1) ? (held(m)[0] < m.us ? {} : theirs(0)) : undefined)

/** How it ended, for the ear. Skipping and waiting end with the same sound. Second and third in a league get a hand, the rest silence. */
export function outcome(run: Run): [Sound, How?] | null {
  if (run.perfect) return ['perfect']
  const now = mood(run)
  if (now === 'won') return ['cup']
  if (now === 'out') return ['groan', { size: 4 }]
  if (run.finish === 'silver') return ['cheer', { size: 2 }]
  if (run.finish === 'bronze') return ['cheer', { size: 4 }]
  return run.place !== undefined && run.place <= 3 ? ['cheer', { size: 1 }] : null
}

/** The lights change, or somebody didn't want to wait for it. */
export function finale(run: Run) {
  const now = mood(run)
  haptic(now === 'won' || now === 'perfect' ? 'win' : now === 'out' ? 'loss' : 'medium')
  const last = outcome(run)
  if (last) play(...last)
}

/** Follows one run from beat to beat. */
export function listener(run: Run) {
  let bounces = 0
  let bounced = -Infinity
  let score: Goals = [0, 0]

  const landing = (m: Match, last: boolean) => {
    if (run.kind === 'club') return play('bounce', { W: {}, D: { step: -3 }, L: { step: -6, soft: 3 } }[m.result])
    const goal = lastGoal(m)
    if (goal) play('goal', goal)
    // Nobody cheers a draw, and after the last match the horn comes first.
    if (last || m.result === 'D') return haptic('light')
    cue(m.result === 'W' ? 'cheer' : 'groan', { size: SIZE[m.stage] })
  }

  return {
    begin(beat: Beat) {
      const m = run.matches[beat.match]!
      bounces = 0
      score = beat.from
      if (beat.phase === 'enter' ? WHISTLED.includes(m.stage) : beat.phase === 'clock60' || beat.phase === 'clock70') play('whistle')
      if (beat.phase === 'stand' || beat.phase === 'end') landing(m, beat.phase === 'end')
      if (beat.phase === 'horn') play('horn')
    },
    /** The score on the screen while it moves. */
    score({ phase, from }: Beat, now: Goals) {
      if (phase === 'throws') {
        if (now[0] > score[0]) play('goal', { soft: 4 })
        else if (now[1] > score[1]) play('goal', theirs(4))
      } else if (phase === 'climb' || phase === 'extra') {
        const due = Math.floor((now[0] + now[1] - from[0] - from[1]) / GOALS[phase])
        const at = performance.now()
        if (due > bounces && at - bounced >= APART) {
          play('bounce', { step: due % 2 ? 1 : -1 })
          bounces = due
          bounced = at
        }
      }
      score = now
    },
  }
}
