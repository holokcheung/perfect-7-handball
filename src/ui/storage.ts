import { pool } from '../engine'
import { DECADES, NOTE_IDS, POSITIONS, type Draft, type Kind, type Mode, type Pool, type Run, type Style, type TeamRating } from '../engine/types'
import { LANGS, type Lang } from '../i18n/app'
import { data, team } from './data'
import type { Slot } from './router'

/* Everything the app remembers lives here, under one key with one version number. */
export const KEY = 'perfect-seven'
const VERSION = 1

export interface Settings { kind: Kind; pool: Pool; style: Style }
/** A finished game. The run and the rating are kept as they were, so an update of the game never changes a result. */
export interface Finished {
  draft: Draft
  run: Run
  rating: TeamRating
  best: boolean
  /** The result has not been opened yet. It is known since the seventh pick, but until then nothing may give it away. */
  unseen?: boolean
}

export interface Save {
  v: typeof VERSION
  settings: Settings
  /** Only there once the player has chosen a language, and for Simplified Chinese (see startLanguage). Until then the device decides. */
  lang?: Lang
  /** Only there once somebody has turned the sound off. */
  sound?: false
  drafts: Partial<Record<Slot, Draft>>
  finished: Partial<Record<Slot, Finished>>
  /** Best run for each combination of choices. The key comes from the engine. */
  best: Record<string, Run>
}

export const fresh = (): Save => ({
  v: VERSION,
  settings: { kind: 'nation', pool: 'alltime', style: 'open' },
  drafts: {},
  finished: {},
  best: {},
})

const isObject = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x)
const oneOf = <T extends string>(x: unknown, all: readonly T[], otherwise: T): T => all.find((a) => a === x) ?? otherwise

const isNumber = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x)
const hasNumbers = (x: unknown, keys: readonly string[]) => isObject(x) && keys.every((k) => isNumber(x[k]))
const hasStrings = (x: unknown, keys: readonly string[]) => isObject(x) && keys.every((k) => typeof x[k] === 'string')

const KINDS = ['nation', 'club'] as const
const POOLS = ['alltime', 'now'] as const
const STYLES = ['open', 'memory', 'budget'] as const
const isMode = (x: unknown) =>
  isObject(x) && KINDS.some((k) => k === x.kind) && POOLS.some((p) => p === x.pool) && STYLES.some((s) => s === x.style) &&
  (x.daily === undefined || (typeof x.daily === 'string' && !Number.isNaN(Date.parse(x.daily))))

const CARDS = new Set([...data.cards, ...(data.retired ?? [])].map((c) => c.id))
const ERAS: readonly unknown[] = [...DECADES, 'legends', 'now']
const isPos = (x: unknown) => POSITIONS.some((p) => p === x)
const isSpin = (x: unknown) => isObject(x) && !!team(String(x.teamId)) && ERAS.includes(x.era)

/** A draft is only usable while every team, decade and player in it is still in the game. */
function usable(x: unknown): x is Draft {
  if (!isObject(x) || x.v !== 1 || !isMode(x.mode) || !isSpin(x.spin) || !isObject(x.picks) || !hasNumbers(x.rerolls, ['team', 'era'])) return false
  if (typeof x.seed !== 'string' || !hasNumbers(x, ['round', 'coins']) || !Array.isArray(x.order) || !Array.isArray(x.history)) return false
  if (!x.history.every(isSpin) || !x.order.every((id) => CARDS.has(String(id)))) return false
  const picks = Object.entries(x.picks)
  if (x.done === true && picks.length !== POSITIONS.length) return false
  return picks.every(([pos, id]) => isPos(pos) && CARDS.has(String(id)))
}

/** New player data can leave an old spin without players, or make the rest of the seven too expensive. */
function playable(draft: Draft): boolean {
  try {
    return !draft.done && pool(draft, data).some((e) => e.open.length > 0)
  } catch {
    return false
  }
}

const FINISHES: readonly unknown[] = ['champion', 'silver', 'bronze', 'fourth', 'quarter-final', 'main-round', 'group', 'league']
const STAGES: readonly unknown[] = ['group', 'main', 'quarter', 'semi', 'bronze', 'final', 'league']
const DECIDED: readonly unknown[] = [undefined, 'extra-time', 'shoot-out']
const LINES = ['goalkeeping', 'defence', 'attack', 'playmaking', 'pace'] as const

/* The screens turn these ids into words, so an id nobody knows any more would leave them speechless. */
const isMatch = (x: unknown) =>
  isObject(x) && hasNumbers(x, ['n', 'us', 'them']) && hasStrings(x.opponent, ['id', 'name', 'short']) &&
  STAGES.includes(x.stage) && ['W', 'D', 'L'].some((r) => r === x.result) && DECIDED.includes(x.decidedBy) &&
  (x.level === undefined || (Array.isArray(x.level) && x.level.every(isNumber)))
const isTable = (x: unknown) =>
  isObject(x) && STAGES.includes(x.stage) && Array.isArray(x.rows) &&
  x.rows.every((r) => hasStrings(r, ['id', 'name']) && hasNumbers(r, ['played', 'w', 'd', 'l', 'gf', 'ga', 'pts']))
const isRun = (x: unknown): x is Run =>
  isObject(x) && KINDS.some((k) => k === x.kind) && hasNumbers(x, ['w', 'd', 'l']) && FINISHES.includes(x.finish) && (x.finish !== 'league' || isNumber(x.place)) &&
  Array.isArray(x.matches) && x.matches.length > 0 && x.matches.every(isMatch) && Array.isArray(x.tables) && x.tables.every(isTable)
const isNote = (x: unknown) =>
  isObject(x) && NOTE_IDS.some((id) => id === x.id) && Array.isArray(x.who) && x.who.every(isPos) && (String(x.id).startsWith('match-') ? isMatch(x.match) : x.match === undefined)
const isRating = (x: unknown): x is TeamRating =>
  isObject(x) && isNumber(x.ovr) && typeof x.grade === 'string' && hasNumbers(x.lines, LINES) && hasNumbers(x.players, POSITIONS) && Array.isArray(x.notes) && x.notes.every(isNote)

function clean(x: unknown): Save {
  const out = fresh()
  if (!isObject(x) || x.v !== VERSION) return out
  if (isObject(x.settings)) {
    out.settings = {
      kind: oneOf(x.settings.kind, KINDS, 'nation'),
      pool: oneOf(x.settings.pool, POOLS, 'alltime'),
      style: oneOf(x.settings.style, STYLES, 'open'),
    }
  }
  const lang = LANGS.find((l) => l === x.lang)
  if (lang) out.lang = lang
  if (x.sound === false) out.sound = false
  for (const slot of ['free', 'daily'] as const) {
    const draft = isObject(x.drafts) ? x.drafts[slot] : undefined
    if (usable(draft) && playable(draft)) out.drafts[slot] = draft
    const finished = isObject(x.finished) ? x.finished[slot] : undefined
    if (isObject(finished) && usable(finished.draft) && finished.draft.done && isRun(finished.run) && isRating(finished.rating)) {
      out.finished[slot] = { draft: finished.draft, run: finished.run, rating: finished.rating, best: finished.best === true, ...(finished.unseen === true && { unseen: true }) }
    }
  }
  if (isObject(x.best)) {
    for (const [key, run] of Object.entries(x.best)) {
      if (isRun(run)) out.best[key] = run
    }
  }
  return out
}

export function load(): Save {
  try {
    return clean(JSON.parse(localStorage.getItem(KEY) ?? 'null'))
  } catch {
    return fresh()
  }
}

/** Somebody has played here before. */
export function returning(): boolean {
  try { return localStorage.getItem(KEY) !== null } catch { return false }
}

export function store(save: Save) {
  // Private browsing and full disks throw. The game carries on, it just won't be remembered.
  try { localStorage.setItem(KEY, JSON.stringify(save)) } catch { /* nothing to do */ }
}

/** Forgets everything except the language and whether there is sound. */
export function wipe() {
  const { lang, sound } = load()
  store({ ...fresh(), ...(lang && { lang }), ...(sound === false && { sound }) })
}

export const freeMode = (s: Settings): Mode => ({ ...s })
export const dailyMode = (date: string): Mode => ({ kind: 'nation', pool: 'alltime', style: 'open', daily: date })
