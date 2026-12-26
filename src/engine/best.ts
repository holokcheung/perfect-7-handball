import type { Finish, Mode, Run } from './types'

const FINISHES: Finish[] = ['group', 'main-round', 'quarter-final', 'fourth', 'bronze', 'silver', 'champion']

/** Where the best result of a mode is stored. Every daily draw has its own. */
export function bestKey(mode: Mode): string {
  return mode.daily ? `daily:${mode.daily}` : `best:${mode.kind}:${mode.pool}:${mode.style}`
}

/** Positive when a is better. How far you got comes first (for clubs: points, then place), then wins, then goals. */
export function compareRuns(a: Run, b: Run): number {
  const points = (r: Run) => 2 * r.w + r.d
  const goals = (r: Run) => r.matches.reduce((sum, m) => sum + m.us - m.them, 0)
  return (
    Number(a.perfect) - Number(b.perfect) ||
    FINISHES.indexOf(a.finish) - FINISHES.indexOf(b.finish) ||
    (a.kind === 'club' ? points(a) - points(b) || (b.place ?? 0) - (a.place ?? 0) : 0) ||
    a.w - b.w ||
    b.l - a.l ||
    goals(a) - goals(b)
  )
}
