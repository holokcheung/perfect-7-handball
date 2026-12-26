import { hash, stream } from './rng'
import { simulate, YOU, type Side } from './sim'
import { table, type Result } from './table'
import type { GameData, Match, Run } from './types'

/** Everyone plays everyone home and away. `seed` decides your fixture list, `luck` the matches. */
export function season(seed: string, luck: string, strength: number, data: GameData): Run {
  const you: Side = { ...YOU, strength }
  const results: Result[] = []
  // Your matches each have their own stream. The rest of the league shares one.
  const others = stream(seed, luck, 'others')
  const play = (home: Side, away: Side, rng = others) => {
    const s = simulate(home, away, rng, { home: true })
    results.push({ a: home.id, b: away.id, ga: s.a, gb: s.b })
    return s
  }

  const matches: Match[] = []
  const fixtures = data.league.map((club) => ({ club, at: hash(seed, 'fixtures', club.id) })).sort((a, b) => a.at - b.at)
  for (const secondHalf of [false, true]) {
    fixtures.forEach(({ club }, i) => {
      const home = (i % 2 === 0) !== secondHalf
      const rng = stream(seed, luck, club.id, home ? 'home' : 'away')
      const s = home ? play(you, club, rng) : play(club, you, rng)
      const [us, them] = home ? [s.a, s.b] : [s.b, s.a]
      matches.push({
        n: matches.length + 1,
        stage: 'league',
        opponent: { id: club.id, name: club.name, short: club.short },
        home,
        us,
        them,
        result: us > them ? 'W' : us < them ? 'L' : 'D',
      })
    })
  }
  for (const a of data.league) for (const b of data.league) if (a !== b) play(a, b)

  const rows = table([you, ...data.league], results, `${seed}:${luck}`, 'league')
  const place = rows.findIndex((r) => r.you) + 1
  const { w, d, l } = rows[place - 1]!
  return { kind: 'club', matches, w, d, l, perfect: w === matches.length, finish: 'league', place, tables: [{ stage: 'league', rows }] }
}
