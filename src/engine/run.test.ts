import { describe, expect, it } from 'vitest'
import { bestKey, compareRuns, move, moveTargets, newDraft, pick, play, pool, POSITIONS, type Draft, type Finish, type Mode, type Run, type TableRow } from '.'
import { fixture } from './fixture'
import { season } from './season'
import { worldCup } from './worldcup'

const cup = (i: number, strength: number) => worldCup(`cup${i}`, 'luck', strength, fixture)
/** All kinds of teams, from hopeless to unbeatable. */
const cups = Array.from({ length: 3000 }, (_, i) => cup(i, 60 + (i % 60)))
const league = (i: number, strength: number) => season(`season${i}`, 'luck', strength, fixture)

function checkRecord(run: Run) {
  expect(run.matches.map((m) => m.n)).toEqual(run.matches.map((_, i) => i + 1))
  expect([run.w, run.d, run.l]).toEqual((['W', 'D', 'L'] as const).map((r) => run.matches.filter((m) => m.result === r).length))
  for (const m of run.matches) expect(m.result).toBe(m.us > m.them ? 'W' : m.us < m.them ? 'L' : 'D')
}
function checkTable(rows: TableRow[], played: number) {
  expect(rows.filter((r) => r.you).length).toBe(1)
  const sum = (k: 'w' | 'd' | 'l' | 'gf' | 'ga' | 'pts') => rows.reduce((s, r) => s + r[k], 0)
  expect(rows.every((r) => r.played === played && r.w + r.d + r.l === played && r.pts === 2 * r.w + r.d)).toBe(true)
  expect(sum('gf')).toBe(sum('ga'))
  expect(sum('w')).toBe(sum('l'))
  expect(sum('pts')).toBe(rows.length * played)
  expect(rows.map((r) => r.pts)).toEqual(rows.map((r) => r.pts).sort((a, b) => b - a))
}

describe('the World Championship', () => {
  it('has a finish that agrees with the matches', () => {
    const seen = new Set<Finish>()
    for (const run of cups) {
      seen.add(run.finish)
      checkRecord(run)
      const stages = run.matches.map((m) => m.stage).join(' ')
      const last = run.matches.at(-1)!.result
      const g = 'group group group'
      const m = `${g} main main main`
      const place = run.tables.at(-1)!.rows.findIndex((r) => r.you) + 1
      const expected: Record<Exclude<Finish, 'league'>, boolean> = {
        group: stages === g && place === 4,
        'main-round': stages === m && place > 2,
        'quarter-final': stages === `${m} quarter` && last === 'L',
        fourth: stages === `${m} quarter semi bronze` && last === 'L',
        bronze: stages === `${m} quarter semi bronze` && last === 'W',
        silver: stages === `${m} quarter semi final` && last === 'L',
        champion: stages === `${m} quarter semi final` && last === 'W',
      }
      expect(expected[run.finish as Exclude<Finish, 'league'>]).toBe(true)
      if (['bronze', 'fourth'].includes(run.finish)) expect(run.matches.at(-2)!.result).toBe('L')
      if (['silver', 'champion'].includes(run.finish)) expect(run.matches.slice(6, 8).every((x) => x.result === 'W')).toBe(true)
      expect(run.perfect).toBe(run.w === 9)
      expect(run.matches.every((x) => !['quarter', 'semi', 'bronze', 'final'].includes(x.stage) || x.result !== 'D')).toBe(true)
    }
    expect(seen.size).toBe(7)
  })

  it('has complete tables, with results between the teams that go through carried over', () => {
    for (const run of cups.slice(0, 500)) {
      const [group, main] = run.tables
      expect(group!.stage).toBe('group')
      expect(group!.rows.length).toBe(4)
      expect(group!.rows.find((r) => r.you)).toMatchObject({ id: 'you', name: '' })
      checkTable(group!.rows, 3)
      if (!main) {
        expect(run.finish).toBe('group')
        continue
      }
      expect(main.stage).toBe('main')
      expect(main.group).toBe(['I', 'II', 'III', 'IV'][Math.floor('ABCDEFGH'.indexOf(group!.group!) / 2)])
      expect(main.rows.length).toBe(6)
      checkTable(main.rows, 5)
      const mine = main.rows.find((r) => r.you)!
      const met = run.matches.slice(0, 6).filter((m) => main.rows.some((r) => r.id === m.opponent.id))
      expect(met.length).toBe(5)
      expect(mine.pts).toBe(met.reduce((s, m) => s + (m.result === 'W' ? 2 : m.result === 'D' ? 1 : 0), 0))
      expect(mine.gf).toBe(met.reduce((s, m) => s + m.us, 0))
    }
  })

  it('puts you in the place of the weakest team of a real group and never against the same team twice before the quarter-final', () => {
    const used = new Set<string>()
    for (const run of cups) {
      const letter = run.tables[0]!.group!
      used.add(letter)
      const group = fixture.wc.find((g) => g.id === letter)!
      const weakest = group.teams.reduce((a, b) => (b.strength < a.strength ? b : a))
      expect(run.matches.slice(0, 3).map((m) => m.opponent.id).sort()).toEqual(group.teams.filter((t) => t !== weakest).map((t) => t.id).sort())
      expect(run.matches.some((m) => m.opponent.id === weakest.id)).toBe(false)
      expect(new Set(run.matches.slice(0, 6).map((m) => m.opponent.id)).size).toBe(Math.min(6, run.matches.length))
      // The main round is against the paired group.
      const paired = 'BADCFEHG'['ABCDEFGH'.indexOf(letter)]
      for (const m of run.matches.slice(3, 6)) expect(fixture.wc.find((g) => g.id === paired)!.teams.some((t) => t.id === m.opponent.id)).toBe(true)
    }
    expect(used.size).toBe(8)
  })

  it('follows the bracket: quarter-finals are I against III and II against IV', () => {
    const half = (letter: string) => ('ABEF'.includes(letter) ? 1 : 2)
    const groupOf = (id: string) => fixture.wc.find((g) => g.teams.some((t) => t.id === id))!.id
    for (const run of cups.filter((r) => r.matches.length > 6)) {
      const mine = run.tables[0]!.group!
      const opponent = groupOf(run.matches[6]!.opponent.id)
      expect(half(opponent)).toBe(half(mine))
      expect(Math.floor('ABCDEFGH'.indexOf(opponent) / 2)).not.toBe(Math.floor('ABCDEFGH'.indexOf(mine) / 2))
      if (run.matches[7]) expect(half(groupOf(run.matches[7].opponent.id))).not.toBe(half(mine))
    }
  })
})

describe('the club season', () => {
  it('is a full double round robin with a final table', () => {
    for (let i = 0; i < 60; i++) {
      const run = league(i, 70 + (i % 40))
      checkRecord(run)
      expect(run.matches.length).toBe(34)
      expect(run.matches.filter((m) => m.home).length).toBe(17)
      for (const club of fixture.league) expect(run.matches.filter((m) => m.opponent.id === club.id).map((m) => m.home).sort()).toEqual([false, true])
      expect(run.tables.length).toBe(1)
      const { stage, group, rows } = run.tables[0]!
      expect([stage, group]).toEqual(['league', undefined])
      expect(rows.length).toBe(18)
      checkTable(rows, 34)
      expect(rows[run.place! - 1]!.you).toBe(true)
      expect(run.finish).toBe('league')
    }
  })

  it('can be won 34-0, but only by something special', () => {
    expect(league(1, 150)).toMatchObject({ perfect: true, w: 34, place: 1 })
    expect(league(1, 60).place).toBeGreaterThan(15)
  })
})

const MODE: Mode = { kind: 'nation', pool: 'alltime', style: 'open' }
function finished(mode: Mode, seed: string): Draft {
  let d = newDraft(mode, seed, fixture)
  while (!d.done) {
    const e = pool(d, fixture).find((x) => x.open.length)!
    d = pick(d, e.card.id, e.open[0]!, fixture)
  }
  return d
}

describe('play', () => {
  it('gives the same run for the same seed and seven, also after saving, whatever order they were drafted in', () => {
    for (const kind of ['nation', 'club'] as const) {
      const d = finished({ ...MODE, kind }, 'same')
      const run = play(d, fixture)
      expect(play(JSON.parse(JSON.stringify(d)), JSON.parse(JSON.stringify(fixture)))).toEqual(run)
      const picks = Object.fromEntries([...POSITIONS].reverse().map((p) => [p, d.picks[p]!]))
      expect(play({ ...d, picks, order: [...d.order].reverse() }, fixture)).toEqual(run)
      expect(play({ ...d, seed: 'other' }, fixture)).not.toEqual(run)
    }
  })

  it('needs a finished draft, and a finished draft has no moves left', () => {
    const d = newDraft(MODE, 'early', fixture)
    expect(() => play(d, fixture)).toThrow()
    const done = finished(MODE, 'early')
    for (const p of POSITIONS) expect(moveTargets(done, p, fixture)).toEqual([])
    expect(() => move(done, 'LB', 'CB', fixture)).toThrow()
  })

  it('takes under 5 ms for a full game', () => {
    for (const kind of ['nation', 'club'] as const) {
      finished({ ...MODE, kind }, 'warm up')
      const start = performance.now()
      for (let i = 0; i < 100; i++) play(finished({ ...MODE, kind }, `fast${i}`), fixture)
      expect((performance.now() - start) / 100).toBeLessThan(5)
    }
  })
})

describe('best results', () => {
  it('has a key for every mode and every day', () => {
    const modes: Mode[] = (['nation', 'club'] as const).flatMap((kind) => (['alltime', 'now'] as const).flatMap((p) => (['open', 'memory', 'budget'] as const).map((style) => ({ kind, pool: p, style }))))
    const keys = [...modes, { ...MODE, daily: '2027-01-13' }, { ...MODE, daily: '2027-01-14' }].map(bestKey)
    expect(new Set(keys).size).toBe(14)
  })

  it('ranks how far you got before how many you won', () => {
    const best = (f: Finish) => cups.filter((r) => r.finish === f)[0]!
    const order = (['group', 'main-round', 'quarter-final', 'fourth', 'bronze', 'silver', 'champion'] as Finish[]).map(best)
    for (let i = 1; i < order.length; i++) {
      expect(compareRuns(order[i]!, order[i - 1]!)).toBeGreaterThan(0)
      expect(compareRuns(order[i - 1]!, order[i]!)).toBeLessThan(0)
    }
    expect(compareRuns(order[0]!, order[0]!)).toBe(0)
    expect(compareRuns(cup(1, 200), best('champion'))).toBeGreaterThanOrEqual(0)
    expect(compareRuns(league(1, 100), league(1, 70))).toBeGreaterThan(0)
  })
})
