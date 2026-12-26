import { describe, expect, it } from 'vitest'
import { season } from '../engine/season'
import type { Match, Run } from '../engine/types'
import { worldCup } from '../engine/worldcup'
import { data } from './data'
import { beats, clockAt, END, FIRST, HURRIED, hurried, LEAD, landed, played, scoreAt, SEASON, TEMPO, type Beat } from './matchTempo'

const cups = Array.from({ length: 600 }, (_, i) => worldCup(`tempo${i}`, 'luck', 70 + (i % 45), data))
const leagues = Array.from({ length: 200 }, (_, i) => season(`tempo${i}`, 'luck', 70 + (i % 45), data))
const sum = (show: Beat[]) => show.reduce((s, b) => s + b.ms, 0)
const times = (show: Beat[]) => show.map((b) => [b.match, b.phase, b.ms])
const cupOf = (...matches: Partial<Match>[]) => ({ kind: 'nation', matches: matches.map((m, i) => ({ n: i + 1, stage: 'group', us: 30, them: 25, result: 'W', ...m })) }) as unknown as Run
const other = { W: 'L', D: 'D', L: 'W' } as const
const mirrored = (run: Run) => ({ ...run, matches: run.matches.map((m) => ({ ...m, us: m.them, them: m.us, result: other[m.result] })) })

describe('the World Championship', () => {
  it('takes just as long whoever wins, so the wait gives nothing away', () => {
    for (const run of cups) expect(times(beats(mirrored(run)))).toEqual(times(beats(run)))
    for (const level of [[24], [24, 28]]) {
      const run = cupOf({}, { stage: 'final', us: 33, them: 32, decidedBy: level[1] ? 'shoot-out' : 'extra-time', level })
      expect(times(beats(mirrored(run)))).toEqual(times(beats(run)))
    }
  })

  it('never tells that a match is the last one before its score is there', () => {
    for (const { matches } of cups.slice(0, 100)) {
      matches.forEach((_, i) => {
        const until = (n: number) => times(beats({ kind: 'nation', matches: matches.slice(0, n) } as Run).filter((b) => b.match === i && !landed(b)))
        expect(until(i + 1)).toEqual(until(matches.length))
      })
    }
  })

  it('ends every match on its real score, with no goal taken back', () => {
    for (const run of cups) {
      const show = beats(run)
      run.matches.forEach((m, i) => {
        const mine = show.filter((b) => b.match === i && b.phase !== 'lead')
        expect(mine.filter((b) => b.phase === 'stand' || b.phase === 'end')).toHaveLength(1)
        let at = [0, 0]
        for (const beat of mine) {
          for (const part of [0, 0.2, 0.4, 0.6, 0.8, 1]) {
            const now = scoreAt(beat, part, m.stage)
            expect(now[0] >= at[0]! && now[1] >= at[1]!).toBe(true)
            at = [...now]
          }
          // While a close match hangs, one goal is missing.
          if (beat.phase === 'hang') expect(at[0]! + at[1]!).toBe(m.us + m.them - 1)
        }
        expect(at).toEqual([m.us, m.them])
      })
    }
  })

  it('gets slower towards the final, and lasts as long as the plan says', () => {
    const lengths = (pick: (r: Run) => boolean) => cups.filter(pick).map((r) => sum(beats(r)) / 1000).sort((a, b) => a - b)
    const middle = (x: number[]) => x[Math.floor(x.length / 2)]!
    const finals = lengths((r) => r.matches.at(-1)!.stage === 'final')
    expect(finals.length).toBeGreaterThan(50)
    expect(middle(finals)).toBeGreaterThan(17.5)
    expect(middle(finals)).toBeLessThan(20.5)
    // With extra time in the quarter-final, in the semi-final and in the final.
    expect(finals.at(-1)).toBeLessThan(30)
    expect(middle(lengths((r) => r.matches.length === 3))).toBeLessThan(6.5)
    const match = (stage: string) => cups.flatMap((r) => beats(r).filter((b) => b.match > 0 && r.matches[b.match]!.stage === stage && b.phase === 'climb'))[0]!.ms
    expect(['group', 'main', 'quarter', 'semi', 'final'].map(match)).toEqual([...['group', 'main', 'quarter', 'semi', 'final'].map(match)].sort((a, b) => a - b))
  })

  it('goes through extra time and a shoot-out, if it knows the score after 60 minutes', () => {
    const show = beats(cupOf({}, { stage: 'final', us: 33, them: 32, decidedBy: 'shoot-out', level: [24, 28] })).filter((b) => b.match === 1)
    expect(show.map((b) => b.phase)).toEqual(['enter', 'climb', 'clock60', 'extra', 'clock70', 'throws', 'hang', 'end', 'horn'])
    expect(show[1]!.to).toEqual([24, 24])
    expect(show[3]!.to).toEqual([28, 28])
    expect(show.map((_, i) => clockAt(show, i, 0.5))).toEqual([undefined, undefined, '60:00', '64:00', '70:00', '70:00', '70:00', undefined, undefined])
    // One goal after the other, in turn.
    const throws = show[5]!
    const goals = throws.to[0] + throws.to[1] - 56
    const seen = Array.from({ length: goals + 1 }, (_, i) => scoreAt(throws, i / goals, 'final'))
    seen.slice(1).forEach((x, i) => expect(x[0] + x[1]).toBe(seen[i]![0] + seen[i]![1] + 1))
    seen.forEach(([us, them]) => expect(Math.abs(us - them)).toBeLessThanOrEqual(1))
  })

  it('takes a little longer over the very first match, and only over that one', () => {
    const show = beats(cupOf({ us: 26, them: 25 }, { us: 26, them: 25 }))
    const of = (match: number) => show.filter((b) => b.match === match && b.phase !== 'lead').map((b) => b.ms)
    expect(of(0)).toEqual([FIRST.enter, FIRST.climb, FIRST.hang, FIRST.stand])
    expect(of(1).slice(0, 3)).toEqual([TEMPO.group.enter, TEMPO.group.climb, TEMPO.group.hang])
    // It never waits longer than a match that counts for more.
    expect(sum(show.filter((b) => b.match === 0 && b.phase !== 'lead'))).toBeLessThan(TEMPO.quarter.enter + TEMPO.quarter.climb + TEMPO.quarter.hang + TEMPO.quarter.stand)
  })

  it('knows that score from the engine, for every match that wasn\'t over after 60 minutes', () => {
    const long = cups.flatMap((r) => r.matches.map((m, i) => [m, beats(r).filter((b) => b.match === i).map((b) => b.phase)] as const)).filter(([m]) => m.decidedBy)
    expect(long.some(([m]) => m.decidedBy === 'shoot-out')).toBe(true)
    for (const [m, phases] of long) {
      expect(m.level).toHaveLength(m.decidedBy === 'shoot-out' ? 2 : 1)
      expect(phases).toContain('clock60')
      expect(phases.includes('throws')).toBe(m.decidedBy === 'shoot-out')
    }
  })

  it('plays like any other match if it doesn\'t', () => {
    const show = beats(cupOf({ stage: 'semi', decidedBy: 'extra-time', us: 31, them: 30 }, {}))
    expect(show.filter((b) => b.match === 0).map((b) => b.phase)).toEqual(['lead', 'enter', 'climb', 'hang', 'stand'])
  })
})

describe('a season', () => {
  it('has a rhythm, takes 10 to 12 seconds, and doesn\'t rub in a bad one', () => {
    for (const run of leagues) {
      const show = beats(run)
      expect(show.filter((b) => b.phase === 'stand' || b.phase === 'end')).toHaveLength(34)
      const all = sum(show) / 1000
      expect(all, `${run.w}-${run.d}-${run.l}`).toBeGreaterThan(9.5)
      expect(all).toBeLessThan(12.2)
    }
    const unbeaten = { ...leagues[0]!, matches: leagues[0]!.matches.map((m) => ({ ...m, us: 30, them: 20, result: 'W' as const })) }
    const last = beats(unbeaten).filter((b) => b.phase === 'enter').slice(-5).map((b) => b.ms)
    expect(last).toEqual(SEASON.unbeaten)
  })
})

describe('somebody in a hurry', () => {
  const run = cupOf({}, { us: 26, them: 25 }, { stage: 'final', us: 30, them: 29 })
  const show = beats(run)
  const at = (match: number, phase: string) => show.findIndex((b) => b.match === match && b.phase === phase)

  it('gets the score of this match, then the next match, and in the end the result', () => {
    expect(show[0]).toMatchObject({ phase: 'lead', ms: LEAD })
    expect(hurried(show, 0, run)).toEqual({ at: at(0, 'enter') })
    expect(hurried(show, at(0, 'climb'), run)).toEqual({ at: at(0, 'stand'), ms: HURRIED })
    expect(hurried(show, at(0, 'stand'), run)).toEqual({ at: at(1, 'enter') })
    expect(hurried(show, at(1, 'hang'), run)).toEqual({ at: at(1, 'stand'), ms: HURRIED })
    // The score of the last one can always be read.
    expect(hurried(show, at(2, 'climb'), run)).toEqual({ at: at(2, 'end') })
    expect(show.slice(at(2, 'end')).reduce((s, b) => s + b.ms, 0)).toBe(END)
    expect(hurried(show, at(2, 'end'), run)).toEqual({ at: show.length })
  })

  it('jumps through a season in big steps, and then one by one', () => {
    const league = leagues[0]!
    const long = beats(league)
    const stops = []
    for (let i = 0; i < long.length;) { i = hurried(long, i, league).at; if (long[i]) stops.push(played(long[i]!)) }
    expect(stops).toEqual([17, 29, 30, 31, 32, 33, 34])
  })
})
