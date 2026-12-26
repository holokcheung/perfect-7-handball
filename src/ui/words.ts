import { names } from '../engine'
import { POSITIONS, type Card, type Draft, type Note, type Run, type TeamRating } from '../engine/types'
import { capital, useLanguage, type EraWord, type Language, type PlayerWords, type StatKey, type TeamWord } from '../i18n'
import { data as english, team } from './data'
import { inOne } from './han'
import { whole } from './whole'

/*
 * Between the game's ids and the words of a language. Nothing here is a word itself: it looks up who and what a text
 * is about, and the catalogue in src/i18n writes the sentence.
 */

const OUTFIELD: StatKey[] = ['att', 'ply', 'def', 'spd']
const KEEPER: StatKey[] = ['sav', 'out']
export const statsOf = (c: Card) => (c.pos[0] === 'GK' ? KEEPER : OUTFIELD)

/** The decade a card stands for. A legend has his own, the era of the others says it. */
export const eraOf = (c: Card): EraWord => c.decade ?? c.era

const SQUARE = { W: '🟩', D: '🟨', L: '🟥' }

/** The best player of a finished seven. The first position wins a tie. */
const star = (rating: TeamRating) => POSITIONS.reduce((a, b) => (rating.players[b] > rating.players[a] ? b : a))

function words({ lang, t, names: known }: Language) {
  /**
   * The game's data with every player spelled the way this language does it. It is swapped here, before anybody reads it, so
   * the engine's surnames, the sorting and every screen follow without knowing about it.
   */
  const spelled = (c: Card): Card => ({ ...c, name: known.players[c.personId] ?? c.name })
  const data = { ...english, cards: english.cards.map(spelled), retired: english.retired?.map(spelled) }
  const cards = new Map([...data.cards, ...(data.retired ?? [])].map((c) => [c.id, c]))
  const card = (id: string | undefined): Card | undefined => (id === undefined ? undefined : cards.get(id))

  /** A team's name in this language. `fallback` is the name a saved run has for a team that is no longer in the game. */
  const teamName = (id: string, fallback?: string) => known.teams[id] ?? fallback ?? team(id)?.name ?? id
  const teamWord = (id: string, fallback?: string): TeamWord => ({ id, kind: team(id)?.kind ?? 'nation', name: teamName(id, fallback) })
  const fact = (c: Card) => (c.fact === undefined ? undefined : known.facts[c.fact] ?? c.fact)
  /** Teams whose name is two to five Chinese letters, like 明斯克SKA. A line may break behind any of them, and "维斯普雷姆" is one word. */
  const teams = new RegExp(Object.values(known.teams).filter((x) => /^\p{Script=Han}{2,5}[A-Z]*$/u.test(x)).sort((a, b) => b.length - a.length).join('|'), 'g')
  /** The same for the screen. */
  const factShown = (c: Card) => whole((fact(c) ?? '').replace(teams, inOne))
  /** A fact without a translation comes in English, and the page has to say so: otherwise a screen reader reads it with the voice of the other language. */
  const factLang = (c: Card) => (lang === 'en' || c.fact === undefined || known.facts[c.fact] ? undefined : 'en')

  /** A player for a screen reader. Numbers and coins are only given when the player may see them, and without numbers nobody hears who a legend was either. */
  const player = (c: Card, show: { numbers?: boolean; coins?: boolean; ovr?: number; as?: PlayerWords['as'] }): string => t.player({
    name: c.name,
    pos: c.pos,
    as: show.as,
    legend: show.numbers && c.decade ? { decade: c.decade, fact: fact(c) ?? '' } : undefined,
    numbers: show.numbers ? { ovr: show.ovr ?? c.ovr, stats: statsOf(c).map((key) => ({ key, value: c[key] })) } : undefined,
    coins: show.coins ? c.price : undefined,
  })

  /** What stands under a disc on the court, and what the notes call him. */
  const surnames = (picks: Draft['picks']) => names(picks, data)

  const note = (x: Note, picks: Draft['picks']): string => {
    const surname = surnames(picks)
    const [a, b] = x.who
    const texts = t.notes[x.id]
    const say = texts[x.wording] ?? texts[0]
    const at = a ?? 'GK'
    return capital(say({
      a: inOne((a && surname[a]) ?? ''),
      b: inOne((b && surname[b]) ?? ''),
      at,
      main: card(picks[at])?.pos[0] ?? at,
      team: x.match ? teamWord(x.match.opponent.id, x.match.opponent.name) : teamWord(x.where?.teamId ?? ''),
      era: x.where?.era ?? 'now',
      count: x.count ?? 0,
      us: x.match?.us ?? 0,
      them: x.match?.them ?? 0,
    }), t.locale)
  }

  /** At most six lines: how it went, the matches (a season in three rows), the grade, the link. */
  const shareText = (draft: Draft, rating: TeamRating, run: Run, url: string): string => {
    const said = { ...run, daily: draft.mode.daily, style: draft.mode.style, grade: rating.grade, star: surnames(draft.picks)[star(rating)] ?? '' }
    const squares = run.matches.map((m) => SQUARE[m.result])
    // Twelve squares are as many as fit in one line of a chat on a phone.
    const rows = [0, 12, 24].map((from) => squares.slice(from, from + 12)).filter((row) => row.length)
    return [t.share.first(said), ...rows.map((r) => r.join('')), t.share.last(said), url].filter(Boolean).join('\n')
  }

  /** What was played: "Daily draw, Wednesday 13 January" or "National teams, all time, easy". */
  const played = ({ mode }: Draft) => (mode.daily ? t.daily.heading(mode.daily) : t.mode(mode))

  return { lang, t, data, card, surnames, teamName, teamWord, fact, factLang, factShown, player, note, shareText, played }
}
export type Words = ReturnType<typeof words>

const made = new WeakMap<Language, Words>()
/** The words of a language. Made once, so a component can use them as a dependency. */
export function wordsOf(language: Language): Words {
  let w = made.get(language)
  if (!w) made.set(language, (w = words(language)))
  return w
}
export const useWords = () => wordsOf(useLanguage())
