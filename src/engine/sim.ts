import { gauss, type Rng } from './rng'
import { FEWEST, GAP, GOALS, GOALS_SPREAD, HOME, LUCK, SEVEN_METRES } from './tuning'

/** Someone who plays matches: an opponent, or you. */
export interface Side {
  id: string
  name: string
  short: string
  strength: number
}

export const YOU = { id: 'you', name: '', short: '' }

export interface Score {
  a: number
  b: number
  decidedBy?: 'extra-time' | 'shoot-out'
  /** The goals both had after 60 minutes, and after 70 before a shoot-out. */
  level?: number[]
}

/** Expected goal difference. A rating point is worth less in a mismatch than in an even match. */
export function expected(gap: number): number {
  return (GAP.goals * gap) / (1 + Math.abs(gap) / GAP.halved)
}

/** One match. In a knockout match extra-time and shoot-out goals are part of the score, as in official results. */
export function simulate(a: Side, b: Side, rng: Rng, { home = false, knockout = false } = {}): Score {
  const lead = expected(a.strength - b.strength) + (home ? HOME : 0)
  const diff = lead + LUCK * gauss(rng)
  const goals = GOALS + GOALS_SPREAD * gauss(rng)
  const score: Score = { a: Math.max(FEWEST, Math.round((goals + diff) / 2)), b: Math.max(FEWEST, Math.round((goals - diff) / 2)) }
  if (!knockout || score.a !== score.b) return score

  score.level = [score.a]
  // Extra time is ten minutes, a sixth of a match.
  const extraDiff = lead / 6 + (LUCK / 2.45) * gauss(rng)
  const extraGoals = GOALS / 6 + 2 * gauss(rng)
  score.a += Math.max(1, Math.round((extraGoals + extraDiff) / 2))
  score.b += Math.max(1, Math.round((extraGoals - extraDiff) / 2))
  score.decidedBy = 'extra-time'
  if (score.a !== score.b) return score

  // Five throws each, stopping once it's decided, then one each until somebody misses.
  score.decidedBy = 'shoot-out'
  score.level.push(score.a)
  let x = 0
  let y = 0
  for (let taken = 1; ; taken++) {
    const left = Math.max(0, 5 - taken)
    if (rng() < SEVEN_METRES) x++
    if (x > y + left + 1 || y > x + left) break
    if (rng() < SEVEN_METRES) y++
    if (Math.abs(x - y) > left) break
  }
  score.a += x
  score.b += y
  return score
}
