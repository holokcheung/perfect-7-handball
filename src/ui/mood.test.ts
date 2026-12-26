import { expect, it } from 'vitest'
import type { Finish, Run } from '../engine/types'
import { mood } from './mood'

const cup = (finish: Finish, last: 'W' | 'L', perfect = false) =>
  mood({ kind: 'nation', finish, perfect, matches: [{ result: 'W' }, { result: last }] } as unknown as Run)

it('switches the lights off for who goes out before the medals, and not for a medal', () => {
  expect(cup('champion', 'W', true)).toBe('perfect')
  expect(cup('champion', 'W')).toBe('won')
  expect(cup('silver', 'L')).toBe('plain')
  expect(cup('bronze', 'W')).toBe('plain')
  expect(cup('fourth', 'L')).toBe('out')
  expect(cup('quarter-final', 'L')).toBe('out')
  // Not enough points, although the last match was won.
  expect(cup('main-round', 'W')).toBe('out')
  expect(cup('group', 'W')).toBe('out')
})
