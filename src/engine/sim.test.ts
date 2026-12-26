import { describe, expect, it } from 'vitest'
import { stream } from './rng'
import { expected, simulate, type Side } from './sim'
import { table } from './table'

const side = (id: string, strength: number): Side => ({ id, name: id, short: id, strength })
const many = (gap: number, n: number, options = {}) => Array.from({ length: n }, (_, i) => simulate(side('a', 85 + gap), side('b', 85), stream('sim', gap, i), options))
const share = <T>(list: T[], is: (x: T) => boolean) => list.filter(is).length / list.length

describe('a match', () => {
  it('looks like handball', () => {
    const even = many(0, 20000)
    const goals = even.flatMap((s) => [s.a, s.b])
    expect(share(goals, (g) => g >= 24 && g <= 38)).toBeGreaterThan(0.85)
    expect(share(even, (s) => s.a === s.b)).toBeGreaterThan(0.07)
    expect(share(even, (s) => s.a === s.b)).toBeLessThan(0.1)
    expect(share(even, (s) => Math.abs(s.a - s.b) < 12)).toBeGreaterThan(0.98)
    expect(Math.min(...goals)).toBeGreaterThanOrEqual(12)
    // Even a clear favourite rarely wins by much more than ten.
    expect(share(many(12, 5000), (s) => Math.abs(s.a - s.b) < 12)).toBeGreaterThan(0.75)
  })

  it('goes to the better team more often, but not always', () => {
    const wins = [0, 3, 6, 12, 24].map((gap) => share(many(gap, 5000), (s) => s.a > s.b))
    expect(wins).toEqual([...wins].sort((a, b) => a - b))
    expect(wins[1]).toBeGreaterThan(0.55)
    expect(wins[2]).toBeLessThan(0.95)
    expect(expected(5)).toBe(-expected(-5))
  })

  it('has a small home advantage', () => {
    const home = share(many(0, 10000, { home: true }), (s) => s.a > s.b)
    expect(home).toBeGreaterThan(0.5)
    expect(home).toBeLessThan(0.6)
  })

  it('always has a winner in a knockout, sometimes after extra time or a shoot-out', () => {
    const ko = many(0, 20000, { knockout: true })
    expect(ko.every((s) => s.a !== s.b)).toBe(true)
    const extra = share(ko, (s) => s.decidedBy === 'extra-time')
    const shootOut = share(ko, (s) => s.decidedBy === 'shoot-out')
    expect(extra).toBeGreaterThan(0.04)
    expect(shootOut).toBeGreaterThan(0.005)
    expect(shootOut).toBeLessThan(extra)
    expect(many(0, 2000).every((s) => s.decidedBy === undefined)).toBe(true)
  })
})

describe('the table', () => {
  const sides = ['A', 'B', 'C', 'D'].map((id) => side(id, 80))
  const order = (results: [string, number, number, string][]) => table(sides, results.map(([a, ga, gb, b]) => ({ a, b, ga, gb })), 'x').map((r) => r.id).join('')

  it('puts the head-to-head before the overall goal difference', () => {
    // A and B have four points each. B has by far the better goal difference, but A beat B.
    expect(order([['A', 30, 29, 'B'], ['A', 25, 35, 'C'], ['A', 30, 29, 'D'], ['B', 40, 20, 'C'], ['B', 40, 20, 'D'], ['C', 25, 30, 'D']])).toBe('ABDC')
  })

  it('separates three level teams by the goal difference among them', () => {
    // A, B and C beat each other in a circle and all beat D: A +4, B +1, C -5 among themselves.
    expect(order([['A', 30, 25, 'B'], ['B', 31, 25, 'C'], ['C', 30, 29, 'A'], ['A', 26, 25, 'D'], ['B', 40, 20, 'D'], ['C', 45, 20, 'D']])).toBe('ABCD')
  })

  it('separates them by the goals among them before looking at the matches against others', () => {
    // A, B and C each have a win, a defeat and no goal difference among themselves. A scored 63 there, C 58 and B 53.
    expect(order([['A', 30, 28, 'B'], ['B', 25, 23, 'C'], ['C', 35, 33, 'A'], ['A', 21, 20, 'D'], ['B', 40, 20, 'D'], ['C', 30, 20, 'D']])).toBe('ACBD')
  })

  it('then uses overall goal difference and goals', () => {
    expect(order([['A', 30, 30, 'B'], ['A', 30, 25, 'C'], ['B', 32, 25, 'C'], ['A', 30, 20, 'D'], ['B', 30, 20, 'D'], ['C', 30, 20, 'D']])).toBe('BACD')
    expect(order([['A', 30, 30, 'B'], ['A', 30, 25, 'C'], ['B', 32, 27, 'C'], ['A', 30, 20, 'D'], ['B', 30, 20, 'D'], ['C', 30, 20, 'D']])).toBe('BACD')
  })

  it('puts the goal difference before the head-to-head in a league', () => {
    // The same matches as in the first test. In the Bundesliga B is ahead of A, and C of D.
    const matches: [string, number, number, string][] = [['A', 30, 29, 'B'], ['A', 25, 35, 'C'], ['A', 30, 29, 'D'], ['B', 40, 20, 'C'], ['B', 40, 20, 'D'], ['C', 25, 30, 'D']]
    expect(table(sides, matches.map(([a, ga, gb, b]) => ({ a, b, ga, gb })), 'x', 'league').map((r) => r.id).join('')).toBe('BACD')
  })

  it('gives two points for a win and one for a draw', () => {
    const rows = table(sides, [{ a: 'A', b: 'B', ga: 30, gb: 28 }, { a: 'A', b: 'C', ga: 27, gb: 27 }], 'x')
    expect(rows[0]).toEqual({ id: 'A', name: 'A', you: false, played: 2, w: 1, d: 1, l: 0, gf: 57, ga: 55, pts: 3 })
  })
})
