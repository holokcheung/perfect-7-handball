import type { Decade, Finish, Grade, Kind, Match, NoteId, OldDecade, Pool, Pos, Run, Stage, Style, TableRow } from '../engine/types'

/* What the functions in a catalogue are given. The catalogue itself is defined by en.ts. */

/** A team in a sentence. `name` is already in the right language, `id` is there for articles: "für die Schweiz", "pour le Danemark". */
export interface TeamWord { id: string; kind: Kind; name: string }

/** Wins, draws and losses. `of` is how many matches there will be, and only there while they are still coming in. */
export interface Tally { w: number; d: number; l: number; of?: number }

/** How a competition ended. `place` is the league place and only there for clubs. `perfect` means every match won. */
export interface Outcome extends Tally { finish: Finish; place?: number; perfect?: boolean }

/** One row of a table. `pts` is two for a win and one for a draw. */
export interface PointsWords extends Pick<TableRow, 'w' | 'd' | 'l' | 'pts'> { stage: Run['tables'][number]['stage'] }

/** The choices on the home screen. */
export interface Choices { kind: Kind; pool: Pool; style: Style }

/** What a decade label can be asked for. 'legends' is the label of a legend spin, the old decades belong to single legends. */
export type EraWord = Decade | OldDecade | 'legends' | 'now'

export type StatKey = 'att' | 'ply' | 'def' | 'spd' | 'sav' | 'out'

/** Everything a screen reader hears about one player in a list. Whatever is missing is hidden from the player too. */
export interface PlayerWords {
  name: string
  pos: Pos[]
  /** Only on the result: where he played, for whom and when. */
  as?: { pos: Pos; team: TeamWord; era: EraWord }
  legend?: { decade: OldDecade; fact: string }
  numbers?: { ovr: number; stats: { key: StatKey; value: number }[] }
  coins?: number
}

export interface MatchWords extends Pick<Match, 'us' | 'them' | 'home' | 'result' | 'decidedBy'> { stage: Stage; opponent: TeamWord }

/** Filled in by the app. A sentence only finds in here what its comment in en.ts promises, the rest is empty. */
export interface NoteWords {
  /** Surname of the first player. */
  a: string
  /** Surname of the second player. */
  b: string
  /** Position the first player has in this seven. */
  at: Pos
  /** His main position. */
  main: Pos
  team: TeamWord
  era: Decade | OldDecade | 'now'
  count: number
  /** The score of a match against `team`. */
  us: number
  them: number
}
export type Sentence = (n: NoteWords) => string
/** One sentence, or two that say the same. The game picks one of them and stays with it for the same seven. */
export type NoteTexts = Record<NoteId, readonly [Sentence] | readonly [Sentence, Sentence]>

export interface ShareWords extends Outcome {
  /** YYYY-MM-DD for the daily draw. */
  daily?: string
  grade: Grade
  /** Surname of the best player. */
  star: string
  /** How it was drafted. Somebody who did it in Real Baller wants that said. */
  style: Style
}
