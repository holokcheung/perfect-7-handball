/**
 * Every number that decides how good a seven is and how hard the game is. Change them here, with `npm run balance`
 * open and the targets in docs/DESIGN.md next to it. How strong the opponents are is data: data/wc.json, data/league.json.
 */
import type { Grade, Kind, LineKey, Pool, Pos } from './types'

// How hard the game is. Start here.

/**
 * Hidden rating points your seven gets in matches, on top of the overall it shows. Your seven are always fit and always
 * start, while real teams rotate and lose players, most of all over a long season. Lower is harder.
 */
export const EDGE: Record<Kind, number> = { nation: 2.5, club: 6 }
/** Luck in a match: the spread of the goal difference between equal teams. It makes 9 to 10% of their matches draws. */
export const LUCK = 4.2
/** Goals a rating point is worth in an even match. The gap at which that has halved. */
export const GAP = { goals: 0.85, halved: 40 }
/** Goals of home advantage. */
export const HOME = 1

// The draft

export const REROLLS: Record<Pool, { team: number; era: number }> = { alltime: { team: 1, era: 1 }, now: { team: 2, era: 0 } }
/**
 * Tickets in the draw for a team with a star: somebody rated `STAR` or better in the squads of the mode. Every other team
 * has one, so the small countries all come up, but seven spins still mostly bring players people want. Clubs are drawn evenly.
 */
export const TICKETS: Record<Kind, number> = { nation: 4, club: 1 }
export const STAR = 86
/**
 * Has as many tickets as a team with a star, without one. The game is made in Hong Kong, and people there should meet their
 * own team: with one ticket it was the first spin in 0.8% of all-time drafts. docs/DESIGN.md says so too.
 */
export const OURS = ['HKG']
/** Chance that a spin in an all-time draft lands on the legends. */
export const LEGENDS = 1 / 8
/**
 * Coins for seven players in budget mode. With 100 the best player of a spin was affordable in 81 to 97% of spins, so the
 * coins hardly mattered. With 70, someone who always buys the best is stopped about four times in ten in all-time drafts.
 */
export const COINS = 70
/**
 * Price in coins. A 98 costs 36, a 90 costs 16, an 85 costs 9 and an 80 costs 5: a star or four good starters. The app
 * reads prices from the data. The script that writes them can't import this file, so scripts/build-data.mjs has the same
 * formula and src/data/game.test.ts compares the two.
 */
export const price = (ovr: number) => Math.max(1, Math.round(1.5 + 34.5 * Math.pow(Math.max(0, ovr - 62) / 36, 3.5)))

// The team rating

/** Share of each position in the overall. */
export const WEIGHT: Record<Pos, number> = { GK: 0.2, CB: 0.17, LB: 0.15, RB: 0.15, PV: 0.13, LW: 0.1, RW: 0.1 }
/** Points off a player's overall. */
export const OUT_OF_POSITION = 2
export const WRONG_HAND = 1
/** Bonus for each pair who played together, and the most it can add up to. */
export const TOGETHER = 0.4
export const TOGETHER_MAX = 1.2

/** What the five team lines are made of. Defence takes the three best defenders among the backs and the pivot. */
export const GOALKEEPING = { saves: 0.9, outlet: 0.1 }
export const DEFENCE = [0.4, 0.35, 0.25] as const
export const ATTACK = { LB: 0.23, RB: 0.23, CB: 0.17, PV: 0.15, LW: 0.11, RW: 0.11 }
export const PLAYMAKING = { CB: 0.5, LB: 0.2, RB: 0.2, PV: 0.1 }
/** The goalkeeper counts with his outlet passes. */
export const PACE = { LW: 0.25, RW: 0.25, LB: 0.11, RB: 0.11, CB: 0.13, GK: 0.15 }

/** Below these a line costs you. */
export const THRESHOLD: Record<LineKey, number> = { goalkeeping: 86, defence: 85, attack: 85, playmaking: 80, pace: 81 }
/** Points lost for a line that falls `by` short: gentle at first, then steeper. */
export const shortfall = (by: number) => (by > 0 ? 0.15 * by + 0.006 * by * by : 0)

/** Lowest overall for each grade. Anything less is a D. */
export const GRADES: [number, Grade][] = [[94, 'S'], [91, 'A+'], [88, 'A'], [85, 'B+'], [82, 'B'], [78, 'C+'], [73, 'C']]

// What scores look like. These hardly change who wins.

/** Goals in a match, both teams together, and how much that varies. */
export const GOALS = 59
export const GOALS_SPREAD = 5
/** No team scores less. */
export const FEWEST = 12
/** Chance to score a seven-metre throw in a shoot-out. */
export const SEVEN_METRES = 0.76
