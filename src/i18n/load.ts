import type { Lang } from './app'
import type { Texts } from './en'

/** Team names by team id, player facts by their English text, player names by person id. What is missing stays English. */
export interface Names { teams: Record<string, string>; facts: Record<string, string>; players: Record<string, string> }
/** The same in the files the data build writes. */
type File = Partial<Record<'teams' | 'facts' | 'names', Record<string, string>>>

type Other = Exclude<Lang, 'en'>

const TEXTS: Record<Other, () => Promise<{ default: Texts }>> = {
  de: () => import('./de'),
  fr: () => import('./fr'),
  da: () => import('./da'),
  ja: () => import('./ja'),
  ko: () => import('./ko'),
  zh: () => import('./zh'),
  cn: () => import('./cn'),
}
/** Every file with a name of two letters. game.json is not a language. */
const NAMES = import.meta.glob<File>('../data/??.json', { import: 'default' })

export const loadTexts = async (lang: Other): Promise<Texts> => (await TEXTS[lang]()).default

export async function loadNames(lang: Other): Promise<Names> {
  const found = await NAMES[`../data/${lang}.json`]?.()
  return { teams: found?.teams ?? {}, facts: found?.facts ?? {}, players: found?.names ?? {} }
}
