import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { DECADES, newDraft, pick, play, pool, rate, type GameData, type Kind, type Pool, type Style } from '../engine'
import { cardById, cardsOf, poolIndex, squad } from '../engine/lookup'
import { price, STAR, TICKETS } from '../engine/tuning'
import da from './da.json'
import de from './de.json'
import fr from './fr.json'
import raw from './game.json'
import { pack } from './pack'

/** The data the app really ships. scripts/build-data.mjs checks the players, this checks that the game works with them. */
const data = raw as unknown as GameData
const MODES = (['nation', 'club'] as Kind[]).flatMap((kind) => (['alltime', 'now'] as Pool[]).flatMap((p) => (['open', 'memory', 'budget'] as Style[]).map((style) => ({ kind, pool: p, style }))))

describe('the data in the app', () => {
  it('is the same as the file, but gets to the player much smaller', () => {
    const file = readFileSync(new URL('./game.json', import.meta.url), 'utf8')
    expect(raw).toStrictEqual(JSON.parse(file))
    expect(pack(JSON.parse(file)).length).toBeLessThan(file.length * 0.6)
  })

  it('still knows everybody who was in a published version, for drafts and results from then', () => {
    const gone = ['SWE:now:Q133272216', 'POL:now:Q142618550', 'POL:now:Q28057596', 'POL:now:Q946012', 'ARG:now:x-agustin-forlino', 'ARG:now:x-pablo-minguez', 'FRO:now:x-tordur-skorheim-guttesen', 'FRO:now:x-roi-berg-hansen', 'FRO:now:x-kjartan-johansen', 'FRO:now:x-isak-vedelsbol']
    for (const id of gone) {
      const card = cardById(data, id)
      expect(card.id).toBe(id)
      expect(squad(data, card.teamId, card.era)).not.toContain(card)
      expect(cardsOf(data, card.personId)).not.toContain(card)
    }
  })

  it('is refused when an id does not say who it is, because the app puts it together again', () => {
    const [card] = data.cards
    expect(() => pack({ ...data, cards: [{ ...card!, id: 'someone' }] })).toThrow(/someone/)
  })

  it.each(MODES)('can be drafted and played: $kind $pool $style', (mode) => {
    for (let i = 0; i < 60; i++) {
      let d = newDraft(mode, `ship:${i}`, data)
      while (!d.done) {
        const options = pool(d, data).filter((e) => e.open.length)
        // From always the best, by way of everything in between, to always the last on the list.
        const e = options[Math.round(((options.length - 1) * i) / 59)]!
        d = pick(d, e.card.id, e.open[i % e.open.length]!, data)
      }
      const rating = rate(d.picks, data)
      expect([rating.ovr, ...Object.values(rating.lines), ...Object.values(rating.players)].every((n) => Number.isInteger(n) && n > 0 && n <= 99)).toBe(true)
      const run = play(d, data)
      expect(run.matches.length).toBeGreaterThanOrEqual(mode.kind === 'club' ? 34 : 3)
      expect(run.matches.every((m) => m.opponent.name && m.opponent.short)).toBe(true)
    }
  })

  it.each(['alltime', 'now'] as Pool[])('lets every country with a squad come up: %s', (p) => {
    const seen = new Set<string>()
    for (let i = 0; i < 3000; i++) seen.add(newDraft({ kind: 'nation', pool: p, style: 'open' }, `meet:${i}`, data).spin.teamId)
    const squads = data.cards.filter((c) => (c.era === 'now') === (p === 'now') && c.era !== 'legends')
    const nations = data.teams.filter((t) => t.kind === 'nation' && squads.some((c) => c.teamId === t.id)).map((t) => t.id)
    expect(nations.filter((id) => !seen.has(id))).toEqual([])
  })

  it.each(['alltime', 'now'] as Pool[])('brings Hong Kong as often as a country with a star, though it has none: %s', (p) => {
    const mode = { kind: 'nation', pool: p, style: 'open' } as const
    const { tickets } = poolIndex(data, mode)
    const stars = data.cards.filter((c) => c.ovr >= STAR && c.era !== 'legends' && (c.era === 'now') === (p === 'now')).map((c) => c.teamId)
    expect(stars).not.toContain('HKG')
    // Nobody else has more than one ticket without a star.
    expect(Object.fromEntries(tickets)).toEqual(Object.fromEntries([...tickets.keys()].map((id) => [id, id === 'HKG' || stars.includes(id) ? TICKETS.nation : 1])))
    let spins = 0
    for (let i = 0; i < 6000; i++) if (newDraft(mode, `home:${i}`, data).spin.teamId === 'HKG') spins++
    expect(spins / 6000).toBeGreaterThan(p === 'now' ? 0.043 : 0.022)
  })

  it("has today's squad of every country of the World Championship", () => {
    const squads = new Set(data.cards.filter((c) => c.era === 'now').map((c) => c.teamId))
    expect(data.wc.flatMap((g) => g.teams).filter((t) => !squads.has(t.id!)).map((t) => t.name)).toEqual([])
  })

  it('has the tournament, the league and the prices the engine expects', () => {
    expect(data.wc.map((g) => `${g.id}${g.teams.length}`)).toEqual(['A4', 'B4', 'C4', 'D4', 'E4', 'F4', 'G4', 'H4'])
    expect(data.league.length).toBe(17)
    // scripts/build-data.mjs has its own copy of the formula.
    expect(data.cards.filter((c) => c.price !== price(c.ovr))).toEqual([])
  })

  it('has only legends from before 2000, three to eight a team, each with a fact and a decade', () => {
    const eras: string[] = [...DECADES, 'now', 'legends']
    expect(data.cards.filter((c) => !eras.includes(c.era) || c.id !== `${c.teamId}:${c.era}:${c.personId}`)).toEqual([])
    const legends = data.cards.filter((c) => c.era === 'legends')
    expect(legends.filter((c) => !c.fact || c.ovr < 88 || !['1970s', '1980s', '1990s'].includes(c.decade ?? ''))).toEqual([])
    expect(data.cards.filter((c) => c.decade && c.era !== 'legends')).toEqual([])
    for (const id of new Set(legends.map((c) => c.teamId))) {
      const size = legends.filter((c) => c.teamId === id).length
      expect(size >= 3 && size <= 8, `${id} has ${size} legends`).toBe(true)
    }
  })

  it('has translations only for what is in the game', () => {
    const facts = new Set(data.cards.map((c) => c.fact))
    const ids = new Set([...data.teams, ...data.wc.flatMap((g) => g.teams)].map((t) => t.id))
    for (const texts of [de, fr, da] as { teams: Record<string, string>; facts: Record<string, string> }[]) {
      expect(Object.keys(texts.teams).filter((id) => !ids.has(id))).toEqual([])
      expect(Object.keys(texts.facts).filter((f) => !facts.has(f))).toEqual([])
      expect(Object.values(texts.facts).filter((f) => f.length > 75)).toEqual([])
    }
  })
})
