import { useMemo, useState, useSyncExternalStore } from 'react'
import { bestKey } from '../engine'
import { COINS } from '../engine/tuning'
import type { Style } from '../engine/types'
import { APP_LINES, capital, HTML_LANG, LANG_NAME, LANGS, type Lang } from '../i18n'
import { Court } from './court/Court'
import { teamsOf } from './data'
import { Fit } from './Fit'
import { Down } from './Icons'
import { go } from './router'
import { Segmented } from './Segmented'
import { reelTo, SpinTape } from './SpinTape'
import { freeMode, type Settings } from './storage'
import { dailyResult, setLanguage, setSettings, startDaily, startFree, today, useSave } from './store'
import { whole } from './whole'
import { useWords } from './words'

const STYLES: Style[] = ['open', 'memory', 'budget']
/** What to try next after a perfect record. The easy one last, that's no challenge any more. */
const HARDEST: Style[] = ['memory', 'budget', 'open']

export function Home() {
  const save = useSave()
  const words = useWords()
  const { t, lang } = words
  const [failed, setFailed] = useState(false)
  const h = t.home
  const s = save.settings
  /** The row that was touched last. Its hint is the one to read. Until then it is the version, because its name says the least. */
  const [asked, setAsked] = useState<keyof Settings>('style')
  const change = (part: Partial<Settings>) => { setSettings({ ...s, ...part }); setAsked(Object.keys(part)[0] as keyof Settings); setReplacing(undefined) }
  const hints = { kind: h.kind[s.kind].hint, pool: h.pool[s.pool].hint, style: s.style === 'budget' ? h.style.budget.hint(COINS) : h.style[s.style].hint }

  /** Drafted, but the matches have not been watched to the end. Home leads to them and does not tell how they went. */
  const waiting = save.finished.free?.unseen ? save.finished.free : undefined
  const secret = waiting && bestKey(waiting.draft.mode)
  const bestIn = (style: Style) => {
    const key = bestKey(freeMode({ ...s, style }))
    return key === secret ? undefined : save.best[key]
  }
  const best = bestIn(s.style)
  const fresh = !Object.keys(save.best).length

  const going = save.drafts.free
  const same = going && going.mode.kind === s.kind && going.mode.pool === s.pool && going.mode.style === s.style
  /** Set while we ask if the half-done draft can go, false once the answer was no. */
  const [replacing, setReplacing] = useState<boolean>()
  const begin = () => { startFree(s); go('draft') }
  // An empty draft is nothing to lose. One with players in it is only thrown away on purpose.
  const fromScratch = () => (going?.order.length ? setReplacing(true) : begin())
  const carryOn = () => go('draft')
  const speak = (l: Lang) => setLanguage(l).then(() => setFailed(false), () => setFailed(true))

  // One sentence in every language. The record in the middle of it is set as large as it goes.
  const record = t.record({ w: s.kind === 'nation' ? 9 : 34, d: 0, l: 0 })
  const [before = '', after = ''] = h.ask(record).split(record)
  // A question mark stands right behind the record, a word goes on a line of its own.
  const mark = after.trim().length === 1

  // An example of a spin on the 9 m line. It turns once, and again when it would look different.
  const reel = useMemo(() => {
    const mode = { kind: s.kind, pool: s.pool }
    return reelTo({ teamId: teamsOf(s.kind, s.pool)[0]!.id, era: s.pool === 'now' ? 'now' : '2010s' }, mode, words, 'example')
  }, [s.kind, s.pool, words])

  return (
    <main className="home">
      <Court className="court-home"><SpinTape reel={reel} room={10.4} /></Court>
      <header className="home-bar">
        <p className="brand"><span>{APP_LINES[0]}</span> {APP_LINES[1]}</p>
        <label className="pick-list">
          <span className="sr">{h.language}</span>
          <select value={lang} onChange={(e) => void speak(e.target.value as Lang)}>
            {LANGS.map((l) => <option key={l} value={l} lang={HTML_LANG[l]}>{LANG_NAME[l]}</option>)}
          </select>
          <Down />
        </label>
      </header>
      <div className="home-top">
        <h1 className="ask" tabIndex={-1}>
          <span className="ask-small">{before}</span>
          <span className="ask-big"><Fit max={150} wrap={false} after={mark ? after.trim() : undefined} hang>{record}</Fit></span>
          {!mark && <span className="ask-small">{after}</span>}
        </h1>
      </div>

      <p className="lead"><span><span>{whole(h.lead)}</span></span></p>

      <div className="choices">
        {/* Below the tape, where it pushes nothing onto the line. */}
        {failed && <p className="failed" role="alert">{whole(h.languageFailed)}</p>}
        <Segmented
          legend={h.kind.legend}
          value={s.kind}
          onChange={(kind) => change({ kind })}
          options={[{ value: 'nation', label: h.kind.nation.label }, { value: 'club', label: h.kind.club.label }]}
        />
        <Segmented
          legend={h.pool.legend}
          value={s.pool}
          onChange={(pool) => change({ pool })}
          options={[{ value: 'alltime', label: h.pool.alltime.label }, { value: 'now', label: h.pool.now.label }]}
        />
        <Segmented
          legend={h.style.legend}
          value={s.style}
          onChange={(style) => change({ style })}
          options={STYLES.map((value) => ({ value, label: h.style[value].label }))}
        />
        <p className="hint" aria-live="polite">{whole(hints[asked])}</p>
      </div>

      <div className="start">
        {going && replacing ? (
          <>
            <p className="start-note" id="replace">{whole(h.replace.ask(going.round))}</p>
            <button type="button" className="btn btn-main btn-big" autoFocus aria-describedby="replace" onClick={() => setReplacing(false)}><Fit max={120}>{h.replace.no}</Fit></button>
            <button type="button" className="btn btn-plain" onClick={begin}>{whole(h.replace.yes)}</button>
          </>
        ) : (
          <>
            {/* The big button always plays what the switches say. */}
            <button type="button" className="btn btn-main btn-big" autoFocus={replacing === false} onClick={same ? carryOn : fromScratch}><Fit max={120}>{same ? h.resume : h.start}</Fit></button>
            {going && <p className="start-note">{whole(h.progress(going.round, going.mode))}</p>}
            {going && <button type="button" className="btn btn-plain" onClick={same ? fromScratch : carryOn}>{whole(same ? h.startNew : h.resume)}</button>}
          </>
        )}
        <p className="start-note">
          {secret === bestKey(freeMode(s)) ? t.result.seven : best?.perfect ? whole(h.perfect(best, HARDEST.find((x) => !bestIn(x)?.perfect))) : best ? whole(h.best(best)) : whole(fresh && !going ? h.first : h.noBest)}
          {waiting
            ? <a href="#/run" onClick={(e) => { e.preventDefault(); go('run') }}>{t.run.play[waiting.run.kind]}</a>
            : save.finished.free && <a href="#/result" onClick={(e) => { e.preventDefault(); go('result') }}>{h.last}</a>}
        </p>
      </div>

      <Daily />

      <nav className="home-links" aria-label={h.more}>
        <a href="#/how" onClick={(e) => { e.preventDefault(); go('how') }}>{h.how}</a>
        <a href="#/about" onClick={(e) => { e.preventDefault(); go('about') }}>{h.about}</a>
      </nav>
    </main>
  )
}

const onReturn = (cb: () => void) => {
  document.addEventListener('visibilitychange', cb)
  return () => document.removeEventListener('visibilitychange', cb)
}

function Daily() {
  const save = useSave()
  const { t } = useWords()
  const d = t.daily
  // The app can come back from the background on another day.
  const date = useSyncExternalStore(onReturn, () => today())
  const run = dailyResult(save, date)
  const canSee = save.finished.daily?.draft.mode.daily === date
  /** Its matches have not been watched to the end yet. */
  const waiting = canSee && save.finished.daily?.unseen
  const going = save.drafts.daily?.mode.daily === date ? save.drafts.daily : undefined

  return (
    <section className="daily" aria-labelledby="daily-title">
      <div>
        <h2 id="daily-title">{whole(d.title)}</h2>
        <p className="daily-date">{capital(d.date(date), t.locale)}</p>
        <p>{whole(run && !waiting ? d.done(run) : going ? d.going(going.round) : d.pitch)}</p>
      </div>
      {run
        ? canSee && <button type="button" className="btn btn-plain" onClick={() => go(waiting ? 'run' : 'result', 'daily')}>{whole(waiting ? t.run.play.nation : d.see)}</button>
        : <button type="button" className="btn btn-plain" onClick={() => { if (!going) startDaily(); go('draft', 'daily') }}>{whole(going ? d.resume : d.play)}</button>}
    </section>
  )
}
