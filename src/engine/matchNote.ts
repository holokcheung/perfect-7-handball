import type { Finish, Match, Note, NoteId, Run } from './types'

/** Goals in it at most for a match that could have gone the other way. */
const CLOSE = 2
const note = (id: NoteId, match: Match): Note => ({ id, good: false, who: [], wording: 0, match })
const isClose = (m: Match) => m.result === 'D' || !!m.decidedBy || m.them - m.us <= CLOSE
/** A narrow defeat threw away more than a draw. */
const cost = (m: Match) => (m.result === 'D' ? CLOSE + 1 : m.them - m.us)
const dearest = (a: Match, b: Match) => cost(a) - cost(b) || b.n - a.n

/** How many places of the last table were good enough: for the main round, for the quarter-final, for the title. */
const PLACES: Partial<Record<Finish, number>> = { group: 3, 'main-round': 2, league: 1 }

/**
 * The one match worth talking about after a run that wasn't perfect, if there is one. Every sentence only says what the result
 * says, and unless you won the title anyway, a win in that match would have taken you further.
 */
export function matchNote(run: Run): Note | undefined {
  const dropped = run.matches.filter((m) => m.result !== 'W')
  const won = run.finish === 'champion' || run.place === 1
  if (won && dropped.length === 1) return note('match-only', dropped[0]!)
  if (won && run.kind === 'club') return undefined

  const places = PLACES[run.finish]
  const rows = run.tables.at(-1)?.rows ?? []
  const you = rows.find((r) => r.you)
  const mattered = (m: Match) => {
    if (!places) return won || (m.stage !== 'group' && m.stage !== 'main')
    // Two points more, or one after a draw, and as many less for the opponent. Whoever is level then could still be ahead.
    const more = m.result === 'D' ? 1 : 2
    const inFront = rows.filter((r) => you && !r.you && r.pts - (r.id === m.opponent.id ? more : 0) >= you.pts + more)
    return !!you && rows.some((r) => r.id === m.opponent.id) && inFront.length < places
  }
  const close = dropped.filter((m) => isClose(m) && mattered(m))
  // Out in a knockout match, the semi-final stays in front of the match for bronze.
  if (places || won) close.sort(dearest)
  if (run.kind === 'club') {
    const match = close.find((m) => m.opponent.id === rows[0]!.id) ?? close[0]
    return match && note('match-title', match)
  }

  const [match] = close
  if (!match) return undefined
  const id = match.result === 'D' ? 'match-draw' : match.decidedBy === 'shoot-out' ? 'match-shootout' : match.decidedBy ? 'match-extra' : 'match-goals'
  return note(id, match)
}
