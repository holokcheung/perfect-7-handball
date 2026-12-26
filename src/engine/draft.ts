import { dailySeed } from './daily'
import { cardById, poolIndex, squad, type PoolIndex } from './lookup'
import { hash, stream } from './rng'
import { COINS, LEGENDS, REROLLS } from './tuning'
import { POSITIONS, type Card, type Draft, type Era, type GameData, type Mode, type PoolEntry, type Pos, type Spin } from './types'

interface Fill {
  cost: number
  people: string[]
}

/**
 * The cheapest way to put a different undrafted person in every one of these positions, or null if there is none.
 * With n positions to fill, only the n cheapest people for each can ever be needed.
 */
function cheapestFill(open: Pos[], gone: Set<string>, ix: PoolIndex): Fill | null {
  const options = open.map((pos) => {
    const found: Card[] = []
    for (const c of ix.cheapest[pos]) {
      if (gone.has(c.personId) || found.some((f) => f.personId === c.personId)) continue
      found.push(c)
      if (found.length === open.length) break
    }
    return found
  })
  // Lowest possible cost of positions i and later, to cut the search short.
  const floor = Array<number>(open.length + 1).fill(0)
  for (let i = open.length - 1; i >= 0; i--) floor[i] = floor[i + 1]! + (options[i]![0]?.price ?? Infinity)

  let best: Fill | null = null
  const people: string[] = []
  const search = (i: number, cost: number) => {
    if (i === open.length) {
      best = { cost, people: [...people] }
      return
    }
    for (const c of options[i]!) {
      const sum = cost + c.price
      if (sum + floor[i + 1]! >= (best?.cost ?? Infinity)) break
      if (people.includes(c.personId)) continue
      people.push(c.personId)
      search(i + 1, sum)
      people.pop()
    }
  }
  search(0, 0)
  return best
}

type Situation = Pick<Draft, 'mode' | 'picks' | 'coins'>

/** The open positions, the people already drafted, and the cheapest way to finish the seven after a pick. */
function outlook(draft: Situation, data: GameData) {
  const ix = poolIndex(data, draft.mode)
  const open = POSITIONS.filter((p) => !draft.picks[p])
  const gone = new Set(Object.values(draft.picks).map((id) => cardById(data, id).personId))
  const fills = new Map<Pos, Fill | null>()

  const restAfter = (card: Card, pos: Pos): Fill | null => {
    const rest = open.filter((p) => p !== pos)
    if (!fills.has(pos)) fills.set(pos, cheapestFill(rest, gone, ix))
    const fill = fills.get(pos)!
    // Taking someone who isn't in the cheapest fill doesn't change it.
    return fill?.people.includes(card.personId) ? cheapestFill(rest, new Set([...gone, card.personId]), ix) : fill
  }
  return { open, gone, restAfter }
}

/**
 * Says what may be done with a card right now. A position only counts as open when the rest of the seven can still
 * be filled afterwards with different people and, in budget mode, with the coins that are left. Every draft starts
 * fillable and every legal pick keeps it so, which is why a draft can't get stuck. Legends don't count as a way to
 * fill it: nobody can be sure of a legend spin.
 */
function judge(draft: Situation, data: GameData): (card: Card) => PoolEntry {
  const budget = draft.mode.style === 'budget'
  const { open, gone, restAfter } = outlook(draft, data)

  return (card) => {
    if (gone.has(card.personId)) return { card, open: [], blocked: 'taken' }
    let affordable = true
    const ok = open.filter((pos) => {
      if (!card.pos.includes(pos)) return false
      const rest = restAfter(card, pos)
      if (!rest) return false
      if (!budget || card.price + rest.cost <= draft.coins) return true
      affordable = false
      return false
    })
    if (ok.length) return { card, open: ok }
    return { card, open: [], blocked: affordable ? 'no-position' : 'too-expensive' }
  }
}

const canPickFrom = (spin: Spin, can: (card: Card) => PoolEntry, data: GameData) =>
  squad(data, spin.teamId, spin.era).some((c) => can(c).open.length > 0)

/** Puts things in the order of their numbers. */
const inOrder = <T>(list: T[], at: (x: T) => number) =>
  list.map((x) => ({ x, at: at(x) })).sort((a, b) => a.at - b.at).map(({ x }) => x)

/**
 * A spin from these teams: a team first, then one of its decades. Teams are put in a seeded order and the first one that
 * offers a legal pick wins, so two people with different picks still mostly see the same spins on the same day. A team with
 * several tickets takes its best one. Legends are drawn evenly.
 */
function draw(draft: Draft, label: string, eras: Map<string, Era[]>, data: GameData, allowed: (spin: Spin) => boolean = () => true): Spin | null {
  const can = judge(draft, data)
  const seen = new Set(draft.history.map((s) => `${s.teamId}:${s.era}`))
  const { eras: usual, tickets } = poolIndex(data, draft.mode)
  // The first ticket has no number, so a team with one ticket keeps the place it would have without any.
  const best = (id: string) =>
    Math.min(...Array.from({ length: eras === usual ? tickets.get(id)! : 1 }, (_, i) => hash(draft.seed, label, id, ...(i ? [i] : []))))
  const teams = inOrder([...eras.keys()], best)
  for (const repeats of [false, true]) {
    for (const teamId of teams) {
      for (const era of inOrder(eras.get(teamId)!, (id) => hash(draft.seed, label, teamId, id))) {
        const spin = { teamId, era }
        if (seen.has(`${teamId}:${era}`) === repeats && allowed(spin) && canPickFrom(spin, can, data)) return spin
      }
    }
  }
  return null
}

/** Whether it's a legend spin depends on the seed and the round only. Without a legend to pick it is a normal spin after all. */
function nextSpin(draft: Draft, data: GameData): Draft {
  const { eras, legends } = poolIndex(data, draft.mode)
  const lucky = stream(draft.seed, 'legends', draft.round)() < LEGENDS
  const spin = (lucky && draw(draft, `legends:${draft.round}`, legends, data)) || draw(draft, `spin:${draft.round}`, eras, data)
  if (!spin) throw new Error('The player data has no legal spin for this mode')
  return { ...draft, spin, history: [...draft.history, spin] }
}

export function newDraft(mode: Mode, seed: string, data: GameData): Draft {
  // Everyone gets the same daily draw, whatever was selected on the home screen.
  if (mode.daily) {
    mode = { kind: 'nation', pool: 'alltime', style: 'open', daily: mode.daily }
    seed = dailySeed(mode.daily!)
  }
  return nextSpin(
    {
      v: 1,
      mode,
      seed,
      round: 1,
      spin: { teamId: '', era: 'now' },
      rerolls: { ...REROLLS[mode.pool] },
      picks: {},
      order: [],
      history: [],
      coins: mode.style === 'budget' ? COINS : 0,
      done: false,
    },
    data,
  )
}

/**
 * Real Baller hides what a player is worth, so his place in the list can't say it either: the order is drawn anew for
 * every spin, rerolls included. It has a label of its own and only reads the draft, so no spin and no result depends on it.
 */
const drawn = (draft: Draft) => {
  const at = (c: Card) => hash(draft.seed, 'order', draft.history.length, c.id)
  return (a: Card, b: Card) => at(a) - at(b)
}

const bestFirst = (a: Card, b: Card) => b.ovr - a.ovr || a.name.localeCompare(b.name, 'en')

export function pool(draft: Draft, data: GameData): PoolEntry[] {
  const order = draft.mode.style === 'memory' ? drawn(draft) : bestFirst
  return squad(data, draft.spin.teamId, draft.spin.era)
    .map(judge(draft, data))
    .sort((a, b) => order(a.card, b.card))
}

/** Coins this pick has to leave for the other open positions. Anyone who can be paid from what is above it is never too expensive. */
export function reserve(draft: Draft, data: GameData): number {
  if (draft.mode.style !== 'budget' || draft.done) return 0
  const { open, gone, restAfter } = outlook(draft, data)
  const costs = squad(data, draft.spin.teamId, draft.spin.era)
    .filter((c) => !gone.has(c.personId))
    .flatMap((c) => open.filter((p) => c.pos.includes(p)).map((p) => restAfter(c, p)?.cost ?? 0))
  return Math.max(0, ...costs)
}

function rerolled(draft: Draft, wheel: 'team' | 'era', data: GameData): Spin | null {
  if (draft.done || draft.rerolls[wheel] < 1) return null
  const now = draft.spin
  const { eras, legends } = poolIndex(data, draft.mode)
  // Another team keeps the legends. Another decade is always one of the team's own, never its legends.
  const from = wheel === 'team' && now.era === 'legends' ? legends : eras
  return draw(draft, `${wheel}:${draft.round}:${draft.rerolls[wheel]}`, from, data, (s) =>
    wheel === 'team' ? s.era === now.era && s.teamId !== now.teamId : s.teamId === now.teamId && s.era !== now.era,
  )
}

export function canReroll(draft: Draft, wheel: 'team' | 'era', data: GameData): boolean {
  return rerolled(draft, wheel, data) !== null
}

export function reroll(draft: Draft, wheel: 'team' | 'era', data: GameData): Draft {
  const spin = rerolled(draft, wheel, data)
  if (!spin) throw new Error(`Can't reroll the ${wheel}`)
  return { ...draft, spin, rerolls: { ...draft.rerolls, [wheel]: draft.rerolls[wheel] - 1 }, history: [...draft.history, spin] }
}

export function pick(draft: Draft, cardId: string, pos: Pos, data: GameData): Draft {
  if (draft.done) throw new Error('The draft is finished')
  const card = squad(data, draft.spin.teamId, draft.spin.era).find((c) => c.id === cardId)
  if (!card) throw new Error(`${cardId} isn't on this spin`)
  const entry = judge(draft, data)(card)
  if (!entry.open.includes(pos)) throw new Error(`${card.name} can't be picked at ${pos}${entry.blocked ? `: ${entry.blocked}` : ''}`)
  const order = [...draft.order, cardId]
  const next: Draft = {
    ...draft,
    picks: { ...draft.picks, [pos]: cardId },
    order,
    coins: draft.mode.style === 'budget' ? draft.coins - card.price : draft.coins,
    done: order.length === POSITIONS.length,
  }
  return next.done ? next : nextSpin({ ...next, round: draft.round + 1 }, data)
}

const moved = (picks: Draft['picks'], from: Pos, to: Pos): Draft['picks'] => {
  const { [from]: id, ...rest } = picks
  return { ...rest, [to]: id }
}

/**
 * Open positions the player at `from` may move to. A move that would leave nobody to pick on the current spin, or too
 * few coins to finish the seven, isn't offered.
 */
export function moveTargets(draft: Draft, from: Pos, data: GameData): Pos[] {
  const id = draft.picks[from]
  if (!id || draft.done) return []
  return cardById(data, id).pos.filter(
    (to) => !draft.picks[to] && canPickFrom(draft.spin, judge({ ...draft, picks: moved(draft.picks, from, to) }, data), data),
  )
}

export function move(draft: Draft, from: Pos, to: Pos, data: GameData): Draft {
  if (!moveTargets(draft, from, data).includes(to)) throw new Error(`Can't move ${from} to ${to}`)
  return { ...draft, picks: moved(draft.picks, from, to) }
}
