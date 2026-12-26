/*
 * The club badges. They are our own drawings, not the clubs' crests: one shape for all of them, the goal area of a
 * handball court, in the club's two colours, with its short letters.
 *
 * Rules for a new club:
 * - Two clubs with the same colours need two patterns. A test checks it.
 * - Don't give a club the pattern of its real shirt or crest.
 * - No animals, stars, crowns, crosses, city arms, years or mottos.
 * - No half circle below the letters. It looks like a laughing mouth.
 */

/** Width and height of a badge. */
export const W = 40
export const H = 44
/** Straight on top like the goal line, then a quarter circle, a straight piece and a quarter circle. */
const R = 17
export const SHAPE = `M0 0H${W}V${H - R}A${R} ${R} 0 0 1 ${W - R} ${H}H${R}A${R} ${R} 0 0 1 0 ${H - R}Z`

/** What is painted in the second colour, from `t` down to the bottom. The letters stand above it. */
export const PATTERNS = {
  halves: (t) => `M20 ${t}H40V44H20Z`,
  split: (t) => `M40 ${t}V44H0Z`,
  stripes: (t) => `M8 ${t}H16V44H8ZM24 ${t}H32V44H24Z`,
  pale: (t) => `M13 ${t}H27V44H13Z`,
  sides: (t) => `M0 ${t}H10V44H0ZM30 ${t}H40V44H30Z`,
  hoops: (t, h) => `M0 ${t + h * 0.2}H40V${t + h * 0.4}H0ZM0 ${t + h * 0.6}H40V${t + h * 0.8}H0Z`,
  band: (t, h) => `M0 ${t + h * 0.28}H40V${t + h * 0.68}H0Z`,
  base: (t, h) => `M0 ${t + h * 0.46}H40V44H0Z`,
  sash: (t, h) => `M0 ${t}H9L40 ${t + h * 0.72}V44H31L0 ${t + h * 0.28}Z`,
  chevron: (t, h) => `M0 ${t}L20 ${t + h * 0.55}L40 ${t}V${t + h * 0.38}L20 ${t + h * 0.93}L0 ${t + h * 0.38}Z`,
  peak: (t, h) => `M0 ${t + h * 0.62}L20 ${t + h * 0.07}L40 ${t + h * 0.62}V${t + h}L20 ${t + h * 0.45}L0 ${t + h}Z`,
  wedge: (t) => `M0 44L20 ${t}L40 44Z`,
  funnel: (t) => `M0 ${t}H40L20 44Z`,
  quarters: (t, h) => `M20 ${t}H40V${t + h / 2}H20ZM0 ${t + h / 2}H20V44H0Z`,
  checks: (t, h) => [0, 1, 2, 3].flatMap((r) => [0, 1].map((c) => `M${c * 20 + (r % 2) * 10} ${t + (r * h) / 4}h10v${h / 4}h-10Z`)).join(''),
  hourglass: (t, h) => `M0 ${t}H40L20 ${t + h / 2}ZM20 ${t + h / 2}L40 44H0Z`,
  ball: (t, h) => { const r = Math.min(12, h * 0.36); const y = t + h * 0.46; return `M${20 - r} ${y}a${r} ${r} 0 0 0 ${2 * r} 0a${r} ${r} 0 0 0 ${-2 * r} 0Z` },
} satisfies Record<string, (top: number, height: number) => string>
export type Pattern = keyof typeof PATTERNS

/** One line per club. */
export const BADGES: Record<string, Pattern> = {
  // Blue and white
  montpellier: 'peak',
  hamburg: 'hoops',
  sanantonio: 'wedge',
  zagreb: 'band',
  porto: 'split',
  wallau: 'pale',
  gummersbach: 'chevron',
  grosswallstadt: 'quarters',
  metaloplastika: 'hourglass',
  szeged: 'sash',
  lemgo: 'halves',
  amicitia: 'sides',
  plock: 'funnel',
  // White and blue
  santander: 'base',
  redbergslid: 'ball',
  // Red and white
  skaminsk: 'wedge',
  aalborg: 'funnel',
  veszprem: 'sash',
  melsungen: 'chevron',
  dinamo: 'base',
  essen: 'stripes',
  kolstad: 'peak',
  benfica: 'hoops',
  // White and red
  ciudadreal: 'halves',
  drott: 'band',
  kolding: 'split',
  leon: 'hourglass',
  // Navy and red
  flensburg: 'peak',
  psg: 'split',
  steaua: 'sash',
  // Yellow and blue
  loewen: 'chevron',
  bidasoa: 'hoops',
  celje: 'wedge',
  kielce: 'base',
  // Black and white
  kiel: 'sash',
  partizan: 'chevron',
  // Green
  berlin: 'halves',
  sporting: 'chevron',
  hannover: 'sash',
  magdeburg: 'band',
  // Red and black
  vardar: 'split',
  ivry: 'chevron',
  // The others have their two colours to themselves
  barcelona: 'chevron',
  valladolid: 'wedge',
  nantes: 'peak',
  chambery: 'stripes',
  vitrolles: 'stripes',
  gog: 'base',
  agk: 'band',
  schaffhausen: 'hoops',
}

/** Letters for a badge when the short name of the team is what the club has in its crest. */
export const LETTERS: Record<string, string> = { sporting: 'SPO', benfica: 'BEN' }
