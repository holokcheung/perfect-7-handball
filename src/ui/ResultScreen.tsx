import { useEffect, useRef, useState, type ClipboardEvent } from 'react'
import { POSITIONS, type LineKey, type Pos, type Run } from '../engine/types'
import { APP_LINES } from '../i18n'
import { canCopyImage, copyImage, copyText, isNative, saveImage, share } from '../native'
import { TeamMark } from './Badge'
import { Court } from './court/Court'
import { Spots } from './court/Spots'
import { Fit } from './Fit'
import { Back, Minus, Plus } from './Icons'
import { MatchList } from './MatchList'
import { mood, useStatusBar } from './mood'
import { reduced } from './motion'
import { PlayerRow } from './PlayerRow'
import { back, go, swap, type Slot } from './router'
import { Sheet } from './Sheet'
import { drawShareImage } from './shareImage'
import { cue } from './sound'
import { ends, SoundButton } from './SoundButton'
import type { Finished } from './storage'
import { seen, startFree, useSave } from './store'
import { REVEAL, STAMP } from './tempo'
import { useHush } from './useHush'
import { plain, whole } from './whole'
import { eraOf, useWords } from './words'

/** Where the link in shared text goes. Set VITE_SITE_URL when the site has an address, the iPhone app needs it. */
const SITE = (import.meta.env.VITE_SITE_URL as string | undefined) ?? (!isNative && location.protocol.startsWith('http') ? location.origin + location.pathname : '')

const LINES: LineKey[] = ['goalkeeping', 'defence', 'attack', 'playmaking', 'pace']

/** How many of the seven discs show their rating. The grade is the eighth. */
const ALL = REVEAL.length
/** One note higher with every player: D E F# G A B C#. */
const SCALE = [0, 2, 4, 5, 7, 9, 11]

/**
 * After Real Baller the players turn over from the worst to the best, and the grade comes last. In the other styles only the
 * grade can be heard. Both only when the result opens for the first time. A tap shows everything at once.
 */
function useReveal({ draft, rating, unseen }: Finished, slot: Slot) {
  const [open, setOpen] = useState(() => (draft.mode.style === 'memory' && unseen && !reduced() ? 0 : ALL))
  /** Whether there is still a grade to be heard. Read once, because from now on the result is no secret any more. */
  const fresh = useRef(!!unseen)
  const turns = useRef(open < ALL)
  const [stamped, setStamped] = useState(false)
  useEffect(() => { if (unseen) seen(slot) }, [unseen, slot])
  useEffect(() => {
    if (!fresh.current) return
    if (open < ALL) {
      if (open) cue('turn', { step: SCALE[open - 1] })
      return
    }
    const stamp = () => {
      fresh.current = false
      setStamped(true)
      cue('grade', { size: /^[SA]/.test(rating.grade) ? 2 : 1 })
    }
    if (turns.current || reduced()) { stamp(); return }
    // Nothing turned over on the way here, so the eye gets a moment to find the grade.
    const timer = setTimeout(stamp, STAMP)
    return () => clearTimeout(timer)
  }, [open, rating])
  useEffect(() => {
    if (open >= ALL) return
    // A whole tap, not a finger that comes down to scroll. The second one of a double tap never gets here (doubleTap.ts), and
    // it does nothing else: "Play again" lies where the button to this page was. Only the button for the sound works.
    const all = (e: Event) => {
      if (!ends(e)) return
      e.preventDefault()
      e.stopPropagation()
      setOpen(ALL)
    }
    window.addEventListener('click', all, true)
    window.addEventListener('keydown', all, true)
    const timer = setTimeout(() => setOpen(open + 1), REVEAL[open])
    return () => { window.removeEventListener('click', all, true); window.removeEventListener('keydown', all, true); clearTimeout(timer) }
  }, [open])
  const order = [...POSITIONS].sort((a, b) => rating.players[a] - rating.players[b])
  return { done: open >= ALL, stamped, last: open < ALL ? order[open - 1] : undefined, shows: (p: Pos) => order.indexOf(p) < open }
}

/** `sharing` puts the sheet for browsers without a share menu of their own on top. It is a screen with an address, so back closes it. */
export function ResultScreen({ finished, slot, sharing }: { finished: Finished; slot: Slot; sharing: boolean }) {
  const { draft, run, rating, best } = finished
  const { settings, drafts } = useSave()
  const words = useWords()
  const { t, card, teamWord } = words
  const r = t.result
  const good = rating.notes.filter((n) => n.good)
  const bad = rating.notes.filter((n) => !n.good)
  const now = mood(run)
  const title = now === 'won' || now === 'perfect'
  useStatusBar(now)
  const reveal = useReveal(finished, slot)
  useHush()

  // The picture is made ahead of time. Safari only opens the share sheet straight after a tap.
  const image = useRef<Promise<Blob | null> | null>(null)
  const [picture, setPicture] = useState<Blob | null>(null)
  useEffect(() => {
    let gone = false
    image.current = drawShareImage(draft, rating, run, words).catch(() => null)
    void image.current.then((blob) => { if (!gone) setPicture(blob) })
    return () => { gone = true }
  }, [draft, rating, run, words])
  const text = words.shareText(draft, rating, run, SITE)

  // A second share while the first is still open fails, and would look like a phone that can't share.
  const busy = useRef(false)
  const [waiting, setWaiting] = useState(false)
  const onShare = async () => {
    if (busy.current) return
    busy.current = true
    setWaiting(true)
    const answer = await share(text, (await image.current) ?? null)
    busy.current = false
    setWaiting(false)
    if (answer === 'unsupported') go('share', slot)
  }
  // After a daily draw there may be another draft half done. That one goes first.
  const again = () => {
    if (!drafts.free) startFree(draft.mode.daily ? settings : { kind: draft.mode.kind, pool: draft.mode.pool, style: draft.mode.style })
    swap('draft')
  }

  const caption = (x: Run['tables'][number]) => r.table[x.stage](x.group ?? '')

  return (
    <main className={`result ${reveal.done ? '' : 'is-veiled'}`}>
      <div className="result-floor" data-mood={now}>
        <header className="bar">
          <button type="button" className="icon-btn" aria-label={t.back} onClick={() => go('home')}><Back /></button>
          <p className="bar-title">{whole(words.played(draft))}</p>
          <p className="bar-end" aria-hidden="true">{APP_LINES[1]}</p>
          <SoundButton />
        </header>
        <div className="result-top">
          <div>
            <h1 className="result-record" tabIndex={-1}><span aria-hidden="true"><Fit max={145} wrap={false} after={t.recordWord}>{t.record(run)}</Fit></span><span className="sr">{r.recordAloud(run)}</span></h1>
            {run.perfect && <p className="result-perfect">{r.perfect}</p>}
            <p className="result-finish"><Fit>{r.finish(run)}</Fit>{run.d > 0 && <span className="result-draws">{r.draws(run.d)}</span>}</p>
            {best && !draft.mode.daily && <p className="new-best">{r.newBest}</p>}
          </div>
          <p className={`grade ${reveal.stamped ? 'is-stamped' : ''}`}>{reveal.done && <><span className="sr">{r.grade(rating.grade, rating.ovr)}</span><b aria-hidden="true">{rating.grade}</b><span aria-hidden="true">{rating.ovr}</span></>}</p>
        </div>
        <div className="result-court">
          <Court className="court-result">
            <Spots picks={draft.picks} number={(p) => (reveal.shows(p) ? rating.players[p] : undefined)} fresh={reveal.last} />
          </Court>
        </div>
      </div>

      <div className="result-panel">
        <section>
          <h2>{whole(r.lines)}</h2>
          <dl className="team-lines">
            {LINES.map((k) => (
              <div key={k}>
                <dt>{r.line[k]}</dt>
                <dd><span className="meter" aria-hidden="true"><span style={{ width: `${rating.lines[k]}%` }} /></span><b>{rating.lines[k]}</b></dd>
              </div>
            ))}
          </dl>
        </section>

        {good.length > 0 && <Notes title={title ? r.wonIt : r.worked} good items={good.map((n) => words.note(n, draft.picks))} />}
        {/* Nothing cost you anything when you won it all. After a perfect record one small remark is plenty. */}
        {bad.length > 0 && <Notes title={run.perfect ? r.picky : title ? r.close : r.cost} items={(run.perfect ? bad.slice(0, 1) : bad).map((n) => words.note(n, draft.picks))} />}

        <section>
          <h2>{whole(r.seven)}</h2>
          <ul className="seven">
            {POSITIONS.map((p) => {
              const c = card(draft.picks[p])
              if (!c) return null
              const from = teamWord(c.teamId)
              return (
                <li key={p} className="row">
                  <span className="sr">{words.player(c, { numbers: true, ovr: rating.players[p], as: { pos: p, team: from, era: eraOf(c) } })}</span>
                  <PlayerRow card={c} showNumbers value={rating.players[p]} note={<span><TeamMark id={c.teamId} small />{whole(r.as(p, from, c.decade ? undefined : c.era))}</span>} />
                </li>
              )
            })}
          </ul>
        </section>

        <section>
          <h2>{whole(r.matches)}</h2>
          <MatchList run={run} />
        </section>

        {run.tables.length > 0 && (
          <details className="tables">
            <summary>{run.tables.length > 1 ? r.tables : run.tables[0] && caption(run.tables[0])}</summary>
            {run.tables.map((x) => <Table key={x.stage} title={caption(x)} named={run.tables.length > 1} stage={x.stage} rows={x.rows} />)}
          </details>
        )}

        <button type="button" className="btn btn-plain change" onClick={() => go('home')}>{whole(r.change)}</button>
      </div>

      <div className="result-actions">
        <button type="button" className={`btn btn-plain ${waiting ? 'is-busy' : ''}`} aria-busy={waiting} aria-disabled={waiting} onClick={onShare}>{whole(r.share)}</button>
        <button type="button" className="btn btn-main" onClick={again}>{whole(drafts.free ? r.resume : draft.mode.daily ? r.another : r.again)}</button>
      </div>

      {sharing && <ShareSheet image={picture} text={text} onClose={() => back('result', slot)} />}
    </main>
  )
}

function Notes({ title, items, good = false }: { title: string; items: string[]; good?: boolean }) {
  return (
    <section>
      <h2>{whole(title)}</h2>
      <ul className="notes">{items.map((t) => <li key={t}>{good ? <Plus /> : <Minus />}<span>{whole(t)}</span></li>)}</ul>
    </section>
  )
}

const COLUMNS = ['played', 'w', 'd', 'l', 'diff', 'pts'] as const

/** A single table has its name on the button that opens it already. */
function Table({ title, named, stage, rows }: { title: string; named: boolean } & Pick<Run['tables'][number], 'stage' | 'rows'>) {
  const { t, teamName } = useWords()
  const c = t.result.columns
  return (
    <table>
      <caption className={named ? '' : 'sr'}>{title}</caption>
      <thead>
        <tr>
          <th scope="col"><abbr title={c.place.long}>{c.place.short}</abbr></th>
          <th scope="col">{c.team}</th>
          {COLUMNS.map((k) => <th key={k} scope="col"><abbr title={c[k].long}>{c[k].short}</abbr></th>)}
        </tr>
      </thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={r.id} className={r.you ? 'is-you' : ''}>
            <td>{i + 1}</td>
            <th scope="row">{r.you ? t.result.seven : <><TeamMark id={r.id} small />{whole(teamName(r.id, r.name))}</>}</th>
            <td>{r.played}</td><td>{r.w}</td><td>{r.d}</td><td>{r.l}</td>
            <td>{r.gf > r.ga ? `+${r.gf - r.ga}` : r.gf - r.ga}</td><td><b>{t.result.points({ ...r, stage })}</b></td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function ShareSheet({ image, text, onClose }: { image: Blob | null; text: string; onClose: () => void }) {
  const s = useWords().t.share
  const [said, say] = useState('')
  const [url, setUrl] = useState('')
  useEffect(() => {
    if (!image) return
    const u = URL.createObjectURL(image)
    setUrl(u)
    return () => URL.revokeObjectURL(u)
  }, [image])
  const onSave = (blob: Blob) => { saveImage(blob); say(s.saved) }
  // The iPhone app has no downloads, but there the share menu always opens.
  const onCopyImage = async (blob: Blob) => {
    if (await copyImage(blob)) say(s.imageCopied)
    else if (!isNative) onSave(blob)
  }
  // Where the button is blocked. The joiners of whole.ts are only for the screen.
  const onCopyByHand = (e: ClipboardEvent) => { e.preventDefault(); e.clipboardData.setData('text/plain', plain(String(getSelection()))) }
  return (
    <Sheet title={s.title} onClose={onClose}>
      {url && <img className="share-image" src={url} width={1080} height={1350} alt={s.alt} />}
      <div className="share-btns">
        {image && canCopyImage() && <button type="button" className="btn btn-main" onClick={() => void onCopyImage(image)}>{whole(s.copyImage)}</button>}
        {image && !canCopyImage() && !isNative && <button type="button" className="btn btn-main" onClick={() => onSave(image)}>{whole(s.save)}</button>}
        <button type="button" className="btn btn-plain" onClick={async () => say((await copyText(text)) ? s.copied : s.copyBlocked)}>{whole(s.copy)}</button>
      </div>
      <p className="share-said" role="status">{said}</p>
      <p className="share-text" onCopy={onCopyByHand}>{text.split('\n').map(whole).join('\n')}</p>
    </Sheet>
  )
}
