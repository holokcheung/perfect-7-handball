import { describe, expect, it } from 'vitest'
import { gauss, hash, stream } from './rng'

describe('rng', () => {
  it('gives the same numbers for the same name, on every device', () => {
    const rng = stream('daily:2027-01-13', 'spin', 1)
    // Fixed values. If this fails, every old seed and today's daily draw now play differently.
    expect([rng(), rng(), rng()]).toMatchInlineSnapshot(`
      [
        0.015426526544615626,
        0.8446196718141437,
        0.973602571291849,
      ]
    `)
    expect(hash('a', 1)).toMatchInlineSnapshot(`6449068937824242`)
  })

  it('keeps streams apart, so an extra call in one never changes another', () => {
    const before = stream('seed', 'match')()
    const other = stream('seed', 'group')
    for (let i = 0; i < 10; i++) other()
    expect(stream('seed', 'match')()).toBe(before)
    expect(stream('seed', 'group')()).not.toBe(before)
    expect(hash('ab', 'c')).not.toBe(hash('a', 'bc'))
  })

  it('is evenly spread, and gauss is normal', () => {
    const n = 40000
    const rng = stream('spread')
    const buckets = Array<number>(10).fill(0)
    for (let i = 0; i < n; i++) buckets[Math.floor(rng() * 10)]!++
    for (const b of buckets) expect(b / n).toBeCloseTo(0.1, 1.9)
    // First numbers of neighbouring seeds must not be related either.
    let firsts = 0
    for (let i = 0; i < n; i++) firsts += stream('seed', i)()
    expect(firsts / n).toBeCloseTo(0.5, 1.9)
    let sum = 0
    let squares = 0
    for (let i = 0; i < n; i++) {
      const g = gauss(rng)
      sum += g
      squares += g * g
    }
    expect(sum / n).toBeCloseTo(0, 1.5)
    expect(squares / n).toBeCloseTo(1, 1.5)
  })
})
