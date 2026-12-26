import raw from '../data/game.json'
import type { GameData, Kind, Pool, Team } from '../engine/types'

/** Players have their English spelling in here. A screen takes `data` and `card` from useWords(), where they have the one of its language. */
export const data = raw as unknown as GameData

const teams = new Map(data.teams.map((t) => [t.id, t]))
export const team = (id: string): Team | undefined => teams.get(id)

/** Teams a normal spin can stop at. Some, like the Soviet Union, only come up with their legends. */
const seen = new Set(data.cards.flatMap((c) => (c.era === 'legends' ? [] : [`${c.era === 'now' ? 'now' : 'alltime'}:${c.teamId}`])))
export const teamsOf = (kind: Kind, from: Pool) => data.teams.filter((t) => t.kind === kind && seen.has(`${from}:${t.id}`))
