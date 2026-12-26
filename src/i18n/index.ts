import { useSyncExternalStore } from 'react'
import { HTML_LANG, LANGS, type Lang } from './app'
import en, { type Texts } from './en'
import { loadNames, loadTexts, type Names } from './load'

export * from './app'
export { capital } from './format'
export type { Texts }
export type * from './types'

/** One language, ready to use. Changing the language swaps the whole object, so every screen that reads it draws again. */
export interface Language { lang: Lang; t: Texts; names: Names }

const ENGLISH: Language = { lang: 'en', t: en, names: { teams: {}, facts: {}, players: {} } }

let now = ENGLISH
let asked: Lang = 'en'
const listeners = new Set<() => void>()

export const current = () => now
export const useLanguage = () => useSyncExternalStore((cb) => { listeners.add(cb); return () => listeners.delete(cb) }, current)

/**
 * The first language of the device that the game speaks, otherwise English. "de-AT" counts as German. The game has one
 * Chinese, for Hong Kong, and everybody whose device speaks any Chinese gets it. Cantonese has a code of its own.
 */
export function detect(wanted: readonly string[] | undefined): Lang {
  for (const w of wanted ?? []) {
    const code = w.toLowerCase().split('-')[0]
    const found = LANGS.find((l) => l === (code === 'yue' ? 'zh' : code))
    if (found) return found
  }
  return 'en'
}

/** Loads a language and switches to it at once, everywhere. Fails when its file can't be loaded, and then nothing changes. */
export async function use(lang: Lang): Promise<void> {
  asked = lang
  let next = ENGLISH
  if (lang !== 'en') {
    const [t, names] = await Promise.all([loadTexts(lang), loadNames(lang)])
    next = { lang, t, names }
  }
  // Someone who changes their mind while the first file is loading gets the last one they asked for.
  if (asked === lang) show(next)
}

function show(next: Language) {
  now = next
  document.documentElement.lang = HTML_LANG[next.lang]
  document.querySelector('meta[name="description"]')?.setAttribute('content', next.t.description)
  listeners.forEach((l) => l())
}

/** Only for tests: changes the words on screen without another language. */
export const pretend = (change: (t: Texts) => Texts, names: Partial<Names> = {}) => show({ lang: now.lang, t: change(now.t), names: { ...now.names, ...names } })
