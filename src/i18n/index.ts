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

/** Written in traditional letters unless a device says otherwise: Hong Kong, Macau, Taiwan, and Cantonese wherever it is spoken. */
const TRADITIONAL = ['hant', 'hk', 'mo', 'tw', 'yue']

/**
 * The first language of the device that the game speaks, otherwise English. "de-AT" counts as German. Chinese comes in
 * two kinds of letters. The script of a device decides, then the place, and a plain "zh" gets the simplified ones, as in
 * Unicode's table of likely subtags.
 */
export function detect(wanted: readonly string[] | undefined): Lang {
  for (const w of wanted ?? []) {
    const parts = w.toLowerCase().split('-')
    if (parts[0] === 'zh' || parts[0] === 'yue') return !parts.includes('hans') && parts.some((p) => TRADITIONAL.includes(p)) ? 'zh' : 'cn'
    const found = LANGS.find((l) => l === parts[0])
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
