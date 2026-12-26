/**
 * Made-up test data: invented teams and players, shaped like the real thing. Same rating scale, same prices, enough
 * for every mode. Every person id starts with "fx-", so nobody can mistake it for real data. Never import it in the app.
 */
import { gauss, stream, type Rng } from './rng'
import { price } from './tuning'
import { DECADES, type Card, type Era, type GameData, type Kind, type LeagueClub, type OldDecade, type Pos, type Team, type WcGroup } from './types'

const OLD: OldDecade[] = ['1970s', '1980s', '1990s']

// Name, short name, typical player rating at its peak, first decade (0 is the 1970s), colours. Teams from before 2000 have legends.
type Spec = [name: string, short: string, level: number, from: number, colors: [string, string]]

const NATIONS: Spec[] = [
  ['Danaria', 'DNR', 87, 0, ['#C8102E', '#FFFFFF']], ['Bretonia', 'BRT', 87, 2, ['#0B2A6F', '#E1000F']],
  ['Sundholm', 'SUN', 86, 0, ['#FFCD00', '#005293']], ['Rhenia', 'RHE', 85, 0, ['#FFFFFF', '#111111']],
  ['Adrava', 'ADR', 85, 2, ['#E4002B', '#1D4ED8']], ['Castelia', 'CAS', 85, 1, ['#B91C1C', '#FBBF24']],
  ['Nordavia', 'NOR', 83, 3, ['#BA0C2F', '#00205B']], ['Islavik', 'ISV', 83, 1, ['#1E3A8A', '#DC2626']],
  ['Pannovia', 'PAN', 82, 0, ['#166534', '#FFFFFF']], ['Vestria', 'VES', 82, 1, ['#7C2D12', '#FDE68A']],
  ['Lusenia', 'LUS', 81, 4, ['#7F1D1D', '#15803D']], ['Sava Republic', 'SAV', 82, 0, ['#1D4ED8', '#FFFFFF']],
  ['Corvania', 'COR', 80, 0, ['#111827', '#F59E0B']], ['Galdera', 'GAL', 80, 2, ['#0F766E', '#FFFFFF']],
  ['Nilotia', 'NIL', 80, 2, ['#DC2626', '#111111']], ['Moravica', 'MOR', 79, 2, ['#EA580C', '#111827']],
  ['Felland', 'FEL', 78, 4, ['#FFFFFF', '#1D4ED8']], ['Tirolia', 'TIR', 77, 3, ['#DC2626', '#FFFFFF']],
  ['Maghrana', 'MAG', 76, 3, ['#B91C1C', '#FFFFFF']], ['Pampera', 'PMP', 76, 4, ['#7DD3FC', '#FFFFFF']],
]
const CLUBS: Spec[] = [
  ['HC Nordhafen', 'NHF', 87, 0, ['#111111', '#FFFFFF']], ['BM Alcázar', 'ALC', 87, 1, ['#1E3A8A', '#9F1239']],
  ['SG Falkental', 'FAL', 86, 2, ['#1D4ED8', '#DC2626']], ['Montclair HB', 'MCL', 86, 2, ['#0F172A', '#DC2626']],
  ['KC Zlatna', 'ZLA', 86, 0, ['#1D4ED8', '#FBBF24']], ['SC Elbtal', 'ELB', 85, 0, ['#15803D', '#DC2626']],
  ['Füchse Lindau', 'LIN', 85, 4, ['#16A34A', '#FFFFFF']], ['Vrbica Handball', 'VRB', 84, 1, ['#FBBF24', '#1D4ED8']],
  ['Strandby IF', 'STR', 84, 2, ['#DC2626', '#FFFFFF']], ['Atlantique HBC', 'ATL', 84, 4, ['#7C3AED', '#FFFFFF']],
  ['Rovigo Sport', 'ROV', 83, 3, ['#15803D', '#FFFFFF']], ['Ekholms HK', 'EKH', 83, 1, ['#FBBF24', '#111111']],
  ['TV Grünau', 'GRÜ', 83, 0, ['#1E40AF', '#FFFFFF']], ['Dravský Klub', 'DRA', 82, 0, ['#B91C1C', '#111111']],
  ['Fjordvik Topp', 'FJO', 82, 5, ['#B91C1C', '#FFFFFF']], ['MT Kesselbach', 'KES', 82, 5, ['#DC2626', '#111111']],
  ['Szelény', 'SZE', 82, 2, ['#1D4ED8', '#FFFFFF']], ['Wieża Lublany', 'WIE', 81, 3, ['#1E3A8A', '#93C5FD']],
  ['Kadetten Aare', 'AAR', 80, 4, ['#F97316', '#111111']], ['Baltika Ost', 'BAL', 80, 1, ['#0369A1', '#FFFFFF']],
]
/** Teams that were gone by 2000, so they only have legends. */
const GONE: [Kind, Spec][] = [
  ['nation', ['Volgan Union', 'VOL', 0, 0, ['#B91C1C', '#FBBF24']]], ['nation', ['East Rhenia', 'ERH', 0, 0, ['#1D4ED8', '#FFFFFF']]],
  ['club', ['Stara Metalna', 'MET', 0, 1, ['#DC2626', '#1D4ED8']]],
]
/** Nations that are in the tournament but not in the draft. */
const GUESTS: [string, string, number][] = [
  ['Uruvia', 'URV', 67], ['Sahrania', 'SHR', 68], ['Capo Verano', 'CPV', 76], ['Chilora', 'CHL', 73], ['Anatole', 'ANA', 72], ['Kuwara', 'KWR', 70],
  ['Hellenia', 'HEL', 74], ['Algora', 'ALG', 74], ['Columbia Bay', 'CBY', 68], ['Angora Coast', 'ANG', 71], ['Bahrami', 'BHR', 75], ['Nipponara', 'NIP', 76],
]
/** Strength of the draft nations in the tournament, in the order of NATIONS. */
const WC_STRENGTH = [92, 89, 87, 88, 86, 86, 85, 86, 84, 82, 86, 80, 80, 80, 86, 80, 82, 81, 77, 77]
const LEAGUE_STRENGTH = [91, 91, 91, 89, 88, 88, 88, 87, 87, 87, 86, 86, 86, 85, 84, 84, 83]

const FIRST = ['Aksel', 'Bastian', 'Cédric', 'Dragan', 'Emil', 'Filip', 'Goran', 'Henrik', 'Ívar', 'Jonas', 'Kasper', 'Luka', 'Mathis', 'Nikola', 'Ólafur', 'Pål', 'Rasmus', 'Stjepan', 'Tomáš', 'Vuk', 'Yann', 'Žarko', 'Tiago', 'Łukasz']
const LAST_START = ['Strand', 'Holm', 'Vester', 'Kova', 'Đura', 'Lind', 'Marti', 'Þór', 'Fjeld', 'Rado', 'Sønder', 'Gross', 'Beau', 'Petri', 'Älv', 'Šime', 'Oster', 'Wierz', 'Birke', 'Castel']
const LAST_END = ['gaard', 'berg', 'čević', 'sson', 'vik', 'mont', 'bicki', 'ović', 'dahl', 'egger', 'nes', 'lund', 'rell', 'şan']

/** Ten to thirteen players always start with these, so every squad covers all seven positions. */
const SHAPES: Pos[][] = [
  ['GK'], ['LW'], ['LB'], ['CB', 'LB'], ['RB'], ['RW'], ['PV'], ['LB', 'CB'], ['GK'], ['CB'], ['RB', 'RW'], ['PV'], ['LW', 'CB'],
]

function makeFixture(): GameData {
  const cards: Card[] = []
  const teams: Team[] = []
  let people = 0

  const person = (rng: Rng) => {
    const any = <T>(list: T[]) => list[Math.floor(rng() * list.length)]!
    return { personId: `fx-${++people}`, name: `${any(FIRST)} ${any(LAST_START)}${any(LAST_END)}` }
  }
  const make = (rng: Rng, who: { personId: string; name: string }, teamId: string, era: Era, pos: Pos[], level: number): Card => {
    const cap = (n: number) => Math.round(Math.min(99, Math.max(40, n)))
    const ovr = Math.round(Math.min(99, Math.max(era === 'legends' ? 88 : 62, level + 5.5 * gauss(rng))))
    const main = pos[0]!
    const keeper = main === 'GK'
    // Some score, some defend, a few do both. What a player lacks in defence he has in attack.
    const style = 9 * gauss(rng)
    const wing = main === 'LW' || main === 'RW'
    const back = main === 'LB' || main === 'RB'
    const def = cap(ovr + (main === 'PV' ? -1 : wing ? -12 : -11) + style)
    const att = cap(ovr + (main === 'CB' ? -2 : 2) - style * (main === 'PV' ? 0.6 : 0.3) + gauss(rng))
    const ply = cap(main === 'CB' ? ovr + 2 + 2 * gauss(rng) : ovr + (back ? -5 : wing ? -20 : -22) + 5 * gauss(rng))
    const spd = cap(ovr + (wing ? 3 : main === 'PV' ? -16 : -7) + 5 * gauss(rng))
    const lefty = main === 'RB' || main === 'RW' ? rng() < 0.85 : rng() < 0.04
    return {
      id: `${teamId}:${era}:${who.personId}`,
      ...who,
      teamId,
      era,
      pos,
      hand: keeper || rng() < 0.15 ? null : lefty ? 'L' : 'R',
      ovr,
      ...(keeper ? { att: 0, ply: 0, def: 0, spd: 0, sav: cap(ovr + gauss(rng)), out: cap(ovr - 8 + 5 * gauss(rng)) } : { att, ply, def, spd, sav: 0, out: 0 }),
      price: price(ovr),
      ...(ovr >= 95 || era === 'legends' ? { fact: 'Made-up star of the test data' } : {}),
    }
  }

  const add = (kind: Kind, [name, short, level, from, colors]: Spec, gone = false) => {
    const id = kind === 'nation' ? short : `fx-${short.toLowerCase()}`
    teams.push({ id, kind, name, short, colors, ...(kind === 'club' ? { country: 'Testland' } : {}) })
    let last: Card[] = []
    for (const era of [...(from < OLD.length ? ['legends'] : []), ...(gone ? [] : [...DECADES.slice(Math.max(0, from - OLD.length)), 'now'])] as Era[]) {
      const rng = stream('fixture', id, era)
      const legends = era === 'legends'
      const size = era === 'now' ? 13 : legends ? 3 + Math.floor(rng() * 6) : 10 + Math.floor(rng() * 4)
      const start = legends ? Math.floor(rng() * SHAPES.length) : 0
      // By shape, with holes for legends.
      const now: Card[] = []
      for (let n = 0; n < size; n++) {
        const i = (start + n) % SHAPES.length
        const pos = SHAPES[i]!
        // Some people stay for the next decade, and some club players are also in a national team.
        const stayed = rng() < 0.25 ? last[i] : undefined
        const nations = kind === 'club' && rng() < 0.4 ? cards.filter((c) => c.era === era && c.pos[0] === pos[0] && teams.find((t) => t.id === c.teamId)?.kind === 'nation') : []
        const star = nations[Math.floor(rng() * nations.length)]
        const who = stayed ?? (star && !now.some((c) => c.personId === star.personId) ? star : person(rng))
        const { personId, name: known } = who
        const card = make(rng, { personId, name: known }, id, era, pos, legends ? 92 : level - (era === 'now' ? 1 : 0))
        const decade = legends ? { decade: OLD[from + Math.floor(rng() * (OLD.length - from))]! } : {}
        now[i] = { ...card, hand: 'hand' in who ? (who as Card).hand : card.hand, ...decade }
      }
      cards.push(...now.filter((c) => c))
      last = now
    }
  }
  for (const spec of NATIONS) add('nation', spec)
  for (const spec of CLUBS) add('club', spec)
  for (const [kind, spec] of GONE) add(kind, spec, true)

  const entrants = [
    ...NATIONS.map(([name, short], i) => ({ id: short, name, short, strength: WC_STRENGTH[i]! })),
    ...GUESTS.map(([name, short, strength]) => ({ id: short, name, short, strength })),
  ].sort((a, b) => b.strength - a.strength)
  // One team from each pot, as in the real draw.
  const wc = (['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'] as const).map((id, i): WcGroup => ({ id, teams: [0, 1, 2, 3].map((pot) => entrants[pot * 8 + (pot % 2 ? 7 - i : i)]!) }))
  const league = LEAGUE_STRENGTH.map((strength, i): LeagueClub => {
    const [name, short] = CLUBS[i]!
    return { id: `fx-${short.toLowerCase()}`, name, short, strength }
  })
  return { teams, cards, wc, league }
}

export const fixture: GameData = makeFixture()
