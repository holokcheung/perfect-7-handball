import { useEffect, useState } from 'react'
import { COINS } from '../engine/tuning'
import { back, go } from './router'
import { Sheet } from './Sheet'
import { whole } from './whole'
import { useWords } from './words'

export function HowTo() {
  const { t } = useWords()
  const h = t.how
  const styles = [['open', h.open], ['memory', h.memory], ['budget', h.budget(COINS)]] as const
  return (
    <Sheet title={h.title} onClose={() => back()}>
      <h3>{h.draft}</h3>
      <ol className="steps">
        <li>{h.step1}</li>
        <li>{h.step2}</li>
        <li>{h.step3}</li>
      </ol>
      <p>{h.rerolls}</p>

      <h3>{h.legends}</h3>
      <p>{h.legends1}</p>
      <p>{h.legends2}</p>

      <h3>{h.good}</h3>
      <p>{h.good1}</p>
      <p>{h.good2}</p>

      <h3>{h.matches}</h3>
      <p>{whole(h.matches1)}</p>
      <p>{whole(h.matches2)}</p>

      <h3>{h.styles}</h3>
      <dl>{styles.map(([s, text]) => <div key={s}><dt>{t.home.style[s].label}</dt><dd>{text}</dd></div>)}</dl>

      <h3>{h.daily}</h3>
      <p>{h.daily1}</p>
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
  return main.innerHTML.replace(/(<\/?)h2\b/g, '$1h3')
}

export function Page({ name }: { name: PageName }) {
  const { t, lang } = useWords()
  const [html, setHtml] = useState('')
  useEffect(() => {
    let gone = false
    void PAGES[`../../public/${page(name, lang).slice(2)}`]?.().then((text) => { if (!gone) setHtml(inside(text)) })
    return () => { gone = true }
  }, [name, lang])
  return (
    <Sheet title={name === 'privacy' ? t.about.privacyLink : t.about.supportLink} onClose={() => back('about')}>
      {/* Our own files from public/, bundled with the app. */}
      <div className="page" dangerouslySetInnerHTML={{ __html: html }} />
    </Sheet>
  )
}

export function About() {
  const { t } = useWords()
  const a = t.about
  return (
    <Sheet title={a.title} onClose={() => back()}>
      <h3>{a.opinion}</h3>
      <p>{a.opinion1}</p>
      <h3>{a.unofficial}</h3>
      <p>{a.unofficial1}</p>
      <h3>{a.sources}</h3>
      <p>{a.sources1}</p>
      <h3>{a.free}</h3>
      <p>{a.free1}</p>
      <h3>{a.privacy}</h3>
      <p>{a.privacy1}</p>
      <ul className="pages">
        <li><a href="#/privacy" onClick={(e) => { e.preventDefault(); go('privacy') }}>{a.privacyLink}</a></li>
        <li><a href="#/support" onClick={(e) => { e.preventDefault(); go('support') }}>{a.supportLink}</a></li>
      </ul>
      <h3>{a.fonts}</h3>
      <p>{a.fonts1}</p>
    </Sheet>
  )
}
