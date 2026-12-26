import { cardById, cardsOf, decadeOf } from './lookup'
import { matchNote } from './matchNote'
import { hash } from './rng'
import { ATTACK, DEFENCE, GOALKEEPING, GRADES, OUT_OF_POSITION, PACE, PLAYMAKING, shortfall, THRESHOLD, TOGETHER, TOGETHER_MAX, WEIGHT, WRONG_HAND } from './tuning'
import { POSITIONS, type Card, type Draft, type GameData, type LineKey, type Note, type NoteId, type Pos, type Run, type TeamRating } from './types'

export type Seven = Record<Pos, Card>

const clamp = (n: number) => Math.min(99, Math.max(0, n))
const wrongHand = (card: Card, pos: Pos) => (pos === 'RB' || pos === 'RW') && card.hand === 'R'

export function playerRating(card: Card, pos: Pos): number {
  return clamp(card.ovr - (card.pos[0] === pos ? 0 : OUT_OF_POSITION) - (wrongHand(card, pos) ? WRONG_HAND : 0))
}

/** The backs and the pivot, best defender first. They play the middle of a 6-0. */
const middle = (s: Seven) => (['LB', 'CB', 'RB', 'PV'] as Pos[]).sort((a, b) => s[b].def - s[a].def)

function teamLines(s: Seven): Record<LineKey, number> {
  const best = middle(s)
  const mix = (weights: Partial<Record<Pos, number>>, number: (card: Card) => number) =>
    POSITIONS.reduce((sum, p) => sum + (weights[p] ?? 0) * number(s[p]), 0)
  return {
    goalkeeping: GOALKEEPING.saves * s.GK.sav + GOALKEEPING.outlet * s.GK.out,
    defence: DEFENCE.reduce((sum, weight, i) => sum + weight * s[best[i]!].def, 0),
    attack: mix(ATTACK, (c) => c.att),
    playmaking: mix(PLAYMAKING, (c) => c.ply),
    pace: mix(PACE, (c) => (c === s.GK ? c.out : c.spd)),
  }
}

interface Pair {
  who: [Pos, Pos]
  where: NonNullable<Note['where']>
}

/**
 * Pairs who played for the same team in the same decade, on any of their cards. Counting only the drafted cards would
 * never find one, because a game doesn't show the same team and decade twice.
 */
function pairs(s: Seven, data: GameData): Pair[] {
  const found: Pair[] = []
  POSITIONS.forEach((a, i) => {
    for (const b of POSITIONS.slice(i + 1)) {
      const others = cardsOf(data, s[b].personId)
      const card = cardsOf(data, s[a].personId).find((x) => others.some((y) => x.teamId === y.teamId && decadeOf(x) === decadeOf(y)))
      if (card) found.push({ who: [a, b], where: { teamId: card.teamId, era: decadeOf(card) } })
    }
  })
  return found
}

/** The numbers behind a rating, unrounded. Matches are played with this overall. */
export function measure(s: Seven, data: GameData): { ovr: number; lines: Record<LineKey, number> } {
  const lines = teamLines(s)
  let ovr = Math.min(TOGETHER_MAX, TOGETHER * pairs(s, data).length)
  for (const p of POSITIONS) ovr += WEIGHT[p] * playerRating(s[p], p)
  for (const k in lines) ovr -= shortfall(THRESHOLD[k as LineKey] - lines[k as LineKey])
  return { ovr: clamp(ovr), lines }
}

export function sevenOf(picks: Draft['picks'], data: GameData): Seven {
  return Object.fromEntries(
    POSITIONS.map((p) => {
      const id = picks[p]
      if (!id) throw new Error(`Nobody at ${p} yet`)
      return [p, cardById(data, id)]
    }),
  ) as Seven
}

/** Anybody rated below this in his place is a weak spot. */
const WEAK = 84

/** Up to here a player comes from a small team and is often an amateur. The result names his position instead of him when it finds fault. */
const SPARED = 72
const BLAMES_HIM: readonly NoteId[] = ['gk-hole', 'gk-short', 'play-scorer', 'pace-wing', 'wing-waste', 'pivot-quiet', 'pivot-swap', 'gap', 'weakest']

/** Common remarks have two wordings. The seven decides which, so the same team always reads the same. */
const TWO_WORDINGS: readonly NoteId[] = ['gk-safe', 'gk-short', 'def-block', 'shot-both', 'play-boss', 'play-line', 'pace-wings']

interface Remark extends Note {
  /** One remark per subject on each side, the heaviest. */
  about: string
  weight: number
}

function remarks(s: Seven, players: Record<Pos, number>, lines: Record<LineKey, number>, data: GameData): Remark[] {
  const found: Remark[] = []
  const wording = (id: NoteId) => (TWO_WORDINGS.includes(id) ? ((hash('words', id, ...POSITIONS.map((p) => s[p].personId)) % 2) as 0 | 1) : 0)
  const say = (good: boolean) => (id: NoteId, about: string, weight: number, who: Pos[] = [], more: Pick<Note, 'where' | 'count'> = {}) =>
    void found.push({ id, good, who, wording: wording(id), ...more, about, weight })
  const good = say(true)
  const bad: typeof good = (id, about, weight, who = [], more) => {
    const him = who[who.length - 1]
    if (him && s[him].ovr <= SPARED && BLAMES_HIM.includes(id)) say(false)('thin-spot', 'thin', weight, [him])
    else say(false)(id, about, weight, who, more)
  }
  const under = (k: LineKey) => THRESHOLD[k] - lines[k]
  const { GK, LW, LB, CB, RB, RW, PV } = s
  const [d1, d2] = middle(s) as [Pos, Pos]
  const fastest: Pos = LW.spd >= RW.spd ? 'LW' : 'RW'
  const values = POSITIONS.map((p) => players[p])
  const top = POSITIONS.reduce((a, b) => (players[b] > players[a] ? b : a))
  const low = POSITIONS.reduce((a, b) => (players[b] < players[a] ? b : a))

  // Goal
  if (GK.sav >= 94) good('gk-wins', 'goal', 9, ['GK'])
  else if (GK.sav >= 89) good('gk-safe', 'goal', 5, ['GK'])
  if (GK.out >= 85 && s[fastest].spd >= 88) good('gk-outlet', 'pace', 5, ['GK', fastest])
  if (under('goalkeeping') > 8) bad('gk-hole', 'goal', 10, ['GK'])
  else if (under('goalkeeping') > 0) bad('gk-short', 'goal', 6, ['GK'])

  // Defence
  if (s[d1].def >= 90 && s[d2].def >= 87) good('def-block', 'defence', 8, [d1, d2])
  else if (lines.defence >= 87) good('def-line', 'defence', 6)
  else if (s[d1].def >= 91) good('def-boss', 'defence', 4, [d1])
  if (under('defence') > 0) {
    if (s[d1].def < 80) bad('def-nobody', 'defence', 10)
    else if (s[d1].def >= 86 && s[d2].def < 82) bad('def-alone', 'defence', 7, [d1])
    else if (under('defence') <= 4) bad('def-thin', 'defence', 4)
    else bad('def-leaks', 'defence', 6)
  }

  // Shooting
  const [big, small]: [Pos, Pos] = LB.att >= RB.att ? ['LB', 'RB'] : ['RB', 'LB']
  if (LB.att >= 92 && RB.att >= 92) good('shot-both', 'shot', 7, ['LB', 'RB'])
  else if (s[big].att >= 95) good('shot-star', 'shot', 6, [big])
  else if (lines.attack >= 90) good('shot-all', 'shot', 5)
  if (s[big].att < 83) {
    // Unless the centre back is the one who shoots.
    if (CB.att < 88) bad('shot-none', 'shot', 7)
  } else if (s[big].att - s[small].att >= 12) bad('shot-side', 'shot', 5, [big])
  else if (under('attack') > 0) bad('shot-short', 'shot', 5)

  // Playmaking
  if (CB.ply >= 94) good('play-boss', 'play', 7, ['CB'])
  else if (LB.ply >= 84 && CB.ply >= 86 && RB.ply >= 84) good('play-line', 'play', 6)
  if (CB.ply >= 78) {
    if (under('playmaking') > 0) bad('play-alone', 'play', 5, ['CB'])
  } else if (Math.max(LB.ply, RB.ply) < 86) {
    // Neither of the other backs can run the attack for him.
    if (CB.att > CB.ply) bad('play-scorer', 'play', 7, ['CB'])
    else bad('play-nobody', 'play', 8)
  }

  // Pace and wings
  if (LW.spd >= 88 && RW.spd >= 88) good('pace-wings', 'pace', 6, ['LW', 'RW'])
  else if (lines.pace >= 86) good('pace-line', 'pace', 4)
  if (under('pace') > 0) bad('pace-slow', 'pace', 6)
  for (const p of ['LW', 'RW'] as const) {
    if (under('pace') <= 0 && s[p].spd < 76) bad('pace-wing', 'pace', 4, [p])
    if (s[p].att >= 92) good('wing-finish', 'wing', 4 + (s[p].att - 92) / 10, [p])
    if (players[p] < 78) bad('wing-waste', 'wing', 4 + (78 - players[p]) / 10, [p])
  }

  // Pivot
  if (PV.att >= 86 && PV.def >= 88) good('pivot-both', 'pivot', 6, ['PV'])
  else if (PV.att >= 90) good('pivot-line', 'pivot', 5, ['PV'])
  if (PV.att < 78) bad('pivot-quiet', 'pivot', 5, ['PV'])
  else if (PV.def < 66) bad('pivot-swap', 'pivot', 3, ['PV'])

  // The seven as a whole
  const known = pairs(s, data)
  if (known.length) good('together', 'together', Math.min(6.5, 4 + known.length / 2), known[0]!.who, { where: known[0]!.where })
  if (Math.min(...values) >= 90) good('all-world-class', 'team', 8)
  else if (POSITIONS.every((p) => players[p] >= WEAK) && (Object.keys(THRESHOLD) as LineKey[]).every((k) => under(k) <= 0)) good('balanced', 'team', 6)
  if (RB.hand === 'L' && RW.hand === 'L' && players.RB >= 86 && players.RW >= 86) good('left-side', 'right', 3, ['RB', 'RW'])
  if (wrongHand(RB, 'RB')) bad('hand-back', 'right', 3, ['RB'])
  else if (wrongHand(RW, 'RW')) bad('hand-wing', 'right', 3, ['RW'])
  // Being out of position only counts as a flaw when it leaves a weak spot. A 94 on his second position is still a 94.
  const misplaced = POSITIONS.filter((p) => s[p].pos[0] !== p)
  const worst = misplaced.filter((p) => players[p] < WEAK).sort((a, b) => players[a] - players[b])[0]
  if (worst && misplaced.length >= 3) bad('out-many', 'place', 5, [], { count: misplaced.length })
  else if (worst) bad('out-one', 'place', 1.5, [worst])
  if (values.filter((v) => v < 79).length >= 3) bad('squad-players', 'team', 7)
  else if (players[top] - players[low] >= 18) bad('gap', 'team', 4, [top, low])

  // There's always something to say, unless the seven really has no flaw.
  if (!found.some((r) => r.good)) good('best-player', 'team', 1, [top])
  if (!found.some((r) => !r.good) && players[low] < 92) bad(players[low] < WEAK ? 'weakest' : 'weakest-elite', 'team', 1, [low])
  return found
}

function notes(all: Remark[]): Note[] {
  const pickThree = (side: boolean) => {
    const subjects = new Set<string>()
    return all
      .filter((r) => r.good === side)
      .sort((a, b) => b.weight - a.weight)
      .filter((r) => !subjects.has(r.about) && subjects.add(r.about))
      .slice(0, 3)
  }
  return [...pickThree(true), ...pickThree(false)].map(({ about, weight, ...note }) => note)
}

/** True of almost any seven. A match that was lost by a goal says more. */
const GENERAL: readonly NoteId[] = ['out-one', 'weakest', 'weakest-elite']

/** Puts the match that got away in front of the bad notes, when they don't explain it. */
function withMatch(list: Note[], run: Run): Note[] {
  const found = run.perfect || list.some((x) => !x.good && !GENERAL.includes(x.id)) ? undefined : matchNote(run)
  return found ? [...list.filter((x) => x.good), found, ...list.filter((x) => !x.good)] : list
}

/** With its run the seven also hears about the match that got away. */
export function rate(picks: Draft['picks'], data: GameData, run?: Run): TeamRating {
  const s = sevenOf(picks, data)
  const { ovr, lines } = measure(s, data)
  const players = Object.fromEntries(POSITIONS.map((p) => [p, playerRating(s[p], p)])) as Record<Pos, number>
  const shown = Math.round(ovr)
  const said = notes(remarks(s, players, lines, data))
  return {
    ovr: shown,
    grade: GRADES.find(([from]) => shown >= from)?.[1] ?? 'D',
    lines: Object.fromEntries(Object.entries(lines).map(([k, v]) => [k, Math.round(clamp(v))])) as Record<LineKey, number>,
    players,
    notes: run ? withMatch(said, run) : said,
  }
}
