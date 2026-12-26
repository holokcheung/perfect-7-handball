import { stream } from './rng'
import { simulate, YOU, type Side } from './sim'
import { table, type Result } from './table'
import type { Finish, GameData, Match, Run, Stage } from './types'

/** Main-round groups I to IV and the two preliminary groups that feed each. */
const MAIN = [['A', 'B'], ['C', 'D'], ['E', 'F'], ['G', 'H']] as const
const MAIN_NAMES = ['I', 'II', 'III', 'IV']
/** Teams from each preliminary group that go through. */
const THROUGH = 3

/** The way to the title, one stage for each match. Whoever loses the semi-final plays for bronze instead. */
export const STEPS: readonly Stage[] = ['group', 'group', 'group', 'main', 'main', 'main', 'quarter', 'semi', 'final']

/**
 * The whole 2027 World Championship with you in it. `seed` decides which group you land in, `luck` the matches.
 * Three teams go through from each group: only that gives everyone three new matches in the main round and nine in all.
 */
export function worldCup(seed: string, luck: string, strength: number, data: GameData): Run {
  const you: Side = { ...YOU, strength }
  const matches: Match[] = []
  const tables: Run['tables'] = []

  const mine = Math.floor(stream(seed, 'group')() * data.wc.length)
  const groups = data.wc.map((g, i) => {
    if (i !== mine) return { id: g.id, teams: g.teams as Side[] }
    const weakest = g.teams.reduce((a, b) => (b.strength < a.strength ? b : a))
    return { id: g.id, teams: g.teams.map((t): Side => (t === weakest ? you : t)) }
  })

  const play = (stage: Stage, a: Side, b: Side): Result => {
    const s = simulate(a, b, stream(seed, luck, stage, a.id, b.id), { knockout: stage !== 'group' && stage !== 'main' })
    if (a === you || b === you) {
      const { id, name, short } = a === you ? b : a
      const [us, them] = a === you ? [s.a, s.b] : [s.b, s.a]
      matches.push({
        n: matches.length + 1,
        stage,
        opponent: { id, name, short },
        us,
        them,
        ...(s.decidedBy && { decidedBy: s.decidedBy, level: s.level }),
        result: us > them ? 'W' : us < them ? 'L' : 'D',
      })
    }
    return { a: a.id, b: b.id, ga: s.a, gb: s.b }
  }
  // You meet the weakest opponent first, so a group builds up to its biggest match.
  const rival = ([a, b]: [Side, Side]) => (a === you ? b : a).strength
  const playAll = (stage: Stage, pairs: [Side, Side][]) => {
    const yours = pairs.filter((p) => p.includes(you)).sort((x, y) => rival(x) - rival(y))
    return [...yours, ...pairs.filter((p) => !p.includes(you))].map(([a, b]) => play(stage, a, b))
  }

  const end = (finish: Finish): Run => {
    const count = (r: Match['result']) => matches.filter((m) => m.result === r).length
    const w = count('W')
    return { kind: 'nation', matches, w, d: count('D'), l: count('L'), perfect: finish === 'champion' && w === matches.length, finish, tables }
  }

  // Preliminary round
  const prelim = groups.map((g) => {
    const pairs = g.teams.flatMap((a, i) => g.teams.slice(i + 1).map((b): [Side, Side] => [a, b]))
    const results = playAll('group', pairs)
    const rows = table(g.teams, results, `${seed}:${luck}`)
    if (g.teams.includes(you)) tables.push({ stage: 'group', group: g.id, rows })
    const through = rows.slice(0, THROUGH).map((r) => g.teams.find((t) => t.id === r.id)!)
    return { id: g.id, through, results }
  })
  if (!prelim[mine]!.through.includes(you)) return end('group')

  // Main round. Results against the others who came through from the same group count here too.
  const main = MAIN.map((ids, i) => {
    const [x, y] = ids.map((id) => prelim.find((g) => g.id === id)!) as [(typeof prelim)[number], (typeof prelim)[number]]
    const teams = [...x.through, ...y.through]
    const carried = [...x.results, ...y.results].filter((r) => teams.some((t) => t.id === r.a) && teams.some((t) => t.id === r.b))
    const results = playAll('main', x.through.flatMap((a) => y.through.map((b): [Side, Side] => [a, b])))
    const rows = table(teams, [...carried, ...results], `${seed}:${luck}`)
    if (teams.includes(you)) tables.push({ stage: 'main', group: MAIN_NAMES[i], rows })
    return rows.slice(0, 2).map((r) => teams.find((t) => t.id === r.id)!) as [Side, Side]
  }) as [[Side, Side], [Side, Side], [Side, Side], [Side, Side]]
  if (!main.some((m) => m.includes(you))) return end('main-round')

  const knockout = (stage: Stage, a: Side, b: Side) => {
    const r = play(stage, a, b)
    return r.ga > r.gb ? { winner: a, loser: b } : { winner: b, loser: a }
  }
  const [I, II, III, IV] = main
  const quarters = [knockout('quarter', I[0], III[1]), knockout('quarter', III[0], I[1]), knockout('quarter', II[0], IV[1]), knockout('quarter', IV[0], II[1])] as const
  if (quarters.some((q) => q.loser === you)) return end('quarter-final')

  // First against third and second against fourth, as in the official bracket.
  const semis = [knockout('semi', quarters[0].winner, quarters[2].winner), knockout('semi', quarters[1].winner, quarters[3].winner)] as const
  if (semis.some((s) => s.loser === you)) return end(knockout('bronze', semis[0].loser, semis[1].loser).winner === you ? 'bronze' : 'fourth')
  return end(knockout('final', semis[0].winner, semis[1].winner).winner === you ? 'champion' : 'silver')
}
