import { useSyncExternalStore } from 'react'
import { bestKey, compareRuns, dailySeed, newDraft, play, rate } from '../engine'
import type { Draft, Run } from '../engine/types'
import { current, detect, LANGS, use, type Lang } from '../i18n'
import { data } from './data'
import { renew } from './renew'
import type { Slot } from './router'
import { dailyMode, freeMode, KEY, load, returning, store, type Finished, type Save, type Settings } from './storage'

let save: Save | null = null
const listeners = new Set<() => void>()

const get = (): Save => (save ??= load())

function set(next: Save) {
  save = next
  store(next)
  listeners.forEach((l) => l())
}

/** Forget what is in memory and read the disk again. */
export function reload() {
  save = null
  listeners.forEach((l) => l())
}
// Another tab saved something. Otherwise the older copy in this tab would overwrite it, or play the daily draw again.
window.addEventListener('storage', (e) => {
  if (e.key !== KEY && e.key !== null) return
  reload()
  const { lang } = get()
  if (lang && lang !== current().lang) void use(lang).catch(() => { /* this tab stays as it is */ })
})

export const useSave = () => useSyncExternalStore((cb) => { listeners.add(cb); return () => listeners.delete(cb) }, get)

export const today = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

const randomSeed = () => Array.from(crypto.getRandomValues(new Uint32Array(2)), (n) => n.toString(36)).join('')

/**
 * Before the first paint: the language chosen earlier, otherwise the one of the device. English is always there.
 * Before there was Simplified Chinese, a device that asks for it got Traditional. Who has a save from then keeps that,
 * and so that nobody new is taken for one of them, what such a device gets is written down.
 */
export async function startLanguage() {
  // The folder of a language on the website, like /de/, leads to the game with ?lang=de. That is a choice like the one in the menu.
  const folder = LANGS.find((l) => l === new URLSearchParams(location.search).get('lang'))
  if (folder) {
    set({ ...get(), lang: folder })
    history.replaceState(history.state, '', location.pathname + location.hash)
  }
  const { lang } = get()
  const found = lang ?? detect(navigator.languages)
  const gets = !lang && found === 'cn' && returning() ? 'zh' : found
  // Before it has loaded: a draft in English, because the file didn't come, would look like a save from back then.
  if (!lang && found === 'cn') set({ ...get(), lang: gets })
  try { await use(gets) } catch { renew() /* and English until then */ }
}

/** Switches at once and remembers it. Fails when the language can't be loaded. */
export async function setLanguage(lang: Lang) {
  try { await use(lang) } catch (e) {
    renew(() => set({ ...get(), lang }))
    throw e
  }
  // Unless another one was chosen while this one was loading.
  if (current().lang === lang) set({ ...get(), lang })
}

/** On, unless somebody has turned it off. */
export const soundOn = (s: Save = get()) => s.sound !== false

export function setSound(on: boolean) {
  const { sound: _, ...rest } = get()
  set(on ? rest : { ...rest, sound: false })
}

export const setSettings = (settings: Settings) => set({ ...get(), settings })

export const setDraft = (slot: Slot, draft: Draft) => set({ ...get(), drafts: { ...get().drafts, [slot]: draft } })

/** The result of a daily draw, if it has been played. */
export const dailyResult = (s: Save, date: string): Run | undefined => s.best[bestKey(dailyMode(date))]

export const startFree = (settings: Settings) => setDraft('free', newDraft(freeMode(settings), randomSeed(), data))

/** Starts today's daily draw. There is one go a day. */
export function startDaily() {
  const date = today()
  if (!dailyResult(get(), date)) setDraft('daily', newDraft(dailyMode(date), dailySeed(date), data))
}

/** The best list keeps scores, not the league tables behind them. */
const slim = (run: Run): Run => ({ ...run, tables: [] })

/** Files a completed draft and its result, and works out whether it beats an earlier one. */
export function finish(slot: Slot, draft: Draft) {
  const s = get()
  const run = play(draft, data)
  const key = bestKey(draft.mode)
  const before = s.best[key]
  // The first result is the best one too, but there is nothing to celebrate yet.
  const best = !!before && compareRuns(run, before) > 0
  const drafts = { ...s.drafts }
  delete drafts[slot]
  set({
    ...s,
    drafts,
    finished: { ...s.finished, [slot]: { draft, run, rating: rate(draft.picks, data, run), best, unseen: true } },
    best: best || !before ? { ...s.best, [key]: slim(run) } : s.best,
  })
}

/** Whose matches were watched or skipped a moment ago. Nothing else leads to a result that has not been opened yet. */
let watched: string | undefined
export const watch = (slot: Slot) => { watched = get().finished[slot]?.draft.seed }
/** Too early for its result, whatever address or way back leads there. */
export const isSecret = ({ unseen, draft }: Finished) => !!unseen && draft.seed !== watched

/** The result has been opened, so from now on it is no secret any more. */
export function seen(slot: Slot) {
  const { finished } = get()
  const one = finished[slot]
  if (one?.unseen) set({ ...get(), finished: { ...finished, [slot]: { ...one, unseen: undefined } } })
}
