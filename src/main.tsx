import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './ui/App'
import { startLanguage } from './ui/store'
import './ui/fonts.css'
import './ui/styles.css'
import './ui/team.css'

// The language is there before anything is drawn, so nobody sees the game change its words.
void startLanguage().then(() => createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>))
