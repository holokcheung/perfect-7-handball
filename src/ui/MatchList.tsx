import { STEPS } from '../engine'
import type { Match, Run } from '../engine/types'
import { Flag } from './Flag'
import type { Goals } from './matchTempo'
import { whole } from './whole'
import { useWords } from './words'

/** A match while it is on: the score as far as it is known, and the clock if it goes on after 60 minutes. */
export interface Live { score?: Goals; clock?: string }

/** A match in one sentence, for a screen reader. */
export function useAloud() {
  const { t, teamWord } = useWords()
  return (m: Match) => t.matchAloud({ ...m, opponent: teamWord(m.opponent.id, m.opponent.name) })
}

/**
 * Nine matches get a line each. A season of 34 becomes a compact grid. `upTo` is how many have been played so far while
 * they come in: then the whole way to the final is there from the start, and what isn't played yet is only outlined. `live`
 * is the one after that, if it is on.
 */
export function MatchList({ run, upTo, live }: { run: Run; upTo?: number; live?: Live }) {
  const { t, teamName } = useWords()
  const played = upTo ?? run.matches.length
  const aloud = useAloud()
  const { sides, columns } = t.result
  return run.kind === 'club' ? (
    <>
      <ol className="grid">
        {run.matches.map((m, i) => (
          <li key={m.n} className={`cell ${i < played ? `res-${m.result}` : 'is-next'}${i === played - 1 ? ' is-last' : ''}`}>
            {i < played && (
              <>
                <span className="sr">{aloud(m)}</span>
                <span aria-hidden="true" className="cell-who">{m.opponent.short} <small>{m.home ? sides.home.short : sides.away.short}</small></span>
                <span aria-hidden="true" className="cell-score">{t.goals(m.us, m.them)}</span>
              </>
            )}
          </li>
        ))}
      </ol>
      <p className="key" aria-hidden="true">
        <span className="res-W">{columns.w.long}</span><span className="res-D">{columns.d.long}</span><span className="res-L">{columns.l.long}</span>
        {/* One inside the other, so that home and away always stand in the same line. In Korean the cells have whole words. */}
        {sides.away.short.length === 1 && <span>{sides.home.short} {sides.home.long} <span>{sides.away.short} {sides.away.long}</span></span>}
      </p>
    </>
  ) : (
    <ol className="matches">
      {(upTo === undefined ? run.matches : STEPS).map((step, i) => {
        const m = i < played || (live && i === played) ? run.matches[i] : undefined
        // What comes next is known as soon as the match before it is over: after a lost semi-final the bronze match, not the final.
        const stage = (i <= played ? run.matches[i]?.stage : undefined) ?? (typeof step === 'string' ? step : step.stage)
        const done = i < played && m
        const how = [
          'match', `match-${stage}`,
          done ? `res-${m.result}` : 'is-next',
          m && !done && 'is-now',
          done && i === run.matches.length - 1 && 'is-last',
        ].filter(Boolean).join(' ')
        return (
          <li key={i} className={how} aria-hidden={!done}>
            {done && <span className="sr">{aloud(m)}</span>}
            <span aria-hidden="true" className="match-stage">{whole(t.stage[stage])}</span>
            {m && <Flag id={m.opponent.id} />}
            <span aria-hidden="true" className="match-who">
              {m && teamName(m.opponent.id, m.opponent.name)}
              {done ? m.decidedBy && <small> {t.decidedBy[m.decidedBy]}</small> : m && live?.clock && <small> {live.clock}</small>}
            </span>
            <span aria-hidden="true" className="match-score">{done ? t.goals(m.us, m.them) : m && live?.score && t.goals(...live.score)}</span>
          </li>
        )
      })}
    </ol>
  )
}
