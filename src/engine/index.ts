import { measure, sevenOf } from './rating'
import { hash } from './rng'
import { season } from './season'
import { EDGE } from './tuning'
import { POSITIONS, type Draft, type GameData, type Run } from './types'
import { worldCup } from './worldcup'

export * from './types'
export { newDraft, pool, canReroll, reroll, reserve, pick, move, moveTargets } from './draft'
export { names } from './names'
export { playerRating, rate } from './rating'
export { dailySeed } from './daily'
export { bestKey, compareRuns } from './best'
export { STEPS } from './worldcup'

/** Plays the finished seven through its competition. The same seed and the same seven always give the same run. */
export function play(draft: Draft, data: GameData): Run {
  if (!draft.done) throw new Error('The draft is not finished')
  const strength = measure(sevenOf(draft.picks, data), data).ovr + EDGE[draft.mode.kind]
  const luck = hash(...POSITIONS.map((p) => draft.picks[p]!)).toString(36)
  return draft.mode.kind === 'nation' ? worldCup(draft.seed, luck, strength, data) : season(draft.seed, luck, strength, data)
}
