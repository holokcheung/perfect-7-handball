/*
 * Danish. en.ts explains every text and how much room it has, docs/i18n/da.md the words chosen here.
 *
 * Three things to keep in mind when changing a text:
 * - Never `i ${team}` for a country: it is "i Danmark" but "på Island". "fra", "for" and "mod" work with every country and club.
 * - Never a genitive on a name: "Hens" and "Karabatic" don't take the same one.
 * - 9-0 alone reads like the score of a match, so "sejre" stands next to it.
 */
import type { Grade, LineKey, Pos, PoolEntry, Stage } from '../engine/types'
import { APP } from './app'
import type { Texts } from './en'
import { formats } from './format'
import type { Choices, EraWord, MatchWords, NoteTexts, Outcome, PlayerWords, ShareWords, StatKey, TeamWord } from './types'

const locale = 'da-DK'
const f = formats(locale)

/* ---- Helpers ---- */

const n = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`
const wins = (count: number) => n(count, 'sejr', 'sejre')
const draws = (count: number) => n(count, 'uafgjort', 'uafgjorte')
const losses = (count: number) => `${count} nederlag`
const coins = (count: number) => n(count, 'mønt', 'mønter')

/** "onsdag den 13. januar". The browser leaves out "den". */
const day = (iso: string) => f.day(iso).replace(/^(\p{L}+) (?!den )/u, '$1 den ')

const perfect = 'Den perfekte startsyver'
/** "8 sejre, 1 uafgjort og 1 nederlag" */
const inWords = ({ w, d, l }: Outcome) => f.and([wins(w), ...(d ? [draws(d)] : []), losses(l)])

/** "9-0 i sejre" when everything is won, otherwise "8 sejre og 1 uafgjort" or "6 sejre og 2 nederlag" */
const score = ({ w, d, l }: Outcome) => (d || l ? f.and([wins(w), ...(d ? [draws(d)] : []), ...(l ? [losses(l)] : [])]) : `${w}-${l} i sejre`)

/** Positions on their own: under the empty spots on the court and in a menu. */
const posName: Record<Pos, string> = {
  GK: 'Målvogter', LW: 'Venstre fløj', LB: 'Venstre back', CB: 'Playmaker', RB: 'Højre back', RW: 'Højre fløj', PV: 'Stregspiller',
}
const posShort: Record<Pos, string> = { GK: 'MV', LW: 'VF', LB: 'VB', CB: 'PL', RB: 'HB', RW: 'HF', PV: 'ST' }
/** What he is: "han er stregspiller". */
const pos: Record<Pos, string> = {
  GK: 'målvogter', LW: 'venstre fløj', LB: 'venstre back', CB: 'playmaker', RB: 'højre back', RW: 'højre fløj', PV: 'stregspiller',
}
/** Where he plays: "han spiller på stregen". */
const atPos: Record<Pos, string> = {
  GK: 'i målet', LW: 'på venstre fløj', LB: 'på venstre back', CB: 'som playmaker', RB: 'på højre back', RW: 'på højre fløj', PV: 'på stregen',
}
/** What he can do: "kan spille venstre back, playmaker eller streg". A keeper stands: "kan stå på mål". */
const plays: Record<Pos, string> = { ...pos, PV: 'streg' }
const canPlay = (all: Pos[]) => (all.every((p) => p === 'GK') ? 'stå på mål' : `spille ${f.or(all.map((p) => plays[p]))}`)
/** Where he moves: "flyt til stregen". */
const toPos: Record<Pos, string> = {
  GK: 'målet', LW: 'venstre fløj', LB: 'venstre back', CB: 'playmaker', RB: 'højre back', RW: 'højre fløj', PV: 'stregen',
}

/** Decades as a label, room 8 letters. */
const era: Record<EraWord, string> = {
  '1970s': "70'erne", '1980s': "80'erne", '1990s': "90'erne", '2000s': "00'erne", '2010s': "10'erne", '2020s': "20'erne", now: '2026/27', legends: 'Legender',
}
/** Decades inside a sentence and for screen readers, where "00'erne" would be hard to follow. */
const eraFull: Record<EraWord, string> = {
  '1970s': "1970'erne", '1980s': "1980'erne", '1990s': "1990'erne", '2000s': "2000'erne", '2010s': "2010'erne", '2020s': "2020'erne", now: '2026/27', legends: 'legender',
}

/** "Landshold, alle tider, let" */
const mode = ({ kind, pool, style }: Choices) => [
  { nation: 'Landshold', club: 'Klubber' }[kind],
  { alltime: 'alle tider', now: 'aktuelle trupper' }[pool],
  { open: 'let', memory: 'benhård', budget: 'budget' }[style],
].join(', ')

/** How it ended, inside a sentence. */
const ended = ({ finish: how, place = 0 }: Outcome) => how === 'league' ? (place === 1 ? 'mestre' : `nr. ${place} i ligaen`) : {
  champion: 'verdensmestre', silver: 'VM-sølv', bronze: 'VM-bronze', fourth: 'nr. 4 ved VM',
  'quarter-final': 'ude i kvartfinalen', 'main-round': 'ude i mellemrunden', group: 'ude i gruppespillet',
}[how]

/** How it ended, as a headline on its own. */
const finish = ({ finish: how, place = 0 }: Outcome) => how === 'league' ? (place === 1 ? 'Mestre' : `Nr. ${place} i ligaen`) : {
  champion: 'Verdensmestre', silver: 'VM-sølv', bronze: 'VM-bronze', fourth: 'Nr. 4 ved VM',
  'quarter-final': 'Ude i kvartfinalen', 'main-round': 'Ude i mellemrunden', group: 'Ude i gruppespillet',
}[how]

const stage: Record<Stage, string> = {
  group: 'Gruppespil', main: 'Mellemrunde', quarter: 'Kvartfinale', semi: 'Semifinale', bronze: 'Bronzekamp', final: 'Finale', league: 'Liga',
}
const decidedBy = { 'extra-time': 'efter forlænget spilletid', 'shoot-out': 'efter straffekast' }

const stat: Record<StatKey, { short: string; long: string }> = {
  att: { short: 'Angreb', long: 'angreb' },
  ply: { short: 'Overblik', long: 'overblik' },
  def: { short: 'Forsvar', long: 'forsvar' },
  spd: { short: 'Fart', long: 'fart' },
  sav: { short: 'Redning', long: 'redninger' },
  out: { short: 'Udkast', long: 'udkast' },
}

/* ---- The notes on the result. Who x.a and x.b are stands above each note in en.ts. ---- */
const COUNT: Record<number, string> = { 3: 'Tre', 4: 'Fire', 5: 'Fem', 6: 'Seks' }

const notes: NoteTexts = {
  'gk-wins': [(x) => `${x.a} vinder kampe helt på egen hånd`],
  'gk-safe': [(x) => `${x.a} tager de bolde, han skal, og et par stykker oveni`, (x) => `${x.a} kommer med redningen, når det brænder på`],
  'gk-outlet': [(x) => `Ét langt udkast fra ${x.a}, og så er ${x.b} væk på kontra`],
  'gk-hole': [(x) => `Der skal langt mere til i målet, end ${x.a} kan levere`],
  'gk-short': [(x) => `Regn ikke med, at ${x.a} vinder de tætte kampe for dig`, (x) => `De bedste hold scorer for let på ${x.a}`],

  'def-block': [(x) => `${x.a} og ${x.b} lukker helt af i midten`, (x) => `Ingen kommer forbi ${x.a} og ${x.b}`],
  'def-line': [() => 'Midterblokken forærer ikke noget væk'],
  'def-boss': [(x) => `${x.a} styrer forsvaret`],
  'def-nobody': [() => 'Ingen i midten kan for alvor dække op'],
  'def-alone': [(x) => `${x.a} står helt alene med at lukke midten`],
  'def-thin': [() => 'Midterblokken holder, men de bedste angreb finder hullerne'],
  'def-leaks': [() => 'Midten åbner sig, så snart bolden går hurtigt rundt'],

  'shot-both': [(x) => `${x.a} og ${x.b} scorer begge fra distancen, så ingen kan nøjes med at lukke den ene side`, (x) => `Rykker de frem mod ${x.a}, straffer ${x.b} dem fra den anden side`],
  'shot-star': [(x) => `Når angrebet kører fast, så giv bolden til ${x.a}`],
  'shot-all': [() => 'Der er mål i hele angrebet'],
  'shot-none': [() => 'Ingen trussel fra distancen, så modstanderne kan bare blive nede på stregen og vente'],
  'shot-side': [(x) => `Al skudkraften ligger i ${x.at === 'LB' ? 'venstre' : 'højre'} side hos ${x.a}, og det får modstanderne hurtigt læst`],
  'shot-short': [() => 'Der bliver lange perioder uden mål'],

  'play-boss': [(x) => `${x.a} bestemmer tempoet for hele holdet`, (x) => `${x.a} ser afleveringen før alle andre`],
  'play-line': [() => 'Alle tre bagspillere kan spille de andre fri, så angrebet går aldrig i stå', () => 'Det er som at have tre playmakere i bagkæden'],
  'play-scorer': [(x) => `${x.a} vil helst skyde selv, og så mangler der en til at styre angrebet`],
  'play-nobody': [() => 'Der er ingen til at styre angrebet'],
  'play-alone': [(x) => `Lukker de ned for ${x.a}, går angrebet i stå`],

  'pace-wings': [(x) => `${x.a} og ${x.b} gør hver bolderobring til en kontra`, (x) => `Smider de bolden væk, er ${x.a} eller ${x.b} allerede på vej`],
  'pace-line': [() => 'Få hold kan holde til det her tempo i 60 minutter'],
  'pace-slow': [() => 'Mister du bolden, er holdet for længe om at komme hjem'],
  'pace-wing': [(x) => `${x.a} er for langsom til at løbe kontra`],
  'wing-finish': [(x) => `${x.a} scorer fra vinkler, der ikke findes`],
  'wing-waste': [(x) => `${x.a} kommer til at brænde chancer på ${pos[x.at]}`],

  'pivot-both': [(x) => `${x.a} er lige så god i forsvaret som på stregen`],
  'pivot-line': [(x) => `${x.a} binder to forsvarere på stregen`],
  'pivot-quiet': [(x) => `Du får ikke mange mål fra stregen med ${x.a}`],
  'pivot-swap': [(x) => `${x.a} skal på bænken, hver gang holdet skal dække op`],

  // Clubs take "i", countries don't all do. "for" is right for every one of them.
  together: [(x) => (x.era !== 'now' ? `${x.a} og ${x.b} har begge spillet for ${x.team.name} i ${eraFull[x.era]}`
    : x.team.kind === 'club' ? `${x.a} og ${x.b} er holdkammerater i ${x.team.name}` : `${x.a} og ${x.b} spiller sammen for ${x.team.name}`)],

  'all-world-class': [() => 'Verdensklasse på alle syv pladser'],
  balanced: [() => 'Ikke et eneste svagt punkt, og det ser man sjældent'],
  'left-side': [(x) => `Med ${x.a} og ${x.b} er højre side venstrehåndet, som den skal være`],
  'hand-back': [(x) => `${x.a} er højrehåndet, og det giver en dårligere skudvinkel på højre back`],
  'hand-wing': [(x) => `${x.a} er højrehåndet, og så er vinklen spids på højre fløj`],
  'out-many': [(x) => (x.count === 7 ? 'Ingen af dine syv spiller på deres bedste position' : `${COUNT[x.count] ?? x.count} af dine syv spiller ikke på deres bedste position`)],
  'out-one': [(x) => `${x.a} er egentlig ${pos[x.main]}, men spiller ${plays[x.at]} her`],
  'squad-players': [() => 'For mange breddespillere og for få stjerner'],
  gap: [(x) => `Der er langt fra ${x.a} ned til ${x.b}`],
  'thin-spot': [(x) => `Dit hold er tyndest besat ${x.at === 'CB' ? 'på playmakerpladsen' : atPos[x.at]}`],
  'best-player': [(x) => `${x.a} er lyspunktet på dit hold`],
  weakest: [(x) => `${x.a} er den, modstanderne går efter`],
  'weakest-elite': [(x) => `Mod de allerbedste kan det knibe for ${x.a}`],

  'match-goals': [(x) => `Der manglede ${x.them - x.us === 1 ? 'ét mål' : 'to mål'} mod ${x.team.name}`],
  'match-extra': [(x) => `Tabt efter forlænget spilletid mod ${x.team.name}`],
  'match-shootout': [(x) => `Tabt på straffekast mod ${x.team.name}`],
  'match-draw': [(x) => `Kun uafgjort mod ${x.team.name}`],
  'match-only': [(x) => `${x.us}-${x.them} mod ${x.team.name} var den eneste kamp, du ikke vandt`],
  'match-title': [(x) => `${x.us}-${x.them} mod ${x.team.name} kostede dig titlen`],
}

const da: Texts = {
  locale,

  title: {
    home: APP,
    draft: `Draft, ${APP}`,
    run: `Kampe, ${APP}`,
    result: `Resultat, ${APP}`,
    share: `Del, ${APP}`,
    how: `Sådan spiller du, ${APP}`,
    about: `Om ${APP}`,
    privacy: `Privatlivspolitik, ${APP}`,
    support: `Hjælp, ${APP}`,
  },
  description: 'Håndboldspillet, hvor du trækker et hold, vælger en spiller og sætter din egen startsyver. Kan du vinde alle kampe?',

  back: 'Tilbage til forsiden',
  close: 'Luk',
  sound: 'Lyd',

  record: ({ w, l }) => `${w}-${l}`,
  // Not just "sejre": 14-19 sejre would be somewhere between 14 and 19 wins.
  recordWord: 'i sejre',
  goals: (us, them) => `${us}-${them}`,

  posName,
  posShort,
  era,
  stat,

  home: {
    // The record is set huge between the two small halves of this sentence.
    ask: (record) => `Kan du slutte på ${record} i sejre?`,
    lead: 'Træk syv hold, tag en spiller fra hvert, og prøv at vinde det hele.',
    language: 'Sprog',
    languageFailed: 'Sproget kunne ikke hentes. Tjek din forbindelse, og genindlæs siden.',

    kind: {
      legend: 'Turnering',
      nation: { label: 'Landshold', hint: 'Ni kampe til VM-guldet i 2027' },
      club: { label: 'Klubber', hint: 'En ligasæson med 34 kampe, hjemme og ude' },
    },
    pool: {
      legend: 'Spillere',
      alltime: { label: 'Alle tider', hint: 'Hold fra 2000 til i dag, og af og til legender' },
      now: { label: 'Aktuelle trupper', hint: 'Holdene, som de ser ud i denne sæson' },
    },
    style: {
      legend: 'Spilform',
      open: { label: 'Let', hint: 'Du ser alle ratings, mens du drafter' },
      memory: { label: 'Benhård', hint: 'Kun navne og positioner i tilfældig rækkefølge. Karakteren får du til sidst' },
      budget: { label: 'Budget', hint: (count) => `Du har ${coins(count)}, og stjerner er dyre` },
    },

    start: 'Start draften',
    resume: 'Fortsæt draften',
    progress: (round, choices) => `Runde ${round} af 7. ${mode(choices)}`,
    startNew: 'Ny draft',
    replace: {
      ask: (round) => `Du er i runde ${round}. En ny draft sletter den, du er i gang med.`,
      yes: 'Start en ny',
      no: 'Behold min draft',
    },
    best: (o) => `Din rekord med de her valg: ${score(o)}, ${ended(o)}`,
    noBest: 'Du har ikke noget resultat med de her valg endnu',
    first: 'Syv spillere, omkring tre minutter',
    perfect: (o, next) => (next
      ? `Du sluttede på ${o.w}-${o.l} i sejre. ${{ open: 'Tag også lige Let med', memory: 'Prøv nu Benhård', budget: 'Prøv nu Budget' }[next]}`
      : `${o.w}-${o.l} i sejre på alle tre måder. Det bliver ikke bedre`),
    last: 'Se dit seneste resultat',

    more: 'Mere',
    how: 'Sådan spiller du',
    about: 'Om spillet',
  },

  daily: {
    title: 'Dagens draft',
    date: day,
    pitch: 'Alle trækker de samme hold, ét forsøg om dagen',
    going: (round) => `Du er i runde ${round} af 7`,
    done: (o) => `Dit resultat: ${score(o)}, ${ended(o)}`,
    play: 'Spil dagens draft',
    resume: 'Fortsæt',
    see: 'Se resultatet',
    heading: (iso) => `Dagens draft, ${day(iso)}`,
  },
  mode,

  draft: {
    round: (round) => `Runde ${round} af 7`,
    daily: 'Dagens draft',
    memory: 'Benhård',
    coins,
    keep: (count) => `gem ${count} til resten`,

    spin: 'Holdet, du har trukket',
    team: (team: TeamWord, when: EraWord) => `${team.name} ${era[when]}`,
    players: (team, when) => (when === 'legends' ? `Spillere, legender fra ${team.name}` : `Spillere, ${team.name} ${eraFull[when]}`),
    legends: (team) => `Sjældent held: legenderne fra ${team.name} før 2000. Se under navnene, hvem de var.`,
    legendsMemory: (team) => `Sjældent held: legenderne fra ${team.name} før 2000. Ingen hjælp her. Kender du dem?`,

    newTeam: 'Nyt hold',
    newEra: 'Nyt årti',
    newLegends: 'Nyt legendehold',
    leaveLegends: 'Holdet efter 2000',
    left: (count) => `${count} tilbage`,
    nowhere: 'ingen andre',

    show: 'Vis',
    all: 'Alle positioner',
    sort: 'Sortér efter',
    sorts: {
      ovr: 'Højeste rating', att: 'Bedste angreb', ply: 'Bedste overblik', def: 'Bedste forsvar', spd: 'Mest fart', name: 'Navn', price: 'Dyreste',
    },

    nobody: (p) => `Ingen her kan bruges ${p ? atPos[p] : 'på en ledig plads'} lige nu`,
    showAll: 'Vis alle positioner',
    blocked: {
      taken: 'Allerede på holdet', 'no-position': 'Ingen ledig plads', 'too-expensive': 'For dyr',
    } satisfies Record<NonNullable<PoolEntry['blocked']>, string>,

    hand: { L: 'Venstrehåndet', R: 'Højrehåndet' },
    cost: (points) => `${n(points, 'point', 'point')} mindre`,
    place: {
      GK: 'Sæt i målet', LW: 'Sæt på venstre fløj', LB: 'Sæt på venstre back', CB: 'Sæt som playmaker',
      RB: 'Sæt på højre back', RW: 'Sæt på højre fløj', PV: 'Sæt på stregen',
    },
    move: {
      GK: 'Flyt til målet', LW: 'Flyt til venstre fløj', LB: 'Flyt til venstre back', CB: 'Flyt til playmaker',
      RB: 'Flyt til højre back', RW: 'Flyt til højre fløj', PV: 'Flyt til stregen',
    },
    canMove: 'Vælg hans nye position',
    cantMove: 'Ingen anden ledig plads til ham',

    spun: (round, team, when) =>
      when === 'legends' ? `Runde ${round} af 7: legenderne fra ${team.name} før 2000.` : `Runde ${round} af 7: ${team.name}, ${eraFull[when]}.`,
    selected: (name, open) => `${name} kan ${canPlay(open)}.`,
    placed: (name, p) => `${name} er sat ${atPos[p]}.`,
    complete: 'Din startsyver er klar.',
    moved: (p) => `Flyttet til ${toPos[p]}.`,
    spotOpen: (p) => `${posName[p]}: ledig. Vis kun spillere, der kan bruges her`,
    spotTaken: (p, name, rating) => `${posName[p]}: ${name}${rating === undefined ? '' : `, ${rating}`}. Vælg for at flytte ham`,
    spotPlace: (name, p) => `Sæt ${name} ${atPos[p]}`,
  },

  player: ({ name, pos: all, as, legend, numbers, coins: price }: PlayerWords) =>
    [
      as ? `${posName[as.pos]}: ${name}` : name,
      ...(as ? [`${as.team.name} ${eraFull[as.era]}`] : all.map((p) => pos[p])),
      ...(legend ? [as ? legend.fact : `legende fra ${eraFull[legend.decade]}, ${legend.fact}`] : []),
      ...(numbers ? [`samlet rating ${numbers.ovr}`, ...numbers.stats.map((s) => `${stat[s.key].long} ${s.value}`)] : []),
      ...(price === undefined ? [] : [coins(price)]),
    ].join(', '),
  spot: (p, name, rating) => `${posName[p]}: ${name ?? 'ledig'}${rating === undefined ? '' : `, ${rating}`}`,

  run: {
    heading: { nation: 'VM i håndbold', club: 'Ligasæson' },
    cup: 'VM i håndbold 2027',
    play: { nation: 'Spil VM', club: 'Spil sæsonen' },
    match: (now, total) => `Kamp ${now} af ${total}`,
    skip: 'Spring over',
    see: 'Se resultatet',
    seeScore: 'Se ratingerne',
  },

  stage,
  decidedBy,
  matchAloud: (m: MatchWords) =>
    `${stage[m.stage]}${m.home === undefined ? '' : m.home ? ', hjemme' : ', ude'} mod ${m.opponent.name}, ${{ W: 'vundet', D: 'uafgjort', L: 'tabt' }[m.result]} ${m.us}-${m.them}${m.decidedBy ? ` ${decidedBy[m.decidedBy]}` : ''}`,

  result: {
    finish,
    draws,
    headline: (o) => `${finish(o)}${o.d ? `, ${draws(o.d)}` : ''}`,
    recordAloud: inWords,
    aloud: (o) => `${o.perfect ? `${perfect}. ` : ''}${inWords(o)}. ${finish(o)}.`,
    newBest: 'Ny personlig rekord',
    perfect,
    grade: (grade: Grade, ovr) => `Karakter ${grade}, holdets rating ${ovr}`,

    lines: 'Dit hold i tal',
    line: {
      goalkeeping: 'Målmandsspil', defence: 'Forsvar', attack: 'Angreb', playmaking: 'Overblik', pace: 'Fart',
    } satisfies Record<LineKey, string>,
    wonIt: 'Det vandt du på',
    worked: 'Det fungerede',
    cost: 'Det kostede',
    close: 'Her var det tæt',
    picky: 'Hvis vi skal være pernitne',
    seven: 'Din startsyver',
    as: (p, team, when) => `${posShort[p]}, ${team.name}${when ? ` ${era[when]}` : ''}`,
    matches: 'Kampe',
    sides: { home: { short: 'H', long: 'Hjemme' }, away: { short: 'U', long: 'Ude' } },

    tables: 'Stillinger',
    table: { group: (id) => `Gruppe ${id}`, main: (id) => `Mellemrunde, gruppe ${id}`, league: () => 'Slutstilling' },
    columns: {
      place: { short: 'Nr', long: 'Placering' },
      team: 'Hold',
      played: { short: 'K', long: 'Kampe' },
      w: { short: 'V', long: 'Vundet' },
      d: { short: 'U', long: 'Uafgjort' },
      l: { short: 'T', long: 'Tabt' },
      diff: { short: '+/-', long: 'Målforskel' },
      pts: { short: 'P', long: 'Point' },
    },
    points: ({ pts }) => `${pts}`,

    change: 'Skift turnering',
    share: 'Del',
    again: 'Spil igen',
    another: 'Ny draft',
    resume: 'Fortsæt draften',
  },

  share: {
    title: 'Del din startsyver',
    alt: 'Din startsyver på banen med resultat og karakter',
    copy: 'Kopiér tekst',
    copied: 'Teksten er kopieret',
    copyBlocked: 'Teksten kan ikke kopieres her. Markér den i stedet',
    save: 'Gem billede',
    saved: 'Billedet er gemt',
    copyImage: 'Kopiér billede',
    imageCopied: 'Billedet er kopieret',
    dare: { perfect: 'Kan du gøre det samme?', beat: 'Kan du slå det?', better: 'Kan du gøre det bedre?' },
    first: (o: ShareWords) => `${APP}${o.daily ? `, dagens draft den ${f.date(o.daily)}` : ''}: ${score(o)}, ${ended(o)}`,
    last: (o: ShareWords) => `Karakter ${o.grade}, med ${o.star} i spidsen${o.style === 'memory' ? '. På Benhård, kun ud fra navnene' : ''}`,
  },

  broken: {
    title: 'Den røg over målet',
    text: 'Noget i dit gemte spil stemmer ikke, så appen kan ikke komme videre. Starter du forfra, bliver dine drafts og resultater på denne enhed slettet.',
    fresh: 'Start forfra',
    again: 'Prøv igen først',
  },

  how: {
    title: 'Sådan spiller du',
    draft: 'Draften',
    step1: "I hver runde trækker du et hold. Vælger du Alle tider, hører der også et årti til, for eksempel Sverige i 2000'erne.",
    step2: 'Tag en spiller fra holdet, og sæt ham på en ledig plads, han kan spille på. Den position, der står først, er hans bedste. Alle andre koster ham 2 point.',
    step3: 'Gør det syv gange, så er draften slut. Indtil da kan du flytte en spiller til en anden ledig plads, han også kan spille på.',
    rerolls: 'Ikke tilfreds med holdet? Med Alle tider kan du få ét nyt hold og ét nyt årti i hvert spil. Med Aktuelle trupper kan du få to nye hold.',

    legends: 'Legender',
    legends1: 'Alle tider går fra 2000 til i dag. Men cirka hver ottende gang trækker du i stedet legender: de største fra ét hold før 2000. Du behøver ikke at kende dem. Linjen under hvert navn fortæller, hvem han var, undtagen når du spiller Benhård.',
    legends2: 'Vil du hellere have nogle andre? Knappen Nyt legendehold giver dig legenderne fra et andet hold. Knappen Holdet efter 2000 dropper legenderne og giver dig samme hold i et nyere årti. Den er der kun, hvis holdet har et.',

    good: 'Sådan sætter du et godt hold',
    good1: 'Målmanden betyder mest, derefter playmakeren. Men syv målscorere, der ikke kan dække op, når sjældent hele vejen. Dit hold får tal for målmandsspil, forsvar, angreb, overblik og fart, og er bare ét af dem lavt, trækker det hele holdet ned.',
    good2: 'To spillere fra samme hold og samme årti løfter hinanden lidt. En højrehåndet i højre side mister noget af vinklen, så kig efter venstrehåndede der.',

    matches: 'Kampene',
    matches1: 'Landsholdene spiller VM 2027 med den rigtige lodtrækning. Du overtager pladsen fra det svageste hold i en af grupperne. Vinder du alle ni kampe, er du den perfekte verdensmester.',
    matches2: 'Klubberne spiller en ligasæson mod 17 af de bedste klubber lige nu, hjemme og ude. Den perfekte sæson er 34-0 i sejre. Det klarede THW Kiel i Bundesligaen i 2011/12.',
    matches3: 'Resultaterne kommer ét ad gangen. Tryk på kampene, hvis det skal gå hurtigere, eller spring direkte til dit resultat.',

    styles: 'Tre måder at drafte på',
    open: 'Du ser alle ratings.',
    memory: 'Du ser kun navne og positioner i tilfældig rækkefølge: ingen ratings, ingen skudhånd og intet om, hvem en legende var. Til sidst bliver ratingerne vendt én ad gangen, den laveste først, og så får du din karakter.',
    budget: (count) => `Du har ${coins(count)} til syv spillere. Spillet sørger for, at der altid er nok til de sidste pladser.`,

    daily: 'Dagens draft',
    daily1: 'Én gang om dagen trækker alle de samme hold: landshold, alle tider, med ratings. Du har ét forsøg, så sammenlign med dine venner. De sidste hold kan være forskellige, fordi spillet springer et hold over, der ikke har nogen til dine ledige pladser.',
  },

  about: {
    title: 'Om spillet',
    opinion: 'Ratingerne er vores mening',
    opinion1: 'Ingen kan bevise, hvordan en målmand fra 2004 ville klare sig mod fløjene i dag. Hver rating gælder netop det hold i netop det årti og er lavet med hjælp fra AI ud fra titler, priser og mål. Er du uenig? Det er halvdelen af fornøjelsen.',
    unofficial: 'Uofficielt',
    unofficial1: `${APP} er et fanspil. Det har ingen forbindelse til forbund, klubber eller spillere og er ikke godkendt af dem. Navnene bruges til at fortælle, hvem der har spillet hvor.`,
    sources: 'Hvor oplysningerne kommer fra',
    sources1: 'Navne, hold, årstal, positioner og meritter kommer mest fra Wikidata og Wikipedia, og nogle kommer fra forbunds, klubbers og avisers sider. Vi har tjekket hver merit en ekstra gang på en hjemmeside, oftest Wikipedia, så der kan stadig være fejl. Ratingerne er vores egne.',
    free: 'Gratis og uden reklamer',
    free1: 'Der er ikke noget at købe, og der er ingen reklamer.',
    privacy: 'Dit privatliv',
    privacy1: 'Vi indsamler ingenting. Der er ingen konto og ingen sporing. Dine drafts, dine resultater og dine indstillinger bliver på denne enhed, og de forsvinder, hvis du sletter appens data.',
    privacyLink: 'Privatlivspolitik',
    supportLink: 'Hjælp og kontakt',
    pageFailed: 'Teksten kunne ikke hentes. Tjek din forbindelse, og genindlæs siden, eller åbn teksten på sin egen side:',
    fonts: 'Skrifttyper',
    fonts1: 'Anybody, Familjen Grotesk, Noto Sans JP, Noto Sans KR, Noto Sans HK og Noto Sans SC, alle under SIL Open Font License.',
    flags: 'Flag',
    flags1: 'Symbolerne på flagene kommer fra country-flag-icons (© 2020 @catamphetamine) og flag-icons (© 2013 Panayiotis Lipiridis), begge under MIT-licensen.',
    licences: 'Licenserne i fuld længde',
    licencesFailed: 'Licenserne kunne ikke hentes. Tjek din forbindelse, og genindlæs siden.',
  },

  notes,
}

export default da
