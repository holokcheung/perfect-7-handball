import { useEffect, useRef, useState } from 'react'
import { STEPS } from '../engine'
import type { Match, Run } from '../engine/types'
import { haptic } from '../native'
import { Court } from './court/Court'
import { Spots } from './court/Spots'
import { Fit } from './Fit'
import { FINAL, MatchList } from './MatchList'
import { mood, useStatusBar } from './mood'
import { reduced } from './motion'
import { veiled } from './ResultScreen'
import { swap, type Slot } from './router'
import type { Finished } from './storage'
import { useWords } from './words'

/** How long the next match hangs before its score appears. About 8 seconds up to the final whistle, 7 for a season. */
function wait(run: Run, m: Match): number {
  if (run.kind === 'club') return 200
  if (m.stage === 'final') return FINAL + 200
  const base = m.stage === 'group' ? 460 : m.stage === 'main' ? 540 : 850
  return m.n === run.matches.length ? base + 350 : base
}

/** First your seven walks out, then they play. The result was filed with the seventh pick, so nothing here can change it. */
export function RunScreen({ finished, slot }: { finished: Finished; slot: Slot }) {
  const [on, setOn] = useState(false)
  return on ? <Matches run={finished.run} slot={slot} /> : <LineUp finished={finished} onPlay={() => { veiled.add(finished.draft.seed); setOn(true) }} />
}

function LineUp({ finished: { draft, run, rating }, onPlay }: { finished: Finished; onPlay: () => void }) {
  const { t, played } = useWords()
  return (
    <main className="lineup">
      <Court className="court-lineup">
        <Spots picks={draft.picks} number={draft.mode.style === 'memory' ? undefined : (p) => rating.players[p]} />
      </Court>
      <div className="lineup-say">
        {/* As wide as it goes, which takes two lines on a phone. */}
        <h1 tabIndex={-1}><Fit max={150} min={150}>{t.result.seven}</Fit></h1>
        <p>{played(draft)}</p>
      </div>
      <div className="run-foot">
        <button type="button" className="btn btn-main btn-big" onClick={() => { haptic('medium'); onPlay() }}><Fit max={120}>{t.run.play[run.kind]}</Fit></button>
      </div>
    </main>
  )
}

function Matches({ run, slot }: { run: Run; slot: Slot }) {
  const { t } = useWords()
  const total = run.matches.length
  const [shown, setShown] = useState(() => (reduced() ? total : 0))
  const over = shown >= total
  const list = useRef<HTMLDivElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)

  useEffect(() => { window.scrollTo(0, 0); heading.current?.focus({ preventScroll: true }) }, [])

  useEffect(() => {
    // On a small screen the newest match may be below the button.
    if (shown) list.current?.querySelector('.is-now, .is-last')?.scrollIntoView?.({ block: 'nearest' })
    const next = run.matches[shown]
    if (!next) return
    const timer = setTimeout(() => {
      setShown(shown + 1)
      const end = mood(run)
      if (shown + 1 === total) haptic(end === 'won' || end === 'perfect' ? 'win' : end === 'out' ? 'loss' : 'medium')
      else if (run.kind === 'nation') haptic('light')
    }, wait(run, next))
    return () => clearTimeout(timer)
  }, [run, shown, total])

  const now = over ? mood(run) : 'plain'
  useStatusBar(now)

  const sofar = run.matches.slice(0, shown)
  const w = sofar.filter((m) => m.result === 'W').length
  const l = sofar.filter((m) => m.result === 'L').length
  const d = shown - w - l
  // A language that writes wins out of matches needs to know how many there will be. "3/9", not "3/3".
  const of = over ? undefined : run.kind === 'nation' ? STEPS.length : total

  return (
    <main className={`run run-${run.kind}`} data-mood={now}>
      <Court className="court-run" />
      <div className="run-top">
        <h1 ref={heading} className="sr" tabIndex={-1}>{t.run.heading[run.kind]}</h1>
        <p className="run-record" aria-hidden="true"><Fit max={150} wrap={false} after={t.recordWord}>{t.record({ w, d, l, of })}</Fit></p>
        {now === 'perfect' && <p className="run-perfect" aria-hidden="true">{t.result.perfect}</p>}
        <p className="run-line" aria-hidden="true">
          {over ? t.result.finish(run) : run.kind === 'nation' ? t.run.cup : t.run.match(Math.min(shown + 1, total), total)}
          {d > 0 && <> <span className="run-draws">{t.result.draws(d)}</span></>}
        </p>
      </div>
      <div ref={list} className="run-list"><MatchList run={run} upTo={shown} /></div>
      <div className="run-foot">
        <button type="button" className={over ? 'btn btn-main btn-big' : 'btn btn-plain'} onClick={() => swap('result', slot)}>{over ? <Fit max={120}>{t.run.see}</Fit> : t.run.skip}</button>
      </div>
      <p className="sr" role="status">{over ? `${run.perfect ? `${t.result.perfect}. ` : ''}${t.result.aloud(run)}` : ''}</p>
    </main>
  )
}
