import { useEffect, useState, type MouseEvent } from 'react'
import { COINS } from '../engine/tuning'
import { copyText } from '../native'
import { back, go } from './router'
import { Sheet } from './Sheet'
import { renew } from './renew'
import { prose, whole } from './whole'
import { useWords } from './words'

/** A paragraph. In Korean, Safari leaves an opening quote behind at the end of a line, unless the words it opens are an element of their own. */
const say = (text: string) => prose(text).split(/(‘[^’]+’)/).map((part, i) => (i % 2 ? <span key={i} className="one">{part}</span> : part))

export function HowTo() {
  const { t } = useWords()
  const h = t.how
  const styles = [['open', h.open], ['memory', h.memory], ['budget', h.budget(COINS)]] as const
  return (
    <Sheet title={h.title} onClose={() => back()}>
      <h3>{whole(h.draft)}</h3>
      <ol className="steps">
        <li><span>{say(h.step1)}</span></li>
        <li><span>{say(h.step2)}</span></li>
        <li><span>{say(h.step3)}</span></li>
      </ol>
      <p>{say(h.rerolls)}</p>

      <h3>{whole(h.legends)}</h3>
      <p>{say(h.legends1)}</p>
      <p>{say(h.legends2)}</p>

      <h3>{whole(h.good)}</h3>
      <p>{say(h.good1)}</p>
      <p>{say(h.good2)}</p>

      <h3>{whole(h.matches)}</h3>
      <p>{say(h.matches1)}</p>
      <p>{say(h.matches2)}</p>
      <p>{say(h.matches3)}</p>

      <h3>{whole(h.styles)}</h3>
      <dl>{styles.map(([s, text]) => <div key={s}><dt>{t.home.style[s].label}</dt><dd>{say(text)}</dd></div>)}</dl>

      <h3>{whole(h.daily)}</h3>
      <p>{say(h.daily1)}</p>
    </Sheet>
  )
}

type PageName = 'privacy' | 'support'
/** Privacy and support are plain pages next to the app: ./privacy.html in English, ./de/privacy.html in German. */
export const page = (name: PageName, lang: string) => `./${lang === 'en' ? '' : `${lang}/`}${name}.html`

/* The same pages inside the app, which would otherwise leave the game for a page without a way back that feels like one. */
const PAGES = import.meta.glob<string>('../../public/{,*/}{privacy,support}.html', { query: '?raw', import: 'default' })

/** What a page says, without its headline and its links back to the game, one heading level down because the sheet has the
    headline. Links between the two lead to the other sheet. */
function inside(html: string): string {
  const main = new DOMParser().parseFromString(html, 'text/html').querySelector('main')
  if (!main) return ''
  main.querySelector('h1')?.remove()
  main.querySelectorAll('.back').forEach((a) => (a.closest('p') ?? a).remove())
  main.querySelectorAll('a').forEach((a) => {
    const to = /(privacy|support)\.html$/.exec(a.getAttribute('href') ?? '')
    if (to) a.setAttribute('href', `#/${to[1]}`)
  })
  // The address gets a button that copies it. A page has no script and brings only the words for it.
  const { copy } = main.querySelector<HTMLElement>('.mail')?.dataset ?? {}
  if (copy) {
    const button = Object.assign(document.createElement('button'), { type: 'button', className: 'btn mail-copy', textContent: copy })
    const said = document.createElement('span')
    said.setAttribute('role', 'status')
    main.querySelector('.mail-do')?.append(button, said)
  }
  return main.innerHTML.replace(/(<\/?)h2\b/g, '$1h3').replace(/<\/a>(?=[。，、])/g, '$&\u2060').replace(/>[^<]+/g, prose)
}

export function Page({ name }: { name: PageName }) {
  const { t, lang } = useWords()
  const title = name === 'privacy' ? t.about.privacyLink : t.about.supportLink
  const [html, setHtml] = useState('')
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    let gone = false
    setFailed(false)
    PAGES[`../../public/${page(name, lang).slice(2)}`]?.().then((text) => { if (!gone) setHtml(inside(text)) }, () => { if (!gone) setFailed(true); renew() })
    return () => { gone = true }
  }, [name, lang])
  const onCopy = async ({ target, currentTarget: page }: MouseEvent<HTMLElement>) => {
    const mail = page.querySelector<HTMLElement>('.mail')
    const said = page.querySelector('.mail-do [role=status]')
    if (!mail || !said || !(target as Element).closest('.mail-copy')) return
    const done = await copyText(mail.textContent ?? '')
    // Where copying is blocked the address is at least selected already.
    if (!done) getSelection()?.selectAllChildren(mail)
    said.textContent = (done && mail.dataset.copied) || t.share.copyBlocked
  }
  return (
    <Sheet title={title} onClose={() => back('about')}>
      {failed ? (
        <div className="page">
          <p role="alert">{whole(t.about.pageFailed)}</p>
          <p><a href={page(name, lang)}>{whole(title)}</a></p>
        </div>
      ) : (
        /* Our own files from public/, bundled with the app. */
        <div className="page" onClick={(e) => void onCopy(e)} dangerouslySetInnerHTML={{ __html: html }} />
      )}
    </Sheet>
  )
}

/** All licences word for word, inside the app: a link to the file would leave the iPhone app without a way back. */
function Licences({ label, failed }: { label: string; failed: string }) {
  const [text, setText] = useState('')
  const load = () => void import('../../public/licences.txt?raw').then((file) => setText(file.default)).catch(() => { setText(failed); renew() })
  return <details className="licences" onToggle={load}><summary>{label}</summary><pre lang={text === failed ? undefined : 'en'}>{text}</pre></details>
}

export function About() {
  const { t } = useWords()
  const a = t.about
  return (
    <Sheet title={a.title} onClose={() => back()}>
      <h3>{whole(a.opinion)}</h3>
      <p>{say(a.opinion1)}</p>
      <h3>{whole(a.unofficial)}</h3>
      <p>{say(a.unofficial1)}</p>
      <h3>{whole(a.sources)}</h3>
      <p>{say(a.sources1)}</p>
      <h3>{whole(a.free)}</h3>
      <p>{say(a.free1)}</p>
      <h3>{whole(a.privacy)}</h3>
      <p>{say(a.privacy1)}</p>
      <ul className="pages">
        <li><a href="#/privacy" onClick={(e) => { e.preventDefault(); go('privacy') }}>{whole(a.privacyLink)}</a></li>
        <li><a href="#/support" onClick={(e) => { e.preventDefault(); go('support') }}>{whole(a.supportLink)}</a></li>
      </ul>
      <h3>{whole(a.fonts)}</h3>
      <p>{say(a.fonts1)}</p>
      <h3>{whole(a.flags)}</h3>
      <p>{say(a.flags1)}</p>
      <Licences label={a.licences} failed={a.licencesFailed} />
    </Sheet>
  )
}
