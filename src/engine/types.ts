/** Shared contract between data, engine and UI. Change it only with the senior engineer. The engine never returns sentences. */

export const POSITIONS = ['GK', 'LW', 'LB', 'CB', 'RB', 'RW', 'PV'] as const
export type Pos = (typeof POSITIONS)[number]

/** Decades the app shows as whole squads. */
export const DECADES = ['2000s', '2010s', '2020s'] as const
export type Decade = (typeof DECADES)[number]
/** Before 2000 there are only legends. */
export type OldDecade = '1970s' | '1980s' | '1990s'
/** 'now' is the 2026/27 squad. 'legends' is three to eight greats of one team from before 2000. */
export type Era = Decade | 'legends' | 'now'

export type Kind = 'nation' | 'club'
export type Pool = 'alltime' | 'now'
export type Style = 'open' | 'memory' | 'budget'

export interface Mode {
  kind: Kind
  pool: Pool
  style: Style
  /** YYYY-MM-DD for the daily draw, otherwise absent. */
  daily?: string
}

export interface Team {
  id: string
  kind: Kind
  name: string
  /** Up to 4 letters, for tight spaces. */
  short: string
  /** Main and second colour, hex. */
  colors: [string, string]
  /** For clubs: the country. */
  country?: string
}

/** One player on one team in one era. The same person has several cards. */
export interface Card {
  /** `${teamId}:${era}:${personId}` */
  id: string
  /** Wikidata id where there is one. Same person, same id on every card. */
  personId: string
  name: string
  teamId: string
  era: Era
  /** Main position first. */
  pos: Pos[]
  hand: 'L' | 'R' | null
  ovr: number
  /** Outfield ratings, 0 for goalkeepers. */
  att: number
  ply: number
  def: number
  spd: number
  /** Goalkeeper ratings, 0 for outfield players. */
  sav: number
  out: number
  /** Budget price in coins. */
  price: number
  /** Short, checked fact in English. src/i18n has it in the other languages. Every legend has one. */
  fact?: string
  /** Legends only: the decade this card describes. */
  decade?: OldDecade
}

export interface WcTeam {
  /** Links to Team.id when that nation is in the game. */
  id: string
  name: string
  short: string
  /** Opponent strength on the same scale as TeamRating.ovr. */
  strength: number
}

export interface WcGroup {
  id: 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H'
  teams: WcTeam[]
}

export interface LeagueClub {
  id: string
  name: string
  short: string
  strength: number
}

export interface GameData {
  teams: Team[]
  cards: Card[]
  /** Have left their squads since an earlier version. Never drawn, only looked up by a draft or a result that has them. */
  retired?: Card[]
  wc: WcGroup[]
  league: LeagueClub[]
}

export interface Spin {
  teamId: string
  era: Era
}

export interface Draft {
  v: 1
  mode: Mode
  seed: string
  /** 1 to 7. */
  round: number
  spin: Spin
  rerolls: { team: number; era: number }
  picks: Partial<Record<Pos, string>>
  /** Order in which cards were drafted. */
  order: string[]
  /** Every spin shown, including rerolled ones. */
  history: Spin[]
  coins: number
  done: boolean
}

/** One row in the draft list. */
export interface PoolEntry {
  card: Card
  /** Open positions this card may take right now. Empty means it can't be picked. */
  open: Pos[]
  blocked?: 'taken' | 'no-position' | 'too-expensive'
}

export type LineKey = 'goalkeeping' | 'defence' | 'attack' | 'playmaking' | 'pace'
export type Grade = 'S' | 'A+' | 'A' | 'B+' | 'B' | 'C+' | 'C' | 'D'

export const NOTE_IDS = [
  'gk-wins', 'gk-safe', 'gk-outlet', 'gk-hole', 'gk-short',
  'def-block', 'def-line', 'def-boss', 'def-nobody', 'def-alone', 'def-thin', 'def-leaks',
  'shot-both', 'shot-star', 'shot-all', 'shot-none', 'shot-side', 'shot-short',
  'play-boss', 'play-line', 'play-scorer', 'play-nobody', 'play-alone',
  'pace-wings', 'pace-line', 'pace-slow', 'pace-wing',
  'wing-finish', 'wing-waste',
  'pivot-both', 'pivot-line', 'pivot-quiet', 'pivot-swap',
  'together', 'all-world-class', 'balanced', 'left-side', 'hand-back', 'hand-wing',
  'out-many', 'out-one', 'squad-players', 'gap', 'thin-spot', 'best-player', 'weakest', 'weakest-elite',
  'match-goals', 'match-extra', 'match-shootout', 'match-draw', 'match-only', 'match-title',
] as const
export type NoteId = (typeof NOTE_IDS)[number]

/** Something the rating noticed. It holds no words: src/i18n turns it into a sentence. */
export interface Note {
  id: NoteId
  good: boolean
  /** Positions in the seven of the players the sentence names, in the order it needs them. */
  who: Pos[]
  /** Which of two wordings to use. The same seven always gets the same one. */
  wording: 0 | 1
  /** 'together' only: the team and decade both have a card for. It doesn't prove they shared a season. */
  where?: { teamId: string; era: Decade | OldDecade | 'now' }
  /** 'out-many' only: how many are out of position. */
  count?: number
  /** All the 'match-' notes and only those: the match in this run they talk about. */
  match?: Match
}

export interface TeamRating {
  ovr: number
  grade: Grade
  lines: Record<LineKey, number>
  /** Rating of each player in the position he was given. */
  players: Record<Pos, number>
  notes: Note[]
}

export type Stage = 'group' | 'main' | 'quarter' | 'semi' | 'bronze' | 'final' | 'league'

export interface Match {
  n: number
  stage: Stage
  opponent: { id: string; name: string; short: string }
  home?: boolean
  us: number
  them: number
  /** Set when a knockout match was level after 60 minutes. */
  decidedBy?: 'extra-time' | 'shoot-out'
  /** Then also the goals both had after 60 minutes, and after 70 if it went to a shoot-out. Only for the show. */
  level?: number[]
  result: 'W' | 'D' | 'L'
}

export interface TableRow {
  /** 'you' for your seven. */
  id: string
  /** English, for teams src/i18n doesn't know. Empty for your seven. */
  name: string
  you: boolean
  played: number
  w: number
  d: number
  l: number
  gf: number
  ga: number
  pts: number
}

export type Finish =
  | 'champion'
  | 'silver'
  | 'bronze'
  | 'fourth'
  | 'quarter-final'
  | 'main-round'
  | 'group'
  | 'league'

export interface Run {
  kind: Kind
  matches: Match[]
  w: number
  d: number
  l: number
  /** 9-0 or 34-0. */
  perfect: boolean
  finish: Finish
  /** League place, clubs only. */
  place?: number
  /** Your group, then your main-round group. For clubs the league. `group` is A to H or I to IV. */
  tables: { stage: 'group' | 'main' | 'league'; group?: string; rows: TableRow[] }[]
}

/*
 * Public engine API, exported from src/engine/index.ts. All functions are pure.
 *
 * newDraft(mode, seed, data): Draft
 * pool(draft, data): PoolEntry[]                       sorted best first, except memory mode: a random order, new for every spin
 * reserve(draft, data): number                         budget: coins this pick must leave for the rest, otherwise 0
 * canReroll(draft, wheel, data): boolean               wheel is 'team' | 'era'
 * reroll(draft, wheel, data): Draft
 * pick(draft, cardId, pos, data): Draft                throws on an illegal pick
 * move(draft, from, to, data): Draft                   to an open position he can play
 * moveTargets(draft, from, data): Pos[]                positions move() accepts right now for the player at `from`
 * playerRating(card, pos): number                      what he is worth there: less outside his main position
 * rate(picks, data, run?): TeamRating                  with the run the notes can also talk about a match
 * play(draft, data): Run
 * dailySeed(date): string                              date is YYYY-MM-DD
 * names(picks, data): Partial<Record<Pos, string>>     what fans call them, see names.ts. Also during the draft
 * STEPS: Stage[]                                       the nine matches of a World Championship from first to last
 * bestKey(mode): string                                storage key for best results
 * compareRuns(a, b): number                            positive when a is better
 */
