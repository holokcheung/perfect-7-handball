import { hash } from './rng'
import { YOU, type Side } from './sim'
import type { TableRow } from './types'

export interface Result {
  a: string
  b: string
  ga: number
  gb: number
}

/**
 * Points first and lots last. In between a tournament looks at the matches among the level teams (points, goal difference,
 * goals) and then at all matches. A league, like the Bundesliga, does it the other way round.
 */
export function table(sides: Side[], results: Result[], lots: string, rules: 'tournament' | 'league' = 'tournament'): TableRow[] {
  const rows = new Map<string, TableRow>()
  for (const { id, name } of sides) rows.set(id, { id, name, you: id === YOU.id, played: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0 })
  const add = (id: string, gf: number, ga: number) => {
    const r = rows.get(id)!
    r.played++
    r.gf += gf
    r.ga += ga
    if (gf > ga) r.w++
    else if (gf === ga) r.d++
    else r.l++
    r.pts = 2 * r.w + r.d
  }
  for (const r of results) {
    add(r.a, r.ga, r.gb)
    add(r.b, r.gb, r.ga)
  }

  // Among everyone level on points.
  const mutual = new Map([...rows.keys()].map((id) => [id, { pts: 0, diff: 0, goals: 0 }]))
  for (const r of results) {
    if (rows.get(r.a)!.pts !== rows.get(r.b)!.pts) continue
    const a = mutual.get(r.a)!
    const b = mutual.get(r.b)!
    a.diff += r.ga - r.gb
    b.diff += r.gb - r.ga
    a.goals += r.ga
    b.goals += r.gb
    a.pts += r.ga > r.gb ? 2 : r.ga === r.gb ? 1 : 0
    b.pts += r.gb > r.ga ? 2 : r.ga === r.gb ? 1 : 0
  }
  return [...rows.values()].sort((x, y) => {
    const mx = mutual.get(x.id)!
    const my = mutual.get(y.id)!
    const among = my.pts - mx.pts || my.diff - mx.diff || my.goals - mx.goals
    const overall = y.gf - y.ga - (x.gf - x.ga) || y.gf - x.gf
    return y.pts - x.pts || (rules === 'league' ? overall || among : among || overall) || hash(lots, x.id) - hash(lots, y.id)
  })
}
