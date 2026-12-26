import { Component, useEffect, useRef, type ReactNode } from 'react'
import { current } from '../i18n'
import { ready } from '../native'
import './doubleTap'
import { DraftScreen } from './DraftScreen'
import { Home } from './Home'
import { About, HowTo, Page } from './Info'
import { ResultScreen } from './ResultScreen'
import { swap, under, useRoute } from './router'
import { RunScreen } from './RunScreen'
import { wipe } from './storage'
import { isSecret, useSave } from './store'
import { useWords } from './words'

function Screens() {
  const { screen, slot } = useRoute()
  const save = useSave()
  const { t } = useWords()
  const draft = save.drafts[slot]
  const finished = save.finished[slot]
  const base = under(screen)
  // A link to a draft or result that isn't there leads home. One to a result whose matches nobody has seen leads to them:
  // behind the second game of a visit lies the result of the first, and the back button would tell how the second one ends.
  const lost = (base === 'draft' && !draft) || ((base === 'run' || base === 'result') && !finished)
  const instead = lost ? 'home' : base === 'result' && finished && isSecret(finished) ? 'run' : undefined

  useEffect(() => { if (instead) swap(instead, slot) }, [instead, slot])

  useEffect(() => { document.title = t.title[screen] }, [t, screen])

  // Opening or closing a sheet changes nothing below it: the page stays where it was, and the dialog gives focus back itself.
  const here = `${base}/${slot}`
  const before = useRef(here)
  useEffect(() => {
    if (before.current === here) return
    before.current = here
    window.scrollTo(0, 0)
    document.querySelector<HTMLElement>('main h1')?.focus({ preventScroll: true })
  }, [here])

  if (instead) return null
  if (base === 'draft' && draft) return <DraftScreen key={draft.seed} draft={draft} slot={slot} />
  if (base === 'run' && finished) return <RunScreen key={finished.draft.seed} finished={finished} slot={slot} />
  if (base === 'result' && finished) return <ResultScreen key={finished.draft.seed} finished={finished} slot={slot} sharing={screen === 'share'} />
  return (
    <>
      <Home />
      {screen === 'how' && <HowTo />}
      {/* A page lies on top of About, which stays open below it: closing the page leads back to the line it was opened from. */}
      {(screen === 'about' || screen === 'privacy' || screen === 'support') && <About />}
      {(screen === 'privacy' || screen === 'support') && <Page key={screen} name={screen} />}
    </>
  )
}

/** If saved data ever trips the app up, this is the way out. */
class Safety extends Component<{ children: ReactNode }, { broken: boolean }> {
  override state = { broken: false }
  static getDerivedStateFromError() { return { broken: true } }
  override render() {
    if (!this.state.broken) return this.props.children
    const t = current().t.broken
    return (
      <main className="broken">
        <h1>{t.title}</h1>
        <p>{t.text}</p>
        <button type="button" className="btn btn-main btn-big" onClick={() => { wipe(); location.hash = '#/'; location.reload() }}>{t.fresh}</button>
        <button type="button" className="btn btn-plain" onClick={() => location.reload()}>{t.again}</button>
      </main>
    )
  }
}

/**
 * Letters like ğ and ș are in files of their own, and a browser only fetches those when such a name comes up. By then the
 * connection may be gone, so they come right behind the letters of the first page.
 */
const rareLetters = () => void document.fonts?.ready
  .then(() => Promise.all(['Anybody', '"Familjen Grotesk"'].map((family) => document.fonts.load(`700 1em ${family}`, 'ğ'))))
  .catch(() => { /* then they come with the first name that needs them */ })

export function App() {
  useEffect(ready, [])
  useEffect(rareLetters, [])
  return <Safety><Screens /></Safety>
}
