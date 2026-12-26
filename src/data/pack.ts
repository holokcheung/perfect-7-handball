import type { Card, GameData } from '../engine/types'

/**
 * game.json as a module, column by column instead of card by card. Thousands of cards then don't repeat the names of
 * their fields, and the app is a quarter smaller to download. Importing game.json still gives what is in the file.
 */
export function pack({ cards, ...rest }: GameData): string {
  const odd = cards.find((c) => c.id !== `${c.teamId}:${c.era}:${c.personId}`)
  if (odd) throw new Error(`The id of card ${odd.id} is not its team, era and person`)
  const { id: _, ...fields } = Object.assign({}, ...cards) as Card
  const columns = Object.fromEntries(Object.keys(fields).map((k) => [k, cards.map((c) => c[k as keyof Card])]))
  // null stands for a field the card doesn't have. Only a throwing hand can be null itself.
  return `const { columns, ...rest } = JSON.parse(${JSON.stringify(JSON.stringify({ ...rest, columns }))})
const cards = columns.teamId.map((team, i) => {
  const card = { id: team + ':' + columns.era[i] + ':' + columns.personId[i] }
  for (const k in columns) if (columns[k][i] !== null || k === 'hand') card[k] = columns[k][i]
  return card
})
export default { ...rest, cards }`
}
