import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './ui/App'
import { startLanguage } from './ui/store'
import './ui/fonts.css'
import './ui/styles.css'
import './ui/team.css'

/** The big letters are there from the first moment, too, so that nothing moves. But nobody waits long for a font. */
const bigLetters = () => Promise.race([document.fonts?.load('900 26px Anybody'), new Promise((done) => setTimeout(done, 300))]).catch(() => { /* they come later */ })

// The language is there before anything is drawn, so nobody sees the game change its words.
void Promise.all([startLanguage(), bigLetters()]).then(() => createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>))
