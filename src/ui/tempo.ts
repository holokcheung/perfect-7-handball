import type { Kind } from '../engine/types'

/*
 * How long the spin and the result take, in milliseconds. The matches are in matchTempo.ts, and the seven walking out in
 * styles.css, because they need no timer. A tap ends every one of these waits, and with reduced motion there are none.
 */

/** Why the wheels turn: a new draft, a player was picked, one of the two rerolls, or the example on Home. */
export type Turn = 'first' | 'picked' | 'team' | 'era' | 'example'

interface Beat {
  /** Before anything moves. After a pick the disc drops in first, and that has to be seen. */
  before: number
  /** How many names run past before the one that stays, without the team they had until now. Clubs have longer names. */
  names: Record<Kind, number>
  run: number
  /** How long the team stands there with nothing but its name. When only the decade changes: with the decade it had. */
  team: number
  /** A decade it isn't. 0: the wheel goes straight to the right one. */
  wrong: number
  /** The right decade, until the list comes. */
  right: number
  /** The same two for a spin that turns out to be legends. */
  legends: { wrong: number; right: number }
  /** Today's squads have no decades: how long the team stands before the list comes. */
  today: number
}

const none = { nation: 0, club: 0 }

/** The spin. The first one of a draft and one that brings legends take the longest, a new decade is over soonest. */
export const SPIN: Record<Turn, Beat> = {
  first: { before: 300, names: { nation: 6, club: 4 }, run: 2000, team: 300, wrong: 280, right: 500, legends: { wrong: 700, right: 1000 }, today: 600 },
  picked: { before: 400, names: { nation: 3, club: 2 }, run: 1300, team: 260, wrong: 240, right: 420, legends: { wrong: 700, right: 900 }, today: 500 },
  // The decade stays, so nobody has to wait for it.
  team: { before: 0, names: { nation: 3, club: 2 }, run: 1300, team: 260, wrong: 0, right: 420, legends: { wrong: 0, right: 420 }, today: 500 },
  era: { before: 0, names: none, run: 0, team: 300, wrong: 300, right: 480, legends: { wrong: 0, right: 480 }, today: 0 },
  // No list comes after it, so it has nothing to wait for at the end.
  example: { before: 500, names: { nation: 6, club: 4 }, run: 2000, team: 300, wrong: 280, right: 0, legends: { wrong: 0, right: 0 }, today: 0 },
}

/**
 * A hidden tab draws nothing, so there a timer ends the spin instead. It comes this much later than the animation would,
 * because a busy phone may start late, and then the timer would take the last look at the decade away.
 */
export const SPARE = 500

/** After Real Baller the ratings turn over one by one, the worst first. What to wait before each of the seven, and before the grade. */
export const REVEAL = [900, 450, 450, 450, 450, 450, 700, 900]
/** Where nothing turns over, the grade is stamped this long after the result has opened. The eye has to find it first. */
export const STAMP = 300
