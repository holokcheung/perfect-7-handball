import { describe, expect, it } from 'vitest'
import { canReroll, dailySeed, DECADES, move, moveTargets, newDraft, pick, pool, POSITIONS, reroll, reserve, type Card, type Draft, type GameData, type Kind, type Mode, type Pool, type Pos, type Spin, type Style } from '.'
import { fixture } from './fixture'
import { stream, type Rng } from './rng'
import { COINS } from './tuning'

const MODES: Mode[] = (['nation', 'club'] as Kind[]).flatMap((kind) =>
  (['alltime', 'now'] as Pool[]).flatMap((p) => (['open', 'memory', 'budget'] as Style[]).map((style) => ({ kind, pool: p, style }))),
)
const label = (m: Mode) => `${m.kind} ${m.pool} ${m.style}`
const byId = new Map(fixture.cards.map((c) => [c.id, c]))
const plain: GameData = { ...fixture, cards: fixture.cards.filter((c) => c.era !== 'legends') }
const legal = (d: Draft, data: GameData) => pool(d, data).flatMap((e) => e.open.map((pos) => ({ card: e.card, pos })))

/** Plain checks instead of expect(), which is far too slow for a few hundred thousand of them. */
function must(ok: boolean, what: string) {
  if (!ok) throw new Error(what)
}

function checkState(d: Draft, data: GameData, cards: Map<string, Card>) {
  const placed = POSITIONS.filter((p) => d.picks[p])
  must(d.order.length === placed.length && placed.every((p) => d.order.includes(d.picks[p]!)), 'order and picks agree')
  must(placed.every((p) => cards.get(d.picks[p]!)!.pos.includes(p)), 'everyone can play where he is')
  must(new Set(placed.map((p) => cards.get(d.picks[p]!)!.personId)).size === placed.length, 'nobody is drafted twice')
  must(d.done === (placed.length === 7) && d.round === Math.min(7, placed.length + 1), 'round and done')
  must(d.history.at(-1)!.teamId === d.spin.teamId && d.history.at(-1)!.era === d.spin.era, 'history ends with the spin')
  if (d.mode.style === 'budget') must(d.coins >= 0 && d.coins === COINS - d.order.reduce((sum, id) => sum + cards.get(id)!.price, 0), 'coins add up')
  must(d.done || legal(d, data).length > 0, 'stuck: no legal pick')
}

/** Plays a game doing anything the rules allow, at random. `greed` always buys the dearest player, to run out of coins. */
function wild(mode: Mode, seed: string, data: GameData, cards: Map<string, Card>, rng: Rng, greed: boolean): Draft {
  let d = newDraft(mode, seed, data)
  checkState(d, data, cards)
  for (let steps = 0; !d.done; steps++) {
    if (steps > 100) throw new Error('stuck')
    for (const wheel of ['team', 'era'] as const) {
      if (rng() < 0.3 && canReroll(d, wheel, data)) {
        const before = d.spin
        d = reroll(d, wheel, data)
        must((d.spin.teamId !== before.teamId) === (wheel === 'team') && (d.spin.era !== before.era) === (wheel === 'era'), 'a reroll turns its own wheel only')
        checkState(d, data, cards)
      }
    }
    const moves = POSITIONS.flatMap((from) => moveTargets(d, from, data).map((to) => [from, to] as const))
    if (moves.length && rng() < 0.4) {
      const [from, to] = moves[Math.floor(rng() * moves.length)]!
      d = move(d, from, to, data)
      checkState(d, data, cards)
    }
    const options = legal(d, data)
    const choice = greed ? options.reduce((a, b) => (b.card.price > a.card.price ? b : a)) : options[Math.floor(rng() * options.length)]!
    d = pick(d, choice.card.id, choice.pos, data)
    checkState(d, data, cards)
  }
  return d
}

/** A tiny, nasty game: few people, many of them on several cards, and prices that leave no slack. Some have legends. */
function nasty(seed: number): GameData {
  const rng = stream('nasty', seed)
  const any = <T>(list: readonly T[]) => list[Math.floor(rng() * list.length)]!
  const out = POSITIONS.filter((p) => p !== 'GK')
  const people = Array.from({ length: 12 }, (_, i) => ({ id: `p${i}`, keeper: i < 2 }))
  const teams = ['X', 'Y', 'Z'].map((id) => ({ id, kind: 'nation' as const, name: id, short: id, colors: ['#000000', '#FFFFFF'] as [string, string] }))
  const cards: Card[] = teams.flatMap((t) =>
    (seed % 3 ? (['legends', '2000s', '2010s'] as const) : (['2000s', '2010s'] as const)).flatMap((era) =>
      people.filter(() => rng() < 0.5).map((p): Card => {
        const pos: Pos[] = p.keeper ? ['GK'] : [...new Set([any(out), any(out), any(out)])]
        return { id: `${t.id}:${era}:${p.id}`, personId: p.id, name: p.id, teamId: t.id, era, pos, hand: null, ovr: 80, att: 80, ply: 80, def: 80, spd: 80, sav: 80, out: 80, price: any([1, 5, 12, 20, 34]) }
      }),
    ),
  )
  return { teams, cards, wc: [], league: [] }
}

/** Every way to finish the draft, tried one by one. */
function canFinish(open: Pos[], gone: string[], coins: number, cards: Card[]): boolean {
  const [pos, ...rest] = open
  if (!pos) return true
  return cards.some((c) => c.pos.includes(pos) && !gone.includes(c.personId) && c.price <= coins && canFinish(rest, [...gone, c.personId], coins - c.price, cards))
}

describe('a draft never gets stuck', () => {
  it.each(MODES.map((m) => [label(m), m] as const))('%s, 2000 random games with rerolls, moves and overspending', (_, mode) => {
    for (let i = 0; i < 2000; i++) wild(mode, `fuzz:${i}`, fixture, byId, stream('wild', i), i % 3 === 0)
  }, 60_000)

  it.each(MODES.map((m) => [label(m), m] as const))('%s, the same without a legend in the data', (_, mode) => {
    for (let i = 0; i < 300; i++) wild(mode, `plain:${i}`, plain, byId, stream('plain', i), i % 3 === 0)
  }, 60_000)

  it('also holds with hardly any players, and blocks exactly the picks that would end in a dead end', () => {
    let games = 0
    let traps = 0
    for (let i = 0; games < 400; i++) {
      const data = nasty(i)
      const style = i % 2 ? 'budget' : 'open'
      const coins = style === 'budget' ? COINS : Infinity
      // Nobody can count on a legend spin, so a seven has to be possible without one.
      const sure = data.cards.filter((c) => c.era !== 'legends')
      if (!canFinish([...POSITIONS], [], coins, sure)) continue
      games++
      const cards = new Map(data.cards.map((c) => [c.id, c]))
      const mode: Mode = { kind: 'nation', pool: 'alltime', style }
      wild(mode, `nasty:${i}`, data, cards, stream('nasty play', i), i % 3 === 0)
      // Walk through one more game, checking every offer against brute force.
      let d = newDraft(mode, `nasty:${i}`, data)
      while (!d.done) {
        const open = POSITIONS.filter((p) => !d.picks[p])
        const gone = d.order.map((id) => cards.get(id)!.personId)
        for (const { card, open: offered } of pool(d, data)) {
          for (const pos of open) {
            const fits = card.pos.includes(pos) && !gone.includes(card.personId)
            const left = style === 'budget' ? d.coins - card.price : Infinity
            const fine = fits && left >= 0 && canFinish(open.filter((p) => p !== pos), [...gone, card.personId], left, sure)
            must(offered.includes(pos) === fine, `offer at ${pos} is right`)
            if (fits && !fine) traps++
          }
        }
        const options = legal(d, data)
        const { card, pos } = options.reduce((a, b) => (b.card.price > a.card.price ? b : a))
        d = pick(d, card.id, pos, data)
      }
    }
    expect(traps).toBeGreaterThan(100)
  }, 60_000)
})

describe('spins', () => {
  const alltime: Mode = { kind: 'nation', pool: 'alltime', style: 'open' }

  it('choose the team first, so teams with many decades come up as often as the rest', () => {
    const counts = new Map<string, number>()
    const n = 6000
    for (let i = 0; i < n; i++) {
      const { teamId } = newDraft(alltime, `even:${i}`, plain).spin
      counts.set(teamId, (counts.get(teamId) ?? 0) + 1)
    }
    const teams = plain.teams.filter((t) => t.kind === 'nation' && plain.cards.some((c) => c.teamId === t.id)).length
    expect(counts.size).toBe(teams)
    for (const c of counts.values()) expect(Math.abs(c / (n / teams) - 1)).toBeLessThan(0.25)
  })

  it('only repeat a team and decade when a decade reroll has nothing new left', () => {
    const erasOf = (teamId: string) => new Set(plain.cards.filter((c) => c.teamId === teamId && c.era !== 'now').map((c) => c.era))
    let repeats = 0
    for (let i = 0; i < 1000; i++) {
      const { history } = wild(alltime, `repeat:${i}`, plain, byId, stream('repeat', i), false)
      history.forEach((s, at) => {
        const before = history.slice(0, at).filter((x) => x.teamId === s.teamId)
        if (!before.some((x) => x.era === s.era)) return
        repeats++
        // Same team as the spin before it, so a decade reroll, and at most one other decade was still unseen
        // (one with nobody left to pick).
        expect(history[at - 1]!.teamId).toBe(s.teamId)
        expect(erasOf(s.teamId).size - new Set(before.map((x) => x.era)).size).toBeLessThanOrEqual(1)
      })
    }
    expect(repeats).toBeLessThan(30)
  })

  it('only use the teams and eras of the mode', () => {
    for (const mode of MODES) {
      const { spin } = newDraft(mode, 'mode', fixture)
      expect(fixture.teams.find((t) => t.id === spin.teamId)!.kind).toBe(mode.kind)
      expect(spin.era === 'now').toBe(mode.pool === 'now')
    }
  })
})

describe('rerolls', () => {
  it('one per wheel for all time, two teams for today', () => {
    let d = newDraft({ kind: 'nation', pool: 'alltime', style: 'open' }, 's', fixture)
    expect(d.rerolls).toEqual({ team: 1, era: 1 })
    d = reroll(d, 'team', fixture)
    expect(canReroll(d, 'team', fixture)).toBe(false)
    expect(() => reroll(d, 'team', fixture)).toThrow()

    let now = newDraft({ kind: 'club', pool: 'now', style: 'open' }, 's', fixture)
    expect(canReroll(now, 'era', fixture)).toBe(false)
    now = reroll(reroll(now, 'team', fixture), 'team', fixture)
    expect(now.spin.era).toBe('now')
    expect(canReroll(now, 'team', fixture)).toBe(false)
  })

  it('are off when the wheel has nowhere else to go', () => {
    const only = fixture.teams.find((t) => t.kind === 'nation')!.id
    const data = { ...fixture, cards: fixture.cards.filter((c) => c.teamId === only && (c.era === '2000s' || c.era === '2010s')) }
    const d = newDraft({ kind: 'nation', pool: 'alltime', style: 'open' }, 's', data)
    expect(canReroll(d, 'team', data)).toBe(false)
    expect(canReroll(d, 'era', data)).toBe(true)
  })
})

describe('legend spins', () => {
  const alltime: Mode = { kind: 'nation', pool: 'alltime', style: 'open' }
  const isLegend = (s: Spin) => s.era === 'legends'
  const legendTeams = (kind: Kind) => fixture.teams.filter((t) => t.kind === kind && fixture.cards.some((c) => c.teamId === t.id && c.era === 'legends')).map((t) => t.id)
  const finish = (d: Draft, data: GameData, rng: Rng = () => 0) => {
    while (!d.done) {
      const options = legal(d, data)
      const { card, pos } = options[Math.floor(rng() * options.length)]!
      d = pick(d, card.id, pos, data)
    }
    return d
  }
  /** First spins on the legends, with their seeds. */
  const starts = (kind: Kind, data = fixture) =>
    Array.from({ length: 1500 }, (_, i) => newDraft({ ...alltime, kind }, `start:${i}`, data)).filter((d) => isLegend(d.spin))

  it('come up one time in eight, so six drafts in ten see one', () => {
    const drafts = Array.from({ length: 4000 }, (_, i) => finish(newDraft(alltime, `often:${i}`, fixture), fixture))
    for (let round = 0; round < 7; round++) {
      const share = drafts.filter((d) => isLegend(d.history[round]!)).length / drafts.length
      expect(Math.abs(share - 1 / 8)).toBeLessThan(0.02)
    }
    const seen = drafts.filter((d) => d.history.some(isLegend)).length / drafts.length
    expect(Math.abs(seen - 0.607)).toBeLessThan(0.03)
  })

  it('are in the same rounds of the daily draw for everyone, whatever they pick', () => {
    let some = 0
    for (let day = 10; day < 32; day++) {
      const start = newDraft({ ...alltime, daily: `2027-01-${day}` }, '', fixture)
      const rounds = Array.from({ length: 12 }, (_, i) => finish(start, fixture, stream('person', i)).history.map(isLegend))
      for (const r of rounds) expect(r).toEqual(rounds[0])
      if (rounds[0]!.includes(true)) some++
    }
    expect(some).toBeGreaterThan(5)
  })

  it('stay with the legends when the team is rerolled, and leave them for a decade of that team when the decade is', () => {
    for (const kind of ['nation', 'club'] as const) {
      const seen = { off: 0, on: 0 }
      for (const d of starts(kind)) {
        const other = reroll(d, 'team', fixture)
        expect(other.spin.era).toBe('legends')
        expect(other.spin.teamId).not.toBe(d.spin.teamId)
        const decades = plain.cards.some((c) => c.teamId === d.spin.teamId && c.era !== 'now')
        expect(canReroll(d, 'era', fixture)).toBe(decades)
        seen[decades ? 'on' : 'off']++
        if (!decades) {
          expect(() => reroll(d, 'era', fixture)).toThrow()
          continue
        }
        const { spin } = reroll(d, 'era', fixture)
        expect(spin.teamId).toBe(d.spin.teamId)
        expect(DECADES as readonly string[]).toContain(spin.era)
      }
      expect(Math.min(seen.on, seen.off)).toBeGreaterThan(3)
    }
  })

  it('never come from rerolling a normal spin', () => {
    let tried = 0
    for (let i = 0; i < 1500; i++) {
      const d = newDraft(alltime, `normal:${i}`, fixture)
      if (isLegend(d.spin)) continue
      for (const wheel of ['team', 'era'] as const) {
        if (!canReroll(d, wheel, fixture)) continue
        tried++
        expect(reroll(d, wheel, fixture).spin.era).not.toBe('legends')
      }
    }
    expect(tried).toBeGreaterThan(1000)
  })

  it("can't be rerolled to another team when no other team has legends", () => {
    const [only] = legendTeams('nation')
    const data = { ...fixture, cards: fixture.cards.filter((c) => c.era !== 'legends' || c.teamId === only) }
    const lonely = starts('nation', data)
    expect(lonely.length).toBeGreaterThan(100)
    for (const d of lonely) expect(canReroll(d, 'team', data)).toBe(false)
  })

  it('become normal spins when no legend can be picked', () => {
    const data = { ...fixture, cards: fixture.cards.map((c) => (c.era === 'legends' ? { ...c, price: 99 } : c)) }
    for (let i = 0; i < 300; i++) {
      const budget = finish(newDraft({ ...alltime, style: 'budget' }, `dear:${i}`, data), data)
      expect(budget.history.some(isLegend)).toBe(false)
      // And they are the spins the round would have had anyway.
      expect(budget).toEqual(finish(newDraft({ ...alltime, style: 'budget' }, `dear:${i}`, plain), plain))
    }
  })

  it('change nothing in the drafts that see none', () => {
    let same = 0
    for (let i = 0; i < 300; i++) {
      const d = finish(newDraft(alltime, `quiet:${i}`, fixture), fixture)
      if (d.history.some(isLegend)) continue
      expect(d).toEqual(finish(newDraft(alltime, `quiet:${i}`, plain), plain))
      same++
    }
    expect(same).toBeGreaterThan(80)
  })

  it("don't show the same legends twice while others can be shown", () => {
    // Three teams only, and always the legends of the spin rerolled, so that they run out.
    const teams = legendTeams('nation').slice(0, 3)
    const data = { ...fixture, cards: fixture.cards.filter((c) => c.era !== 'legends' || teams.includes(c.teamId)) }
    let repeats = 0
    for (let i = 0; i < 3000; i++) {
      let d = newDraft(alltime, `twice:${i}`, data)
      const check = () => {
        const before = d.history.slice(0, -1).filter(isLegend).map((s) => s.teamId)
        if (!isLegend(d.spin) || !before.includes(d.spin.teamId)) return
        repeats++
        const fresh = teams.filter((t) => !before.includes(t))
        must(fresh.every((teamId) => !legal({ ...d, spin: { teamId, era: 'legends' } }, data).length), 'legends nobody has seen come first')
      }
      while (!d.done) {
        if (isLegend(d.spin) && canReroll(d, 'team', data)) {
          d = reroll(d, 'team', data)
          check()
        }
        const { card, pos } = legal(d, data)[0]!
        d = pick(d, card.id, pos, data)
        check()
      }
    }
    expect(repeats).toBeGreaterThan(5)
  })

  it('offer three to eight greats from before 2000, each with a line about him', () => {
    for (const d of [...starts('nation'), ...starts('club')]) {
      const cards = pool(d, fixture).map((e) => e.card)
      expect(cards.length).toBeGreaterThanOrEqual(3)
      expect(cards.length).toBeLessThanOrEqual(8)
      expect(cards.every((c) => c.fact && c.decade && c.ovr >= 88)).toBe(true)
    }
  })

  it('never come up with today\'s squads', () => {
    for (const mode of MODES.filter((m) => m.pool === 'now')) for (let i = 0; i < 150; i++) expect(finish(newDraft(mode, `today:${i}`, fixture), fixture).history.every((s) => s.era === 'now')).toBe(true)
  })

  it('count a legend and his card from the 2000s as one person', () => {
    let both = 0
    for (const d of [...starts('nation'), ...starts('club')]) {
      for (const { card, open } of pool(d, fixture)) {
        const later = fixture.cards.find((c) => c.personId === card.personId && c.era !== 'legends' && c.era !== 'now')
        if (!later || !open.length) continue
        both++
        const next = pick(d, card.id, open[0]!, fixture)
        const entry = pool({ ...next, spin: { teamId: later.teamId, era: later.era } }, fixture).find((e) => e.card.id === later.id)!
        expect(entry).toMatchObject({ open: [], blocked: 'taken' })
      }
    }
    expect(both).toBeGreaterThan(20)
  })
})

describe('the daily draw', () => {
  const mode: Mode = { kind: 'nation', pool: 'alltime', style: 'open', daily: '2027-01-13' }
  const first = (d: Draft) => {
    const { card, pos } = legal(d, fixture)[0]!
    return pick(d, card.id, pos, fixture)
  }

  it('depends on the date only', () => {
    const a = newDraft(mode, dailySeed('2027-01-13'), fixture)
    expect(newDraft({ ...mode, kind: 'club', style: 'budget' }, 'anything', fixture)).toEqual(a)
    expect(newDraft({ ...mode, daily: '2027-01-14' }, '', fixture).spin).not.toEqual(a.spin)
    expect(() => dailySeed('13/01/2027')).toThrow()
  })

  it('gives the same spins and rerolls for the same picks', () => {
    const playOn = () => {
      let d = newDraft(mode, '', fixture)
      d = first(reroll(first(d), 'era', fixture))
      d = reroll(d, 'team', fixture)
      while (!d.done) d = first(d)
      return d
    }
    expect(playOn()).toEqual(playOn())
  })

  it('shows most people the same spins even when their picks differ', () => {
    let same = 0
    for (let day = 10; day < 30; day++) {
      const start = newDraft({ ...mode, daily: `2027-01-${day}` }, '', fixture)
      const nexts = legal(start, fixture).map((c) => pick(start, c.card.id, c.pos, fixture).spin)
      if (nexts.every((s) => s.teamId === nexts[0]!.teamId)) same++
    }
    expect(same).toBeGreaterThanOrEqual(18)
  })
})

describe('picks and moves', () => {
  const mode: Mode = { kind: 'nation', pool: 'alltime', style: 'open' }

  it('refuses illegal picks and leaves the draft alone', () => {
    const d = newDraft(mode, 'illegal', fixture)
    const copy = structuredClone(d)
    const keeper = pool(d, fixture).find((e) => e.card.pos[0] === 'GK')!.card
    const elsewhere = fixture.cards.find((c) => c.teamId !== d.spin.teamId)!
    expect(() => pick(d, keeper.id, 'LW', fixture)).toThrow()
    expect(() => pick(d, elsewhere.id, elsewhere.pos[0]!, fixture)).toThrow()
    pick(d, keeper.id, 'GK', fixture)
    expect(d).toEqual(copy)
  })

  it('says why a player is blocked', () => {
    const seen = new Set<string>()
    for (let i = 0; i < 400; i++) {
      let d = newDraft({ kind: 'nation', pool: 'alltime', style: 'budget' }, `why:${i}`, fixture)
      while (!d.done) {
        for (const e of pool(d, fixture)) {
          expect(e.open.length === 0).toBe(e.blocked !== undefined)
          if (e.blocked) seen.add(e.blocked)
        }
        const { card, pos } = legal(d, fixture)[0]!
        d = pick(d, card.id, pos, fixture)
      }
      expect(() => pick(d, d.order[0]!, 'GK', fixture)).toThrow('finished')
    }
    expect([...seen].sort()).toEqual(['no-position', 'taken', 'too-expensive'])
  })

  it('names a reserve that agrees with who is too expensive', () => {
    let blocked = 0
    for (const kind of ['nation', 'club'] as const) {
      for (let i = 0; i < 300; i++) {
        let d = newDraft({ kind, pool: 'alltime', style: 'budget' }, `keep:${i}`, fixture)
        while (!d.done) {
          const keep = reserve(d, fixture)
          must(keep >= POSITIONS.length - d.round && keep <= d.coins, 'the reserve is at least a coin a position and never more than there is')
          for (const e of pool(d, fixture)) {
            if (e.blocked !== 'too-expensive') continue
            blocked++
            must(e.card.price > d.coins - keep, `${e.card.name} costs ${e.card.price}, and ${d.coins} coins less ${keep} is enough`)
          }
          const options = legal(d, fixture)
          const { card, pos } = i % 2 ? options.reduce((a, b) => (b.card.price > a.card.price ? b : a)) : options[0]!
          d = pick(d, card.id, pos, fixture)
        }
      }
    }
    expect(blocked).toBeGreaterThan(100)
    expect(reserve(newDraft(mode, 'open', fixture), fixture)).toBe(0)
  })

  it('moves a player to another open position he can play', () => {
    let tried = 0
    for (let i = 0; i < 200; i++) {
      const d0 = newDraft(mode, `move:${i}`, fixture)
      const two = pool(d0, fixture).find((e) => e.open.length > 1)
      if (!two) continue
      const [from, to] = two.open as [Pos, Pos]
      const d = pick(d0, two.card.id, from, fixture)
      expect(() => move(d, from, 'GK', fixture)).toThrow()
      expect(() => move(d, to, from, fixture)).toThrow()
      if (!moveTargets(d, from, fixture).includes(to)) continue
      const after = move(d, from, to, fixture)
      expect(after.picks).toEqual({ [to]: two.card.id })
      expect(after.spin).toEqual(d.spin)
      tried++
    }
    expect(tried).toBeGreaterThan(50)
  })

  it('sorts best first, and in memory mode gives nothing away', () => {
    const ovr = pool(newDraft(mode, 'sort', fixture), fixture).map((e) => e.card.ovr)
    expect(ovr).toEqual([...ovr].sort((a, b) => b - a))
    const places = pool(newDraft({ ...mode, style: 'memory' }, 'sort', fixture), fixture).map((e) => POSITIONS.indexOf(e.card.pos[0]!))
    expect(places).toEqual([...places].sort((a, b) => a - b))
  })

  it('survives being saved as JSON', () => {
    const d = newDraft(mode, 'json', fixture)
    const saved = JSON.parse(JSON.stringify(d)) as Draft
    expect(saved).toEqual(d)
    const { card, pos } = legal(d, fixture)[0]!
    expect(pick(saved, card.id, pos, fixture)).toEqual(pick(d, card.id, pos, fixture))
  })
})
