import { describe, expect, it } from 'vitest'
import { names, newDraft, pick, pool, POSITIONS, rate, type Card, type Draft, type GameData, type NoteId, type Pos } from '.'
import { fixture } from './fixture'
import { measure, playerRating, sevenOf, type Seven } from './rating'
import { stream } from './rng'

const NAMES: Record<Pos, string> = { GK: 'Per Landvik', LW: 'Jan Quick', LB: 'Ole Hammer', CB: 'Ivo Mozart', RB: 'Leo Left', RW: 'Max Wing', PV: 'Uwe Wall' }

/** A solid, balanced seven from seven different teams, changed where a test needs it. */
function seven(change: Partial<Record<Pos, Partial<Card>>> = {}): { picks: Draft['picks']; data: GameData; cards: Seven } {
  const cards = Object.fromEntries(
    POSITIONS.map((p): [Pos, Card] => {
      const keeper = p === 'GK'
      const base = keeper ? { att: 0, ply: 0, def: 0, spd: 0, sav: 88, out: 80 } : { att: 88, ply: 85, def: 87, spd: 85, sav: 0, out: 0 }
      return [p, { id: `T${p}:2010s:${p}`, personId: p, name: NAMES[p], teamId: `T${p}`, era: '2010s', pos: [p], hand: p === 'RB' || p === 'RW' ? 'L' : 'R', ovr: 88, ...base, price: 1, ...change[p] }]
    }),
  ) as Seven
  const list = POSITIONS.map((p) => cards[p])
  return {
    cards,
    picks: Object.fromEntries(POSITIONS.map((p) => [p, cards[p].id])),
    data: { teams: list.map((c) => ({ id: c.teamId, kind: 'nation', name: `Team ${c.teamId}`, short: 'T', colors: ['#000000', '#FFFFFF'] })), cards: list, wc: [], league: [] },
  }
}
const rated = (change?: Parameters<typeof seven>[0]) => {
  const { picks, data } = seven(change)
  return rate(picks, data)
}
const ovr = (change?: Parameters<typeof seven>[0]) => {
  const { cards, data } = seven(change)
  return measure(cards, data).ovr
}

function randomSeven(seed: number): Draft {
  const rng = stream('rating', seed)
  let d = newDraft({ kind: seed % 2 ? 'club' : 'nation', pool: seed % 3 ? 'alltime' : 'now', style: 'open' }, `r${seed}`, fixture)
  while (!d.done) {
    const all = pool(d, fixture).flatMap((e) => e.open.map((pos) => ({ id: e.card.id, pos, ovr: e.card.ovr })))
    // Some careless teams and some good ones.
    const c = seed % 4 ? all[Math.floor(rng() * all.length)]! : all[0]!
    d = pick(d, c.id, c.pos, fixture)
  }
  return d
}

describe('team rating', () => {
  it('weighs positions as in the design', () => {
    const plus = (p: Pos) => ovr({ [p]: { ovr: 98 } }) - ovr()
    expect(ovr()).toBeCloseTo(88)
    expect(Object.fromEntries(POSITIONS.map((p) => [p, Math.round(plus(p) * 10)]))).toEqual({ GK: 20, LW: 10, LB: 15, CB: 17, RB: 15, RW: 10, PV: 13 })
  })

  it('takes 2 points off out of position and 1 for a right-hander on the right', () => {
    const c = seven().cards
    expect(playerRating(c.LB, 'LB')).toBe(88)
    expect(playerRating({ ...c.LB, pos: ['CB', 'LB'] }, 'LB')).toBe(86)
    expect(playerRating({ ...c.RB, hand: 'R' }, 'RB')).toBe(87)
    expect(playerRating({ ...c.RB, hand: null }, 'RB')).toBe(88)
    expect(playerRating({ ...c.LB, hand: 'L' }, 'LB')).toBe(88)
  })

  it('makes a weak line cost more the further under it is', () => {
    const noDefence = (def: number) => ({ LB: { def }, CB: { def }, RB: { def }, PV: { def } })
    const small = ovr() - ovr(noDefence(80))
    const big = ovr() - ovr(noDefence(70))
    expect(small).toBeGreaterThan(0)
    expect(big).toBeGreaterThan(3 * small)
  })

  it('lets a balanced seven beat seven better scorers who cannot defend', () => {
    const scorers = { LB: { ovr: 90, att: 97, def: 60 }, CB: { ovr: 90, att: 95, def: 58 }, RB: { ovr: 90, att: 97, def: 60 }, PV: { ovr: 90, att: 93, def: 62 } }
    expect(ovr(scorers)).toBeLessThan(ovr() - 1)
  })

  it('builds defence from the middle, not the wings', () => {
    expect(rated({ LW: { def: 40 }, RW: { def: 40 } }).lines.defence).toBe(rated().lines.defence)
    expect(rated({ CB: { def: 99 } }).lines.defence).toBeGreaterThan(rated().lines.defence)
  })

  it('gives a small, capped bonus for having played together', () => {
    const same = { teamId: 'TGK' }
    expect(ovr({ LW: same }) - ovr()).toBeCloseTo(0.4)
    expect(ovr({ LW: { ...same, era: '2000s' } })).toBeCloseTo(ovr())
    expect(ovr({ LW: same, LB: same, CB: same, RB: same, RW: same, PV: same }) - ovr()).toBeCloseTo(1.2)
  })

  it('tells legends of different decades apart', () => {
    const legend = (decade: '1980s' | '1990s') => ({ teamId: 'URS', era: 'legends' as const, decade })
    expect(ovr({ GK: legend('1980s'), LW: legend('1980s') }) - ovr()).toBeCloseTo(0.4)
    expect(ovr({ GK: legend('1980s'), LW: legend('1990s') })).toBeCloseTo(ovr())
    expect(rated({ GK: legend('1980s'), LW: legend('1980s') }).notes).toContainEqual({ id: 'together', good: true, who: ['GK', 'LW'], wording: 0, where: { teamId: 'URS', era: '1980s' } })
  })

  it('knows team-mates who were drafted from different teams', () => {
    const { picks, data, cards } = seven()
    const both = [cards.GK, cards.PV].map((c) => ({ ...c, id: `KIE:2010s:${c.personId}`, teamId: 'KIE', era: '2010s' as const }))
    const more = { ...data, cards: [...data.cards, ...both], teams: [...data.teams, { ...data.teams[0]!, id: 'KIE', name: 'Kiel' }] }
    expect(measure(cards, more).ovr - measure(cards, data).ovr).toBeCloseTo(0.4)
    expect(rate(picks, more).notes).toContainEqual({ id: 'together', good: true, who: ['GK', 'PV'], wording: 0, where: { teamId: 'KIE', era: '2010s' } })
  })

  it('grades from D to S', () => {
    const at = (n: number) => rated(Object.fromEntries(POSITIONS.map((p) => [p, { ovr: n }])) as Parameters<typeof seven>[0]).grade
    expect([70, 74, 79, 83, 86, 89, 92, 96].map(at)).toEqual(['D', 'C', 'C+', 'B', 'B+', 'A', 'A+', 'S'])
  })

  it('needs all seven', () => {
    const { picks, data } = seven()
    expect(() => rate({ ...picks, PV: undefined }, data)).toThrow('PV')
  })
})

describe('names', () => {
  const called = (change: Parameters<typeof seven>[0]) => {
    const { picks, data } = seven(change)
    return names(picks, data)
  }
  const short = (name: string, teamId = 'DEN') => called({ LB: { name, teamId } }).LB
  it('are surnames, the way commentators use them', () => {
    expect(short('Nikola Karabatić')).toBe('Karabatić')
    expect(short('José Javier Hombrados')).toBe('Hombrados')
    expect(short('Rafael van der Vaart')).toBe('van der Vaart')
    expect(short('Ahmed El-Ahmar')).toBe('El-Ahmar')
    expect(short('Zorro')).toBe('Zorro')
    expect(short('Rutger ten Velde')).toBe('ten Velde')
    expect(short('Mohamed Abdel Salam')).toBe('Abdel Salam')
    expect(short('Yassine Ben Salem')).toBe('Ben Salem')
    expect(short('Khalid bin Saleh')).toBe('bin Saleh')
    expect(short('Valentino Dello Vicario')).toBe('Dello Vicario')
    expect(short('Marcos da Silva')).toBe('da Silva')
    expect(short('Bjarni í Selvindi', 'FRO')).toBe('í Selvindi')
    expect(short('Juan Pedro de Miguel')).toBe('de Miguel')
    expect(short('Guðjón Valur Sigurðsson')).toBe('Sigurðsson')
  })
  it('keep surnames of two words together', () => {
    expect(short('René Toft Hansen')).toBe('Toft Hansen')
    expect(short('Mikkel Hansen')).toBe('Hansen')
    expect(short('Gonzalo Pérez de Vargas')).toBe('Pérez de Vargas')
    expect(short('Víctor Hugo López Romero')).toBe('López Romero')
    expect(short('Kim Ekdahl Du Rietz')).toBe('Ekdahl Du Rietz')
    expect(short('Elias Ellefsen á Skipagøtu')).toBe('Ellefsen á Skipagøtu')
    expect(short('Hákun West Av Teigum')).toBe('West Av Teigum')
    expect(short('Mohamed Sharaf El-Din')).toBe('Sharaf El-Din')
    expect(short('Fernando Pacheco Filho')).toBe('Pacheco Filho')
    expect(short('Maximiliano Cabrera Caro', 'CHI')).toBe('Cabrera Caro')
    expect(short('Alexandre Chan Blanco', 'USA')).toBe('Chan Blanco')
    expect(short('Martin Clemons Axelsson', 'USA')).toBe('Clemons Axelsson')
    expect(short('Lukas Karlskov Hansen', 'USA')).toBe('Karlskov Hansen')
    expect(short('Mustapha Hadj Sadok', 'ALG')).toBe('Hadj Sadok')
  })
  it('stay whole where the family name comes first, and where a player is known by his first names', () => {
    expect(short('Yoon Kyung-shin', 'KOR')).toBe('Yoon Kyung-shin')
    expect(short('Yoon Kyung-shin', 'gummersbach')).toBe('Yoon Kyung-shin')
    expect(short('Jeong Han', 'KOR')).toBe('Jeong Han')
    expect(short('Tse Wing Fai', 'HKG')).toBe('Tse Wing Fai')
    expect(short('Eduardo Filipe Coelho')).toBe('Eduardo Filipe Coelho')
  })
  it('are whole for two with the same surname, also when a source left out the accent', () => {
    for (const luka of ['Luka Karabatić', 'Luka Karabatic']) {
      const s = called({ LB: { name: 'Nikola Karabatić' }, PV: { name: luka } })
      expect([s.LB, s.PV, s.GK]).toEqual(['Nikola Karabatić', luka, 'Landvik'])
    }
    const s = called({ PV: { name: 'René Toft Hansen' }, LB: { name: 'Mikkel Hansen' }, RB: { name: 'Henrik Toft Hansen' } })
    expect([s.PV, s.LB, s.RB]).toEqual(['René Toft Hansen', 'Hansen', 'Henrik Toft Hansen'])
  })
  it('come from the picks of a finished seven', () => {
    const { picks, data } = seven()
    expect(names(picks, data)).toEqual({ GK: 'Landvik', LW: 'Quick', LB: 'Hammer', CB: 'Mozart', RB: 'Left', RW: 'Wing', PV: 'Wall' })
  })
  it('come from the picks of a seven that is not finished too', () => {
    const { picks, data } = seven()
    expect(names({}, data)).toEqual({})
    expect(names({ GK: picks.GK, RW: picks.RW }, data)).toEqual({ GK: 'Landvik', RW: 'Wing' })
  })
})

/** How many players each sentence names. src/i18n/notes.en.draft.md says who they are. */
type FromTheSeven = Exclude<NoteId, `match-${string}`>
const WHO: Record<FromTheSeven, 0 | 1 | 2> = {
  'gk-wins': 1, 'gk-safe': 1, 'gk-outlet': 2, 'gk-hole': 1, 'gk-short': 1,
  'def-block': 2, 'def-line': 0, 'def-boss': 1, 'def-nobody': 0, 'def-alone': 1, 'def-thin': 0, 'def-leaks': 0,
  'shot-both': 2, 'shot-star': 1, 'shot-all': 0, 'shot-none': 0, 'shot-side': 1, 'shot-short': 0,
  'play-boss': 1, 'play-line': 0, 'play-scorer': 1, 'play-nobody': 0, 'play-alone': 1,
  'pace-wings': 2, 'pace-line': 0, 'pace-slow': 0, 'pace-wing': 1,
  'wing-finish': 1, 'wing-waste': 1,
  'pivot-both': 1, 'pivot-line': 1, 'pivot-quiet': 1, 'pivot-swap': 1,
  together: 2, 'all-world-class': 0, balanced: 0, 'left-side': 2, 'hand-back': 1, 'hand-wing': 1,
  'out-many': 0, 'out-one': 1, 'squad-players': 0, gap: 2, 'thin-spot': 1, 'best-player': 1, weakest: 1, 'weakest-elite': 1,
}

/** The others need a run. matchNote.test.ts has them. */
const FROM_THE_SEVEN = Object.keys(WHO) as FromTheSeven[]

describe('notes', () => {
  const find = (id: NoteId, change?: Parameters<typeof seven>[0]) => rated(change).notes.find((n) => n.id === id)

  it('talk about this seven', () => {
    expect(find('gk-wins', { GK: { sav: 97, ovr: 97 } })).toEqual({ id: 'gk-wins', good: true, who: ['GK'], wording: 0 })
    expect(find('def-nobody', { LB: { def: 62 }, CB: { def: 60 }, RB: { def: 61 }, PV: { def: 70 } })).toEqual({ id: 'def-nobody', good: false, who: [], wording: 0 })
    expect(find('hand-back', { RB: { hand: 'R' } })?.who).toEqual(['RB'])
    expect(find('out-many', { LB: { pos: ['CB', 'LB'], ovr: 84 }, CB: { pos: ['LB', 'CB'] }, RB: { pos: ['RW', 'RB'] } })?.count).toBe(3)
  })

  it('name the players in the order the sentence needs them', () => {
    expect(find('def-block', { PV: { def: 95 }, LB: { def: 91 } })?.who).toEqual(['PV', 'LB'])
    expect(find('gk-outlet', { GK: { out: 90 }, RW: { spd: 95 } })?.who).toEqual(['GK', 'RW'])
    expect(find('shot-star', { RB: { att: 97 } })?.who).toEqual(['RB'])
    expect(find('gap', { CB: { ovr: 97 }, LW: { ovr: 75 } })?.who).toEqual(['CB', 'LW'])
    expect(find('out-one', { LB: { pos: ['CB', 'LB'], ovr: 84 } })?.who).toEqual(['LB'])
  })

  it('call a player out of position only when he is weak there', () => {
    const pos: Pos[] = ['CB', 'LB']
    expect(find('out-one', { LB: { pos, ovr: 96 } })).toBeUndefined()
    expect(find('out-one', { LB: { pos, ovr: 86 } })).toBeUndefined()
    expect(find('out-one', { LB: { pos, ovr: 85 } })?.who).toEqual(['LB'])
    // Of two it is the one who loses more by it.
    expect(find('out-one', { LB: { pos, ovr: 96 }, RW: { pos: ['LW', 'RW'], ovr: 80 } })?.who).toEqual(['RW'])
    const three = { CB: { pos: ['LB', 'CB'] as Pos[], ovr: 95 }, RB: { pos: ['RW', 'RB'] as Pos[], ovr: 95 } }
    expect(find('out-many', { ...three, LB: { pos, ovr: 95 } })).toBeUndefined()
  })

  it('find fault with the position and not with the man when he is rated 72 or less', () => {
    const blames = (change: Parameters<typeof seven>[0]) => rated(change).notes.filter((x) => !x.good)
    const wing = blames({ CB: { ovr: 97 }, RW: { ovr: 72, att: 72, spd: 74 } })
    expect(wing.filter((x) => x.id === 'thin-spot').map((x) => x.who)).toEqual([['RW']])
    expect(wing.some((x) => x.id !== 'thin-spot' && x.who.includes('RW'))).toBe(false)
    expect(blames({ CB: { ovr: 97 }, RW: { ovr: 73, att: 72 } }).some((x) => x.id === 'wing-waste')).toBe(true)
    expect(blames({ GK: { ovr: 65, sav: 65, out: 63 } }).map((x) => x.id)).toContain('thin-spot')
  })

  it('tell a centre back who shoots from one who does neither, and a weak spot from an elite one', () => {
    expect(find('play-scorer', { CB: { ply: 70, att: 90 } })?.who).toEqual(['CB'])
    expect(find('play-nobody', { CB: { ply: 70, att: 70 } })?.who).toEqual([])
    expect(find('weakest', { RW: { ovr: 83 } })?.who).toEqual(['RW'])
    expect(find('weakest-elite', { RW: { ovr: 84 } })?.who).toEqual(['RW'])
  })

  it('see that a back can run the attack, and that a centre back can shoot from nine metres', () => {
    const scorer = { ply: 70, att: 90 }
    expect(find('play-scorer', { CB: scorer, LB: { ply: 97 }, RB: { ply: 70 } })).toBeUndefined()
    expect(find('play-nobody', { CB: { ply: 70, att: 70 }, LB: { ply: 70 }, RB: { ply: 91 } })).toBeUndefined()
    expect(find('play-scorer', { CB: scorer, LB: { ply: 83 }, RB: { ply: 83 } })).toBeDefined()
    const weak = { att: 80 }
    expect(find('shot-none', { LB: weak, RB: weak, CB: { att: 82 } })).toBeDefined()
    expect(find('shot-none', { LB: weak, RB: weak, CB: { att: 94 } })).toBeUndefined()
  })

  it('can all come up, with the right number of players and nothing the sentence does not need', () => {
    const seen = new Map<NoteId, Set<number>>()
    for (let i = 0; i < 12000; i++) {
      const rng = stream('notes', i)
      const level = 60 + 35 * rng()
      const n = (spread = 35) => Math.round(Math.min(99, Math.max(45, level + spread * (rng() - 0.4))))
      const mate = rng() < 0.2
      const change = Object.fromEntries(
        POSITIONS.map((p) => {
          const numbers = p === 'GK' ? { sav: n(), out: n() } : { att: n(), ply: n(), def: n(), spd: n() }
          const pos: Pos[] = p !== 'GK' && rng() < 0.15 ? [p === 'LB' ? 'CB' : 'LB', p] : [p]
          return [p, { ...numbers, pos, ovr: n(20), personId: `${p}${i}`, hand: rng() < 0.2 ? 'R' : 'L', ...(mate && rng() < 0.5 && { teamId: 'TGK' }) }]
        }),
      ) as Parameters<typeof seven>[0]
      for (const note of rated(change).notes) {
        seen.set(note.id, (seen.get(note.id) ?? new Set()).add(note.wording))
        if (note.who.length !== WHO[note.id as FromTheSeven]) throw new Error(`${note.id} names ${note.who}`)
        if ((note.where !== undefined) !== (note.id === 'together') || (note.count !== undefined) !== (note.id === 'out-many')) throw new Error(`${note.id} has the wrong extras`)
      }
    }
    expect(FROM_THE_SEVEN.filter((id) => !seen.has(id))).toEqual([])
    expect(FROM_THE_SEVEN.filter((id) => seen.get(id)!.size > 1)).toEqual(['gk-safe', 'gk-short', 'def-block', 'shot-both', 'play-boss', 'play-line', 'pace-wings'])
  })

  it('read the same every time for the same seven', () => {
    const { picks } = randomSeven(4)
    expect(rate(picks, fixture)).toEqual(rate(JSON.parse(JSON.stringify(picks)), JSON.parse(JSON.stringify(fixture))))
  })

  it('say nothing bad only about a flawless team', () => {
    const top = Object.fromEntries(
      POSITIONS.map((p) => [p, p === 'GK' ? { ovr: 97, sav: 98, out: 92 } : { ovr: 97, att: 97, ply: 95, def: 95, spd: 95 }]),
    ) as Parameters<typeof seven>[0]
    expect(rated(top).notes.every((n) => n.good)).toBe(true)
  })

  it('always give a good and a bad one, at most three of each, and there are plenty of them', () => {
    const ids = new Set<string>()
    for (let i = 0; i < 3000; i++) {
      const r = rate(randomSeven(i).picks, fixture)
      const good = r.notes.filter((n) => n.good)
      const bad = r.notes.filter((n) => !n.good)
      expect(good.length).toBeGreaterThan(0)
      expect(good.length).toBeLessThanOrEqual(3)
      expect(bad.length).toBeLessThanOrEqual(3)
      if (!bad.length) expect(Math.min(...Object.values(r.players))).toBeGreaterThanOrEqual(92)
      expect(new Set(r.notes.map((n) => n.id)).size).toBe(r.notes.length)
      for (const n of r.notes) {
        ids.add(n.id)
        expect(n.who.length).toBe(WHO[n.id as FromTheSeven])
      }
      expect(r.ovr).toBeGreaterThanOrEqual(0)
      expect(r.ovr).toBeLessThanOrEqual(99)
      for (const v of Object.values(r.lines)) expect(Number.isInteger(v) && v >= 0 && v <= 99).toBe(true)
    }
    expect(ids.size).toBeGreaterThanOrEqual(20)
  })

  it('come from the cards in the picks', () => {
    const { picks, data, cards } = seven()
    expect(sevenOf(picks, data)).toEqual(cards)
  })
})
