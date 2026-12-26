import { useCallback, useEffect, useMemo, useRef, useState, type AnimationEvent, type MouseEvent } from 'react'
import { STEPS } from '../engine'
import type { Run, Style } from '../engine/types'
import { haptic } from '../native'
import { Court } from './court/Court'
import { Spots } from './court/Spots'
import { Fit } from './Fit'
import { MatchList, useAloud } from './MatchList'
import { finale, listener } from './matchSounds'
import { beats, clockAt, DARK, hurried, landed, played, scoreAt } from './matchTempo'
import { mood, useStatusBar } from './mood'
import { reduced } from './motion'
import { perform } from './perform'
import { swap, type Slot } from './router'
import { hush, play } from './sound'
import { SoundButton } from './SoundButton'
import type { Finished } from './storage'
import { watch } from './store'
import { useHush } from './useHush'
import { whole } from './whole'
import { useWords } from './words'

/** First your seven walks out, then they play. The result was filed with the seventh pick, so nothing here can change it. */
export function RunScreen({ finished, slot }: { finished: Finished; slot: Slot }) {
  const [on, setOn] = useState(false)
  useHush()
  return on ? <Matches run={finished.run} style={finished.draft.mode.style} slot={slot} /> : <LineUp finished={finished} onPlay={() => setOn(true)} />
}

function LineUp({ finished: { draft, run, rating }, onPlay }: { finished: Finished; onPlay: () => void }) {
  const { t, played } = useWords()
  const ball = useRef(0)
  /** The names open up one by one, and with each of them a ball bounces. */
  const onWalkOn = (e: AnimationEvent) => { if (e.animationName === 'lay') play('bounce', { soft: 2, step: ball.current++ % 2 }) }
  const start = () => {
    haptic('medium')
    // Without motion there is nothing to wait for, and the whistle would only talk into how it ended.
    if (reduced()) finale(run)
    else { hush(); play('whistle') }
    onPlay()
  }
  return (
    <main className="lineup" onAnimationStart={onWalkOn}>
      <SoundButton />
      <Court className="court-lineup">
        <Spots picks={draft.picks} number={draft.mode.style === 'memory' ? undefined : (p) => rating.players[p]} />
      </Court>
      <div className="lineup-say">
        {/* As wide as it goes, which takes two lines on a phone. */}
        <h1 tabIndex={-1}><Fit max={150} min={150}>{t.result.seven}</Fit></h1>
        <p>{whole(played(draft))}</p>
      </div>
      <div className="run-foot">
        <button type="button" className="btn btn-main btn-big" onClick={start}><Fit max={120}>{t.run.play[run.kind]}</Fit></button>
      </div>
    </main>
  )
}

/** Where the show is. `at` counts beats, and `part` says how far a score that moves has got. */
function useShow(now: Run) {
  // The one it began with. Another tab can save something and hand over a copy, and the matches must not start again.
  const [run] = useState(now)
  const show = useMemo(() => beats(run), [run])
  const [{ at, part }, setPlace] = useState(() => ({ at: reduced() ? show.length : 0, part: 0 }))
  const player = useRef<ReturnType<typeof perform>>(null)
  const still = useRef(at >= show.length)

  useEffect(() => {
    if (still.current) return
    const ear = listener(run)
    player.current = perform(show, {
      see: (at, part) => {
        setPlace({ at, part })
        const beat = show[at]
        if (beat && part) ear.score(beat, scoreAt(beat, part, run.matches[beat.match]!.stage))
      },
      begin: ear.begin,
      over: () => finale(run),
    })
    return () => player.current?.stop()
  }, [run, show])

  const hurry = useCallback(() => player.current?.jump((at) => hurried(show, at, run)), [run, show])
  return { show, at, part, hurry }
}

function Matches({ run, style, slot }: { run: Run; style: Style; slot: Slot }) {
  const { t } = useWords()
  const aloud = useAloud()
  const total = run.matches.length
  const { show, at, part, hurry } = useShow(run)
  const beat = show[at]
  const over = !beat
  const shown = beat ? played(beat) : total
  const list = useRef<HTMLDivElement>(null)
  const foot = useRef<HTMLDivElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  /** The match that is on. In a season only results come in. */
  const on = beat && run.kind === 'nation' && beat.phase !== 'lead' && !landed(beat) ? run.matches[beat.match] : undefined

  useEffect(() => { window.scrollTo(0, 0); heading.current?.focus({ preventScroll: true }) }, [])

  // On a small screen the newest match may be below the button, also when it has just got a line more or the button has grown.
  const newest = on ? shown : shown - 1
  useEffect(() => {
    if (newest >= 0 && !over) list.current?.querySelectorAll('.match, .cell')[newest]?.scrollIntoView?.({ block: 'nearest' })
  }, [newest, shown, over])
  // Once it is over the record is what counts, so the page goes back up. But only as far as the last match of a tournament stays
  // above the button: everybody has waited for that score. Without motion nothing has moved, and the page begins at its top.
  useEffect(() => {
    if (!over || reduced()) return
    const last = run.kind === 'nation' ? list.current?.querySelector('.is-last')?.getBoundingClientRect().bottom : undefined
    const covered = last === undefined ? -Infinity : last - foot.current!.getBoundingClientRect().top
    window.scrollTo({ top: Math.max(0, Math.ceil(window.scrollY + covered)), behavior: 'smooth' })
  }, [over, run])

  // Enter and Space do what a tap on the matches does, unless they belong to a button. Afterwards Space scrolls again.
  useEffect(() => {
    if (over) return
    const key = (e: KeyboardEvent) => {
      if ((e.key !== 'Enter' && e.key !== ' ') || e.repeat || (e.target instanceof Element && e.target.closest('button'))) return
      e.preventDefault()
      hurry()
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [hurry, over])
  const onTap = (e: MouseEvent) => { if (!(e.target as Element).closest('.run-foot, .sound-btn')) hurry() }

  const leave = () => {
    // What was heard at the end may ring on into the result. Whoever skips hears it now.
    if (!over) { hush(); finale(run) }
    watch(slot)
    swap('result', slot)
  }

  const now = over ? mood(run) : 'plain'
  useStatusBar(now)

  // The lights go out, and somewhere a switch falls.
  useEffect(() => {
    if (now !== 'out' || reduced()) return
    const timer = setTimeout(() => play('land', { step: -5 }), DARK)
    return () => clearTimeout(timer)
  }, [now])

  const sofar = run.matches.slice(0, shown)
  const w = sofar.filter((m) => m.result === 'W').length
  const l = sofar.filter((m) => m.result === 'L').length
  const d = shown - w - l
  // A language that writes wins out of matches needs to know how many there will be. "3/9", not "3/3".
  const of = over ? undefined : run.kind === 'nation' ? STEPS.length : total

  return (
    <main className={`run run-${run.kind} ${over ? 'is-over' : ''}`} data-mood={now} onClick={onTap}>
      <Court className="court-run" />
      <SoundButton />
      <div className="run-top">
        <h1 ref={heading} className="sr" tabIndex={-1}>{t.run.heading[run.kind]}</h1>
        <p className="run-record" aria-hidden="true"><Fit max={150} wrap={false} after={t.recordWord}>{t.record({ w, d, l, of })}</Fit></p>
        {now === 'perfect' && <p className="run-perfect" aria-hidden="true"><Fit wrap={false}>{t.result.perfect}</Fit></p>}
        <p className="run-line" aria-hidden="true">
          {over ? <Fit>{t.result.finish(run)}</Fit> : run.kind === 'nation' ? t.run.cup : t.run.match(Math.min(shown + 1, total), total)}
          {d > 0 && <> <span className="run-draws">{t.result.draws(d)}</span></>}
        </p>
      </div>
      <div ref={list} className="run-list"><MatchList run={run} upTo={shown} live={on && { score: beat!.phase === 'enter' ? undefined : scoreAt(beat!, part, on.stage), clock: clockAt(show, at, part) }} /></div>
      <div ref={foot} className="run-foot">
        <button type="button" className={over ? 'btn btn-main btn-big' : 'btn btn-plain'} onClick={leave}>{over ? <Fit max={120}>{style === 'memory' ? t.run.seeScore : t.run.see}</Fit> : whole(t.run.skip)}</button>
      </div>
      {/* Each match once, when it is over. 34 of them would only be a jumble. */}
      <p className="sr" role="status">{over ? t.result.aloud(run) : run.kind === 'nation' && shown > 0 ? aloud(run.matches[shown - 1]!) : ''}</p>
    </main>
  )
}
