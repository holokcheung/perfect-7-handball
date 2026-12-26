import { OURS, STAR, TICKETS } from './tuning'
import { POSITIONS, type Card, type Decade, type Era, type GameData, type Mode, type OldDecade, type Pos, type Team } from './types'

export interface PoolIndex {
  /** The eras each team can be spun with, without the legends. */
  eras: Map<string, Era[]>
  /** How many tickets each of these teams has in the draw. */
  tickets: Map<string, number>
  /** The teams with legends, in the same form. Empty in today's squads. */
  legends: Map<string, Era[]>
  /** Every card that can play a position, cheapest first. Without the legends, because no draft may count on seeing them. */
  cheapest: Record<Pos, Card[]>
}

interface Index {
  cards: Map<string, Card>
  teams: Map<string, Team>
  squads: Map<string, Card[]>
  people: Map<string, Card[]>
  pools: Map<string, PoolIndex>
}

// Built once per data object. The data never changes while the game runs.
const built = new WeakMap<GameData, Index>()

function index(data: GameData): Index {
  let ix = built.get(data)
  if (ix) return ix
  ix = { cards: new Map(), teams: new Map(data.teams.map((t) => [t.id, t])), squads: new Map(), people: new Map(), pools: new Map() }
  for (const c of data.cards) {
    ix.cards.set(c.id, c)
    const add = (map: Map<string, Card[]>, key: string) => {
      const list = map.get(key)
      if (list) list.push(c)
      else map.set(key, [c])
    }
    add(ix.squads, `${c.teamId}:${c.era}`)
    add(ix.people, c.personId)
  }
  for (const c of data.retired ?? []) ix.cards.set(c.id, c)
  built.set(data, ix)
  return ix
}

export function cardById(data: GameData, id: string): Card {
  const card = index(data).cards.get(id)
  if (!card) throw new Error(`Unknown card ${id}`)
  return card
}

export function squad(data: GameData, teamId: string, era: Era): Card[] {
  return index(data).squads.get(`${teamId}:${era}`) ?? []
}

/** Everyone's cards: all the teams and decades one person played in. */
export function cardsOf(data: GameData, personId: string): Card[] {
  return index(data).people.get(personId) ?? []
}

/** The decade a card is about: for legends the one on the card. */
export const decadeOf = (c: Card) => (c.decade ?? c.era) as Decade | OldDecade | 'now'

export function poolIndex(data: GameData, mode: Pick<Mode, 'kind' | 'pool'>): PoolIndex {
  const ix = index(data)
  const key = `${mode.kind}:${mode.pool}`
  let pool = ix.pools.get(key)
  if (pool) return pool
  const cards = data.cards.filter((c) => (c.era === 'now') === (mode.pool === 'now') && ix.teams.get(c.teamId)?.kind === mode.kind)
  const byPrice = cards.filter((c) => c.era !== 'legends').sort((a, b) => a.price - b.price)
  const eras = new Map<string, Era[]>()
  const legends = new Map<string, Era[]>()
  for (const c of cards) {
    const teams = c.era === 'legends' ? legends : eras
    const list = teams.get(c.teamId)
    if (!list) teams.set(c.teamId, [c.era])
    else if (!list.includes(c.era)) list.push(c.era)
  }
  const often = new Set([...OURS, ...byPrice.filter((c) => c.ovr >= STAR).map((c) => c.teamId)])
  pool = {
    eras,
    tickets: new Map([...eras.keys()].map((id) => [id, often.has(id) ? TICKETS[mode.kind] : 1])),
    legends,
    cheapest: Object.fromEntries(POSITIONS.map((p) => [p, byPrice.filter((c) => c.pos.includes(p))])) as Record<Pos, Card[]>,
  }
  ix.pools.set(key, pool)
  return pool
}
