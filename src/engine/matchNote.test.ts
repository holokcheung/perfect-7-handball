import { describe, expect, it } from 'vitest'
import { newDraft, pick, play, pool, rate, type Match, type NoteId, type Run } from '.'
import { fixture } from './fixture'
import { matchNote } from './matchNote'
import { stream } from './rng'
import { season } from './season'
import { worldCup } from './worldcup'

/** All kinds of teams, most of them good: they are the ones who go out by a goal. */
const cups = Array.from({ length: 4000 }, (_, i) => worldCup(`cup${i}`, 'luck', 76 + (i % 24), fixture))
const seasons = Array.from({ length: 1500 }, (_, i) => season(`season${i}`, 'luck', 86 + (i % 14), fixture))

const said = (runs: Run[]) => runs.flatMap((run) => { const note = matchNote(run); return note ? [{ run, note, m: note.match! }] : [] })
const count = (runs: Run[]) => said(runs).reduce<Partial<Record<NoteId, number>>>((all, { note }) => ({ ...all, [note.id]: (all[note.id] ?? 0) + 1 }), {})

/** What each sentence claims, read from the result alone. */
const TRUE: Partial<Record<NoteId, (m: Match, run: Run) => boolean>> = {
  'match-goals': (m) => m.result === 'L' && [1, 2].includes(m.them - m.us) && !m.decidedBy,
  'match-extra': (m) => m.result === 'L' && m.them > m.us && m.decidedBy === 'extra-time',
  'match-shootout': (m) => m.result === 'L' && m.them > m.us && m.decidedBy === 'shoot-out',
  'match-draw': (m) => m.result === 'D' && m.us === m.them,
  'match-only': (m, run) => m.result !== 'W' && run.w === (run.kind === 'club' ? 34 : 9) - 1 && (run.finish === 'champion' || run.place === 1),
  'match-title': (m, run) => m.result !== 'W' && run.kind === 'club' && run.place! > 1,
}

describe('the note about a match', () => {
  it('says what the result says, over many runs', () => {
    for (const { run, note, m } of said([...cups, ...seasons])) {
      expect(run.matches).toContainEqual(m)
      if (!TRUE[note.id]!(m, run)) throw new Error(`${note.id} is not true of ${JSON.stringify(m)}`)
      expect(note).toEqual({ id: note.id, good: false, who: [], wording: 0, match: m })
    }
    const cup = count(cups)
    for (const id of ['match-goals', 'match-extra', 'match-shootout', 'match-draw', 'match-only'] as const) expect(cup[id], id).toBeGreaterThan(10)
    const league = count(seasons)
    for (const id of ['match-only', 'match-title'] as const) expect(league[id], id).toBeGreaterThan(10)
    expect(Object.keys(league).length).toBe(2)
  })

  it('is about the match that ended a World Championship', () => {
    for (const { run, m } of said(cups)) {
      const stages = { champion: ['group', 'main'], silver: ['final'], bronze: ['semi'], fourth: ['semi', 'bronze'], 'quarter-final': ['quarter'], 'main-round': ['group', 'main'], group: ['group'], league: [] }[run.finish]
      expect(stages).toContain(m.stage)
      // In a group it has to be a match that counted at the end.
      if (run.finish === 'main-round') expect(run.tables[1]!.rows.map((r) => r.id)).toContain(m.opponent.id)
    }
  })

  it('never misses a knockout match lost by a goal or after sixty minutes', () => {
    for (const run of cups) {
      const last = run.matches.find((m) => ['quarter', 'semi', 'final'].includes(m.stage) && m.result === 'L')
      if (last && (last.decidedBy || last.them - last.us === 1)) expect(matchNote(run)?.match).toEqual(last)
    }
  })

  it('only blames a match in a table when a win there would have brought the title, or the next round', () => {
    const places = { group: 3, 'main-round': 2, league: 1 } as const
    const seen = { group: 0, 'main-round': 0, league: 0 }
    for (const { run, note, m } of said([...cups, ...seasons])) {
      const { finish } = run
      if ((finish !== 'group' && finish !== 'main-round' && finish !== 'league') || note.id === 'match-only') continue
      // The same table with a win in that match.
      const rows = run.tables.at(-1)!.rows.map((r) => {
        const more = m.result === 'D' ? 1 : 2
        return { ...r, pts: r.pts + (r.you ? more : r.id === m.opponent.id ? -more : 0) }
      })
      const you = rows.find((r) => r.you)!
      const above = rows.filter((r) => !r.you && r.pts >= you.pts).length
      if (above >= places[finish]) throw new Error(`${note.id} against ${m.opponent.id} changed nothing: ${rows.map((r) => `${r.id} ${r.pts}`).join(', ')}`)
      seen[finish]++
    }
    for (const [finish, times] of Object.entries(seen)) expect(times, finish).toBeGreaterThan(10)
  })

  it('has nothing to say about a perfect run, a clear defeat or a title won with a few points dropped', () => {
    const [perfect] = cups.filter((r) => r.perfect)
    expect(matchNote(perfect!)).toBeUndefined()
    const clear = cups.filter((r) => r.finish === 'quarter-final' && r.matches.at(-1)!.them - r.matches.at(-1)!.us > 2 && !r.matches.at(-1)!.decidedBy)
    expect(clear.length).toBeGreaterThan(0)
    for (const run of clear) expect(matchNote(run)).toBeUndefined()
    const champions = seasons.filter((r) => r.place === 1 && r.w < 33)
    expect(champions.length).toBeGreaterThan(0)
    for (const run of champions) expect(matchNote(run)).toBeUndefined()
  })
})

describe('a rating with its run', () => {
  const GENERAL = ['out-one', 'weakest', 'weakest-elite']
  it('only adds the match when the other notes are general, and never more than three bad ones', () => {
    let added = 0
    for (let i = 0; i < 1500; i++) {
      const rng = stream('match note', i)
      let d = newDraft({ kind: i % 3 ? 'nation' : 'club', pool: 'alltime', style: 'open' }, `n${i}`, fixture)
      while (!d.done) {
        const all = pool(d, fixture).flatMap((e) => e.open.map((pos) => ({ id: e.card.id, pos })))
        const c = all[Math.floor(rng() * rng() * all.length)]!
        d = pick(d, c.id, c.pos, fixture)
      }
      const run = play(d, fixture)
      const { notes: before, ...rest } = rate(d.picks, fixture)
      const { notes, ...same } = rate(d.picks, fixture, run)
      expect(same).toEqual(rest)
      const bad = before.filter((n) => !n.good)
      const wanted = run.perfect || !bad.every((n) => GENERAL.includes(n.id)) ? undefined : matchNote(run)
      expect(notes).toEqual(wanted ? [...before.filter((n) => n.good), wanted, ...bad] : before)
      expect(notes.filter((n) => !n.good).length).toBeLessThanOrEqual(3)
      if (wanted) added++
    }
    expect(added).toBeGreaterThan(20)
  })
})
