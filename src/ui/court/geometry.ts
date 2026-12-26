import type { Pos } from '../../engine/types'

/*
 * One half of a handball court, in metres. The goal line is y = 0 and the goal is at the top.
 * x runs from the left sideline (0) to the right one (20). The posts stand at 8.5 and 11.5.
 */
export const WIDTH = 20
export const HALF = 20
export const POST_L = 8.5
export const POST_R = 11.5

/** Where the 9 m arc meets the sidelines, since it is wider than the court. */
const nineY = Math.sqrt(9 * 9 - POST_L * POST_L)

/** Quarter circle, straight 3 m piece, quarter circle. */
export const GOAL_AREA = `M${POST_L - 6} 0A6 6 0 0 0 ${POST_L} 6H${POST_R}A6 6 0 0 0 ${POST_R + 6} 0`
export const NINE = `M0 ${nineY.toFixed(3)}A9 9 0 0 0 ${POST_L} 9H${POST_R}A9 9 0 0 0 ${WIDTH} ${nineY.toFixed(3)}`
export const OUTLINE = `M0 0H${WIDTH}V${HALF * 2}H0Z`
export const HALFWAY = `M0 ${HALF}H${WIDTH}`
/** Throw-off zone, 4 m across. */
export const CENTRE = `M8 ${HALF}A2 2 0 0 0 12 ${HALF}A2 2 0 0 0 8 ${HALF}`
export const SEVEN = 'M9.5 7H10.5'
export const FOUR = 'M9.925 4H10.075'
/** Substitution line, 4.5 m from halfway. */
export const SUBS = `M-0.15 ${HALF - 4.5}H0.15M19.85 ${HALF - 4.5}H20.15`

/** Net behind the goal line, 1 m deep. */
export const NET = [
  `M${POST_L} 0L${POST_L + 0.2} -1H${POST_R - 0.2}L${POST_R} 0`,
  ...[1, 2, 3, 4, 5, 6, 7].map((i) => {
    const top = POST_L + 0.2 + ((POST_R - POST_L - 0.4) * i) / 8
    return `M${POST_L + (3 * i) / 8} 0L${top.toFixed(3)} -1`
  }),
  `M${POST_L + 0.07} -0.35H${POST_R - 0.07}M${POST_L + 0.13} -0.68H${POST_R - 0.13}`,
].join('')

/** Lines are drawn wider than the real 5 cm so they hold up on a phone. */
export const LINE = 0.13

/**
 * Where each position stands in attack. The wings are far enough down that disc and name stay clear of the 6 m line, and that
 * a long name has room: the line curves away from the sideline there.
 */
export const SPOT: Record<Pos, { x: number; y: number }> = {
  GK: { x: 10, y: 1.5 },
  LW: { x: 1.65, y: 3.4 },
  RW: { x: 18.35, y: 3.4 },
  PV: { x: 12.9, y: 5.83 },
  LB: { x: 3.4, y: 9.9 },
  RB: { x: 16.6, y: 9.9 },
  CB: { x: 10, y: 11.4 },
}
