// Checks every roster against docs/DATA.md and writes src/data/game.json, src/data/<language>.json and data/i18n/facts.en.json.
// `npm run data` builds everything. `npm run data -- psg FRA` only checks those teams and writes nothing.
// With --strict, as in `npm run check`, a missing translation is an error.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'

// The tests build made-up projects somewhere else.
const root = process.env.DATA_ROOT ?? fileURLToPath(new URL('..', import.meta.url))
const json = (p) => JSON.parse(readFileSync(join(root, p), 'utf8'))
const only = process.argv.slice(2).filter((a) => !a.startsWith('-'))
const strict = process.argv.includes('--strict')

const POS = ['GK', 'LW', 'LB', 'CB', 'RB', 'RW', 'PV']
const ERAS = { '1970s': [1970, 1979], '1980s': [1980, 1989], '1990s': [1990, 1999], '2000s': [2000, 2009], '2010s': [2010, 2019], '2020s': [2020, 2026], now: [2026, 2027] }
/** The app has no whole squads from before 2000, only legends. */
const OLD = ['1970s', '1980s', '1990s']
const LANGUAGES = ['de', 'fr', 'da', 'ja', 'ko', 'zh', 'cn']
// Weight of attack, playmaking, defence and pace in the overall, by main position.
const FIT = {
  LW: [0.5, 0.1, 0.12, 0.28], RW: [0.5, 0.1, 0.12, 0.28], LB: [0.5, 0.25, 0.18, 0.07], RB: [0.5, 0.25, 0.18, 0.07],
  CB: [0.36, 0.45, 0.12, 0.07], PV: [0.48, 0.14, 0.32, 0.06],
}
/** How many letters of our alphabet take the same room. A Chinese, Japanese or Korean one is as wide as two. */
const room = (text) => text.length + (text.match(/[\u2E80-\u9FFF\uAC00-\uD7A3\uF900-\uFAFF\uFF01-\uFF60]/g)?.length ?? 0)
const errors = []
const warnings = []
const teams = json('data/teams.json')
const cards = []
const people = new Map()
/** The lists of who is known to have played for a team are not in the public copy. */
const canCheck = existsSync(join(root, 'data/candidates'))
if (!canCheck) warnings.push('no data/candidates here, so nobody checks whether a player without a src played for his team')

for (const t of teams) {
  if (only.length && !only.includes(t.id)) continue
  const file = `data/rosters/${t.id}.json`
  if (!existsSync(join(root, file))) { errors.push(`${t.id}: no roster file`); continue }
  let r
  try { r = json(file) } catch (e) { errors.push(`${t.id}: invalid JSON, ${e.message}`); continue }
  const cand = new Map((existsSync(join(root, `data/candidates/${t.id}.json`)) ? json(`data/candidates/${t.id}.json`) : []).map((c) => [c.qid, c]))
  if (r.team !== t.id) errors.push(`${t.id}: "team" says ${r.team}`)
  if (t.now && !r.eras.now) errors.push(`${t.id}: needs a "now" squad`)
  if (t.alltime && !Object.keys(r.eras).some((e) => e !== 'now')) errors.push(`${t.id}: needs at least one decade`)
  const greats = []
  for (const [era, list] of Object.entries(r.eras)) {
    const at = `${t.id} ${era}`
    if (!ERAS[era]) { errors.push(`${at}: unknown era`); continue }
    if (era === 'now' ? !t.now : !t.alltime) { errors.push(`${at}: this team isn't used in that mode`); continue }
    const covered = new Set(list.flatMap((p) => p.pos ?? []))
    // An old list may hold nothing but legends. It is never shown as a squad, so it doesn't have to be one.
    if (!OLD.includes(era) || !list.every((p) => p.legend === true)) {
      const min = era === 'now' ? 11 : 7
      if (list.length < min || list.length > 16) errors.push(`${at}: ${list.length} players, needs ${min} to 16`)
      if (!covered.has('GK')) errors.push(`${at}: no goalkeeper`)
      if (covered.size < (era === 'now' ? 7 : 5)) errors.push(`${at}: only covers ${[...covered].join(' ')}`)
      if (!covered.has('LW') && !covered.has('RW')) errors.push(`${at}: no wing`)
    }
    const seen = new Set()
    for (const p of list) {
      const who = `${at} ${p.name}`
      if (!/^(Q\d+|x-[a-z0-9-]+)$/.test(p.qid ?? '')) errors.push(`${who}: bad qid ${p.qid}`)
      if (seen.has(p.qid)) errors.push(`${who}: listed twice`)
      seen.add(p.qid)
      if (!p.name || !Array.isArray(p.pos) || !p.pos.length || p.pos.length > 3 || p.pos.some((x) => !POS.includes(x)) || new Set(p.pos).size !== p.pos.length) { errors.push(`${who}: bad name or positions`); continue }
      if (![null, 'L', 'R'].includes(p.hand ?? null)) errors.push(`${who}: bad hand`)
      if (p.fact && p.fact.length > 60) errors.push(`${who}: fact is ${p.fact.length} characters, max 60`)
      const gk = p.pos[0] === 'GK'
      if (p.pos.includes('GK') && p.pos.length > 1) errors.push(`${who}: goalkeepers only play in goal`)
      const nums = gk ? ['ovr', 'sav', 'out'] : ['ovr', 'att', 'ply', 'def', 'spd']
      const bad = nums.filter((k) => !Number.isInteger(p[k]) || p[k] < 30 || p[k] > 99)
      if (bad.length) { errors.push(`${who}: bad ${bad.join(', ')}`); continue }
      const fit = gk ? p.sav : Math.round(FIT[p.pos[0]].reduce((s, w, i) => s + w * p[['att', 'ply', 'def', 'spd'][i]], 0))
      if (Math.abs(fit - p.ovr) > (gk ? 4 : 7)) errors.push(`${who}: overall ${p.ovr} but his ratings average ${fit} for ${p.pos[0]}`)
      if (![undefined, true, false].includes(p.legend)) errors.push(`${who}: "legend" is ${JSON.stringify(p.legend)}, it can only be true`)
      if (p.legend === true) {
        if (!OLD.includes(era)) errors.push(`${who}: legends are from before 2000`)
        if (p.ovr < 88) errors.push(`${who}: a legend needs an overall of 88, his is ${p.ovr}`)
        if (!p.fact?.trim()) errors.push(`${who}: a legend needs a fact that says why he was great`)
        if (greats.includes(p.qid)) errors.push(`${who}: two legend cards for ${t.id}, keep his best decade`)
        greats.push(p.qid)
      }
      if (p.ovr < 62) warnings.push(`${who}: overall ${p.ovr} is very low`)
      const c = cand.get(p.qid)
      const [from, to] = ERAS[era]
      if (!p.src) {
        if (!c) {
          if (canCheck) errors.push(`${who}: not a known ${t.name} player, needs src`)
        } else if (era !== 'now' && !c.years.some(([a, b]) => a <= to && b >= from)) errors.push(`${who}: known years ${JSON.stringify(c.years)} miss the ${era}, needs src`)
      } else if (!/^https?:\/\//.test(p.src)) errors.push(`${who}: src is not a URL`)
      if (c?.estimated && era !== 'now' && !p.src && c.years.every(([a]) => Math.floor(a / 10) * 10 !== from)) warnings.push(`${who}: end year is an estimate, debut ${c.years[0][0]}`)
      if (c?.pos.length && !p.pos.some((x) => c.pos.includes(x))) warnings.push(`${who}: positions ${p.pos} but Wikipedia says ${c.pos}`)
      if (c?.hand && p.hand && c.hand !== p.hand) warnings.push(`${who}: hand ${p.hand} but Wikipedia says ${c.hand}`)
      if (c?.born && from - c.born > 45) warnings.push(`${who}: born ${c.born}`)
      const known = people.get(p.qid) ?? { names: new Map(), cards: [] }
      known.names.set(p.name, (known.names.get(p.name) ?? 0) + 1)
      known.cards.push({ at, era, ovr: p.ovr, hand: p.hand ?? null, gk })
      people.set(p.qid, known)
      // The rest of the players from before 2000 is research and stays in the roster.
      if (!OLD.includes(era)) cards.push({ team: t.id, era, p })
      else if (p.legend === true) cards.push({ team: t.id, era: 'legends', decade: era, p })
    }
  }
  if (greats.length && (greats.length < 3 || greats.length > 8)) errors.push(`${t.id}: ${greats.length} legends, needs 3 to 8 or none`)
}

for (const [id, k] of people) {
  if (k.names.size > 1) errors.push(`${id}: spelled ${[...k.names.keys()].join(' / ')}`)
  if (new Set(k.cards.map((c) => c.gk)).size > 1) errors.push(`${id}: goalkeeper on one card, outfield on another`)
  if (new Set(k.cards.map((c) => c.hand).filter(Boolean)).size > 1) errors.push(`${id} ${[...k.names.keys()][0]}: different throwing hands`)
  for (const era of new Set(k.cards.map((c) => c.era))) {
    const o = k.cards.filter((c) => c.era === era).map((c) => c.ovr)
    if (Math.max(...o) - Math.min(...o) > 7) warnings.push(`${[...k.names.keys()][0]} ${era}: ${k.cards.filter((c) => c.era === era).map((c) => `${c.at} ${c.ovr}`).join(', ')}`)
  }
}
// Two ids with the same name are usually one person entered twice.
const byName = new Map()
for (const [id, k] of people) for (const n of k.names.keys()) {
  const key = n.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  if (byName.has(key) && byName.get(key) !== id) warnings.push(`${n}: two ids, ${byName.get(key)} and ${id}`)
  byName.set(key, id)
}

/** A throwing hand known from one roster goes for all his cards. */
const handOf = (p) => p.hand ?? people.get(p.qid)?.cards.find((c) => c.hand)?.hand ?? null

/** Players who were in a published version and have left that squad since. Nobody draws them, but a saved draft or result may have them. */
const retired = !only.length && existsSync(join(root, 'data/retired.json')) ? json('data/retired.json').map(({ team, era, ...p }) => ({ team, era, p })) : []
for (const { team, era, p } of retired) {
  if (!teams.some((t) => t.id === team)) errors.push(`retired: ${p.name} played for ${team} ${era}, which is not in the game`)
  if (cards.some((c) => c.team === team && c.era === era && c.p.qid === p.qid)) errors.push(`retired: ${p.name} is in the squad ${team} ${era} again, take him out of data/retired.json`)
  for (const k of ['qid', 'name', 'pos', 'ovr', ...(p.pos?.[0] === 'GK' ? ['sav', 'out'] : ['att', 'ply', 'def', 'spd'])]) if (!p[k]) errors.push(`retired: ${p.name} has no ${k}`)
}

const legends = cards.filter((c) => c.era === 'legends')
const used = new Set(cards.map((c) => c.team))
if (!only.length) {
  if (!legends.length) warnings.push('no roster has a card marked "legend": true yet, so the game has no legend spins')
  else for (const t of teams) if (t.alltime && !cards.some((c) => c.team === t.id && c.era !== 'now')) warnings.push(`${t.id}: has no legends and no decade since 2000, so it isn't in the all-time game`)
}

// Translations. Only what is shipped counts: teams with cards, teams in the World Championship, and their players' facts.
const wc = json('data/wc.json')
const facts = [...new Set([...cards, ...retired].filter((c) => c.p.fact).map((c) => c.p.fact))].sort()
const nations = new Map([...wc.flatMap((g) => g.teams), ...teams.filter((t) => t.kind === 'nation' && used.has(t.id))].map((t) => [t.id, t.name]))
const inCup = new Set(wc.flatMap((g) => g.teams.map((t) => t.id)))
const languages = new Map()
if (!only.length) for (const lang of LANGUAGES) {
  const problem = (text) => (strict ? errors : warnings).push(`${lang}: ${text}`)
  const read = (name) => {
    const file = `data/i18n/${lang}/${name}.json`
    if (!existsSync(join(root, file))) return {}
    try { return json(file) } catch (e) { problem(`${name}.json is not valid JSON, so it counts as empty. ${e.message}`); return {} }
  }
  const names = read('teams')
  // Players this language spells its own way, by person: Lawrow for Lavrov. Everyone else keeps the name on his card.
  const spelled = read('names')
  const strangers = Object.keys(spelled).filter((id) => !people.has(id))
  if (strangers.length) problem(`${strangers.length} spellings for unknown players: ${strangers.slice(0, 5).join(', ')}`)
  const lines = read('facts')
  const told = (texts, key) => typeof texts[key] === 'string' && texts[key].trim() !== ''
  const some = (list) => list.slice(0, 5).join(', ') + (list.length > 5 ? ' ...' : '')

  const nameless = [...nations.keys()].filter((id) => !told(names, id))
  const [cup, others] = [nameless.filter((id) => inCup.has(id)), nameless.filter((id) => !inCup.has(id))]
  if (cup.length) problem(`${cup.length} teams in the World Championship without a name: ${some(cup)}`)
  if (others.length) problem(`${others.length} other nations without a name: ${some(others)}`)
  const missing = facts.filter((f) => !told(lines, f))
  if (missing.length) problem(`${missing.length} facts not translated`)
  for (const f of facts) if (told(lines, f) && room(lines[f]) > 75) problem(`"${lines[f]}" is ${room(lines[f])} characters, max 75`)
  // A team we know but don't ship, like the Soviet Union before its legends are marked, may keep its name here.
  const oldNames = Object.keys(names).filter((id) => !nations.has(id) && !teams.some((t) => t.id === id))
  if (oldNames.length) warnings.push(`${lang}: ${oldNames.length} names of unknown teams: ${some(oldNames)}`)
  const known = new Set(facts)
  const oldFacts = Object.keys(lines).filter((f) => !known.has(f)).length
  if (oldFacts) warnings.push(`${lang}: ${oldFacts} translated facts that aren't in the game any more`)

  const pick = (texts, keys) => Object.fromEntries(keys.filter((k) => told(texts, k)).map((k) => [k, texts[k]]))
  languages.set(lang, { teams: pick(names, [...new Set([...nations.keys(), ...used])]), facts: pick(lines, facts), names: pick(spelled, [...new Set(cards.map((c) => c.p.qid))]) })
}

/** Budget price. Cheap up to 80, then steep. A 98 costs 36, a 90 costs 16, an 85 costs 9, an 80 costs 5. */
export const price = (ovr) => Math.max(1, Math.round(1.5 + 34.5 * Math.pow(Math.max(0, ovr - 62) / 36, 3.5)))

warnings.forEach((w) => console.log('warning  ' + w))
errors.forEach((e) => console.log('ERROR    ' + e))
const count = (list, key) => new Set(list.map(key)).size
console.log(`${cards.length} cards, ${count(cards, (c) => c.p.qid)} players, ${count(cards, (c) => `${c.team} ${c.era}`)} squads and sets of legends, ${legends.length} legends in ${count(legends, (c) => c.team)} teams, ${warnings.length} warnings, ${errors.length} errors`)
if (errors.length) process.exit(1)

if (!only.length) {
  const league = json('data/league.json')
  const clubs = new Map(teams.map((t) => [t.id, t]))
  if (wc.length !== 8 || wc.some((g) => g.teams.length !== 4)) throw new Error('wc.json needs 8 groups of 4')
  if (league.length !== 17 || league.some((c) => !clubs.has(c.id))) throw new Error('league.json needs 17 known clubs')
  const card = ({ team, era, decade, p }) => ({
    id: `${team}:${era}:${p.qid}`, personId: p.qid, name: p.name, teamId: team, era, pos: p.pos, hand: handOf(p), ovr: p.ovr,
    att: p.att ?? 0, ply: p.ply ?? 0, def: p.def ?? 0, spd: p.spd ?? 0, sav: p.sav ?? 0, out: p.out ?? 0, price: price(p.ovr), ...(p.fact ? { fact: p.fact } : {}), ...(decade ? { decade } : {}),
  })
  writeFileSync(join(root, 'src/data/game.json'), JSON.stringify({
    teams: teams.filter((t) => used.has(t.id)).map(({ id, kind, name, short, colors, country }) => ({ id, kind, name, short, colors, country })),
    cards: cards.map(card),
    ...(retired.length ? { retired: retired.map(card) } : {}),
    wc,
    league: league.map((c) => ({ ...c, name: clubs.get(c.id).name, short: clubs.get(c.id).short })),
  }) + '\n')
  for (const [lang, texts] of languages) writeFileSync(join(root, `src/data/${lang}.json`), JSON.stringify(texts) + '\n')
  mkdirSync(join(root, 'data/i18n'), { recursive: true })
  writeFileSync(join(root, 'data/i18n/facts.en.json'), JSON.stringify(facts, null, 1) + '\n')
  console.log(`wrote src/data/game.json, ${LANGUAGES.map((l) => `${l}.json`).join(', ')} and ${facts.length} facts for the translators in data/i18n/facts.en.json`)
}
if (readdirSync(join(root, 'data/rosters')).some((f) => !teams.some((t) => `${t.id}.json` === f))) console.log('warning  data/rosters has files for unknown teams')
