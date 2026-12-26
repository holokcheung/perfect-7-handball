import { useEffect, useState } from 'react'
import { STEPS } from '../engine'
import type { Match, Run } from '../engine/types'
import { useWords } from './words'

/** How long both scores of the final take to climb to the end. */
export const FINAL = 2500
const BEAT = 50

/** The final isn't over in a blink: the goals go up on both sides until the last one is in. */
function Climb({ us, them }: Pick<Match, 'us' | 'them'>) {
  const { t } = useWords()
  const [beats, setBeats] = useState(0)
  const part = Math.min((beats * BEAT) / FINAL, 1)
  useEffect(() => {
    if (part >= 1) return
    const timer = setTimeout(() => setBeats(beats + 1), BEAT)
    return () => clearTimeout(timer)
  }, [beats, part])
  return t.goals(Math.round(us * part), Math.round(them * part))
}

/**
 * Nine matches get a line each. A season of 34 becomes a compact grid. `upTo` is how many have been played so far while
 * they come in: then the whole way to the final is there from the start, and what isn't played yet is only outlined.
 */
export function MatchList({ run, upTo }: { run: Run; upTo?: number }) {
  const { t, teamName, teamWord } = useWords()
  const played = upTo ?? run.matches.length
  const aloud = (m: Match) => t.matchAloud({ ...m, opponent: teamWord(m.opponent.id, m.opponent.name) })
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
        {/* One inside the other, so that home and away always stand in the same line. */}
        <span>{sides.home.short} {sides.home.long} <span>{sides.away.short} {sides.away.long}</span></span>
      </p>
    </>
  ) : (
    <ol className="matches">
      {(upTo === undefined ? run.matches : STEPS).map((step, i) => {
        const m = i <= played ? run.matches[i] : undefined
        const stage = m?.stage ?? (typeof step === 'string' ? step : step.stage)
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
            <span aria-hidden="true" className="match-stage">{t.stage[stage]}</span>
            <span aria-hidden="true" className="match-who">{m && teamName(m.opponent.id, m.opponent.name)}{done && m.decidedBy && <small> {t.decidedBy[m.decidedBy]}</small>}</span>
            <span aria-hidden="true" className="match-score">{done ? t.goals(m.us, m.them) : m?.stage === 'final' && <Climb us={m.us} them={m.them} />}</span>
          </li>
        )
      })}
    </ol>
  )
}
