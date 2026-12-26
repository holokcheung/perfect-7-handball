import { expect, it } from 'vitest'
import { rate, type Pos } from '../engine'
import type { Draft } from '../engine/types'
import { loadTexts } from '../i18n/load'
import { data } from './data'
import { whole } from './whole'
import { wordsOf } from './words'

/** Any seven whose two backs are far apart in attack, with the better one on this side. */
function lopsided(side: Pos): Draft['picks'] {
  const at = (pos: Pos) => data.cards.filter((c) => c.pos[0] === pos).sort((a, b) => (b.att ?? 0) - (a.att ?? 0))
  const picks: Draft['picks'] = {}
  for (const pos of ['GK', 'LW', 'CB', 'RW', 'PV'] as const) picks[pos] = at(pos)[0]!.id
  for (const pos of ['LB', 'RB'] as const) picks[pos] = pos === side ? at(pos).find((c) => (c.att ?? 0) < 95)!.id : at(pos).at(-1)!.id
  return picks
}

it.each([['LB', 'venstre'], ['RB', 'højre']] as const)('says in Danish on which side all the shooting is, %s', async (side, word) => {
  const picks = lopsided(side)
  const note = rate(picks, data).notes.find((n) => n.id === 'shot-side')!
  expect(note.who).toEqual([side])
  const words = wordsOf({ lang: 'da', t: await loadTexts('da'), names: { teams: {}, facts: {}, players: {} } })
  expect(words.note(note, picks)).toContain(`${word} side hos `)
})

it('keeps a record together at the end of a line, and leaves other hyphens alone', () => {
  expect(whole('Your best: 32-0 with 2 draws')).toBe('Your best: 32-\u20600 with 2 draws')
  expect(whole('El-Ahmar, 9 m, 2010s')).toBe('El-Ahmar, 9 m, 2010s')
})
