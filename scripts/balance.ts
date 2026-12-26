// Plays many games per mode with three kinds of drafter and prints how they do against the targets in docs/DESIGN.md.
// `npm run balance` plays 5000 games each, `npm run balance -- 500` is a quick look, and `-- 500 nation` or `club` does half.
// `npm run balance -- 500 --mark-legends` ignores the legends in the data and takes the best from before 2000 in the rosters.
import { existsSync, readFileSync } from 'node:fs'
import { fixture } from '../src/engine/fixture'
import { canReroll, newDraft, pick, play, pool, POSITIONS, reroll, type Card, type Draft, type Finish, type GameData, type Kind, type OldDecade, type Pool, type Pos, type Style, type Team } from '../src/engine'
import { cardById, poolIndex, squad } from '../src/engine/lookup'
import { measure, playerRating, sevenOf, type Seven } from '../src/engine/rating'
import { stream, type Rng } from '../src/engine/rng'
import { price } from '../src/engine/tuning'

type Drafter = (draft: Draft, data: GameData, rng: Rng) => Draft
type Choice = { card: Card; pos: Pos }

const choices = (draft: Draft, data: GameData): Choice[] => pool(draft, data).flatMap((e) => e.open.map((pos) => ({ card: e.card, pos })))
const best = <T>(list: T[], score: (x: T) => number): T => list.reduce((a, b) => (score(b) > score(a) ? b : a))

/** Any legal pick in any legal position. */
const random: Drafter = (draft, data, rng) => {
  const all = choices(draft, data)
  const { card, pos } = all[Math.floor(rng() * all.length)]!
  return pick(draft, card.id, pos, data)
}

/** The highest rating that fits, where he's worth most. Never rerolls. */
const greedy: Drafter = (draft, data) => {
  const { card, pos } = best(choices(draft, data), (c) => c.card.ovr * 100 + playerRating(c.card, c.pos))
  return pick(draft, card.id, pos, data)
}

/** What a careful player can expect to find for a position on an average spin, by the most he wants to pay. */
const RICHEST = 40
const hopes = new Map<string, Card>()
function hope(draft: Draft, pos: Pos, coins: number, data: GameData): Card {
  const limit = draft.mode.style === 'budget' ? Math.max(1, Math.min(RICHEST, Math.floor(coins))) : RICHEST
  const key = `${draft.mode.kind}:${draft.mode.pool}:${pos}:${limit}`
  let card = hopes.get(key)
  if (!card) {
    // A team counts as often as it has tickets in the draw.
    const found: Card[] = []
    const { eras: teams, tickets } = poolIndex(data, draft.mode)
    for (const [teamId, eras] of teams)
      for (const era of eras) {
        const fits = squad(data, teamId, era).filter((c) => c.pos.includes(pos) && c.price <= limit)
        if (fits.length) found.push(...Array<Card>(tickets.get(teamId)!).fill(best(fits, (c) => c.ovr)))
      }
    if (!found.length) found.push(poolIndex(data, draft.mode).cheapest[pos][0]!)
    const mean = (k: 'ovr' | 'att' | 'ply' | 'def' | 'spd' | 'sav' | 'out') => found.reduce((sum, c) => sum + c[k], 0) / found.length
    card = {
      id: key, personId: key, name: key, teamId: key, era: 'now', pos: [pos], hand: null, price: limit,
      ovr: mean('ovr'), att: mean('att'), ply: mean('ply'), def: mean('def'), spd: mean('spd'), sav: mean('sav'), out: mean('out'),
    }
    hopes.set(key, card)
  }
  return card
}

/** Weighs the whole seven: every option is judged with the empty places filled by what he can still hope for. */
const smart: Drafter = (draft, data, rng) => {
  const outlook = (extra?: Choice) => {
    const taken = extra ? { ...draft.picks, [extra.pos]: extra.card.id } : draft.picks
    const open = POSITIONS.filter((p) => !taken[p]).length
    const share = (draft.coins - (extra?.card.price ?? 0)) / Math.max(1, open)
    const seven = {} as Seven
    for (const p of POSITIONS) {
      const id = draft.picks[p]
      seven[p] = p === extra?.pos ? extra.card : id ? cardById(data, id) : hope(draft, p, share, data)
    }
    return measure(seven, data).ovr
  }
  const scored = choices(draft, data).map((c) => ({ ...c, value: outlook(c) }))
  const top = best(scored, (c) => c.value)
  if (top.value < outlook()) for (const wheel of ['team', 'era'] as const) if (canReroll(draft, wheel, data)) return smart(reroll(draft, wheel, data), data, rng)
  return pick(draft, top.card.id, top.pos, data)
}

function load(): { data: GameData; from: string } {
  const file = new URL('../src/data/game.json', import.meta.url)
  if (existsSync(file)) {
    const data = JSON.parse(readFileSync(file, 'utf8')) as GameData
    if (data.cards.length && !data.cards.every((c) => c.personId.startsWith('fx-'))) return { data, from: 'src/data/game.json' }
  }
  return { data: fixture, from: 'the made-up fixture, because src/data/game.json has no real data yet' }
}

/** Legends for a first measurement: everyone rated 90 or more who has a fact, in teams with at least three. Only in memory. */
function markLegends(data: GameData): GameData {
  const read = (path: string) => JSON.parse(readFileSync(new URL(`../data/${path}`, import.meta.url), 'utf8'))
  type Player = Omit<Card, 'personId'> & { qid: string }
  const teams = read('teams.json') as Team[]
  const legends = teams.flatMap((t): Card[] => {
    const { eras } = read(`rosters/${t.id}.json`) as { eras: Record<string, Player[] | undefined> }
    const found = (['1970s', '1980s', '1990s'] as OldDecade[])
      .flatMap((decade) => (eras[decade] ?? []).map((p) => ({ ...p, decade })))
      .filter((p) => p.ovr >= 90 && p.fact)
      .sort((a, b) => b.ovr - a.ovr)
    const greats = found.filter((p, i) => found.findIndex((q) => q.qid === p.qid) === i).slice(0, 8)
    if (greats.length < 3) return []
    return greats.map(({ qid, ...p }) => ({
      ...{ att: 0, ply: 0, def: 0, spd: 0, sav: 0, out: 0 }, ...p,
      id: `${t.id}:legends:${qid}`, personId: qid, teamId: t.id, era: 'legends', price: price(p.ovr),
    }))
  })
  const missing = teams.filter((t) => legends.some((c) => c.teamId === t.id) && !data.teams.some((x) => x.id === t.id))
  return { ...data, teams: [...data.teams, ...missing], cards: [...data.cards.filter((c) => c.era !== 'legends'), ...legends] }
}

const args = process.argv.slice(2)
const kinds = (['nation', 'club'] as Kind[]).filter((k) => args.includes(k) || !(args.includes('nation') || args.includes('club')))
const games = Number(args.find((a) => /^\d+$/.test(a)) ?? 5000)
const loaded = load()
const data = args.includes('--mark-legends') ? markLegends(loaded.data) : loaded.data
const legends = data.cards.filter((c) => c.era === 'legends')
const started = performance.now()
console.log(`${games} games per mode and drafter, data from ${loaded.from}. Memory style plays like open.`)
console.log(`${legends.length} legends in ${new Set(legends.map((c) => c.teamId)).size} teams${args.includes('--mark-legends') ? ', marked for this run only' : ''}. saw: drafts with a legend spin. took: sevens with a legend. each: legends in a seven.\n`)

const percent = (n: number) => `${((100 * n) / games).toFixed(1)}%`
const FINISHES: Finish[] = ['group', 'main-round', 'quarter-final', 'fourth', 'bronze', 'silver', 'champion']
const pad = (cells: string[], widths: number[]) => cells.map((c, i) => (i < 2 ? c.padEnd(widths[i]!) : c.padStart(widths[i]!))).join('  ')

for (const kind of kinds) {
  const last = kind === 'nation' ? ['group', 'main', 'quarter', '4th', '3rd', '2nd', '1st'] : ['p10', 'p50', 'p90', 'place', 'title']
  const head = ['mode', 'drafter', kind === 'nation' ? '9-0' : '34-0', 'wins', 'ovr', 'saw', 'took', 'each', ...last]
  const widths = head.map((h, i) => (i === 0 ? 14 : i === 1 ? 7 : Math.max(6, h.length)))
  console.log(pad(head, widths))
  for (const pool of ['alltime', 'now'] as Pool[])
    for (const style of ['open', 'budget'] as Style[])
      for (const [name, drafter] of Object.entries({ random, greedy, smart })) {
        const wins: number[] = []
        const finishes = new Map<Finish, number>()
        let perfect = 0
        let ovr = 0
        let saw = 0
        let took = 0
        let taken = 0
        let places = 0
        let titles = 0
        for (let i = 0; i < games; i++) {
          const rng = stream('balance', name, i)
          let draft = newDraft({ kind, pool, style }, `balance:${i}`, data)
          while (!draft.done) draft = drafter(draft, data, rng)
          const run = play(draft, data)
          wins.push(run.w)
          perfect += Number(run.perfect)
          const greats = draft.order.filter((id) => cardById(data, id).era === 'legends').length
          saw += Number(draft.history.some((s) => s.era === 'legends'))
          took += Number(greats > 0)
          taken += greats
          ovr += measure(sevenOf(draft.picks, data), data).ovr
          finishes.set(run.finish, (finishes.get(run.finish) ?? 0) + 1)
          places += run.place ?? 0
          titles += Number(run.place === 1)
        }
        wins.sort((a, b) => a - b)
        const at = (q: number) => String(wins[Math.floor(q * (games - 1))])
        const rest = kind === 'nation' ? FINISHES.map((f) => percent(finishes.get(f) ?? 0)) : [at(0.1), at(0.5), at(0.9), (places / games).toFixed(1), percent(titles)]
        const mean = wins.reduce((a, b) => a + b, 0) / games
        console.log(pad([`${pool} ${style}`, name, percent(perfect), mean.toFixed(1), (ovr / games).toFixed(1), percent(saw), percent(took), (taken / games).toFixed(2), ...rest], widths))
      }
  console.log()
}
console.log(`${((performance.now() - started) / 1000).toFixed(0)} seconds`)
