/*
 * German, written for Germany. en.ts explains every text and how much room it has, docs/i18n/de.md has the words.
 * - The player is du. German nouns keep their capital letter everywhere, so never run toLowerCase() on these texts.
 * - Scores and records take a colon. A bare 9:0 reads as points to a German fan, so "Siege" always stands next to it.
 * - A team only gets an article after "für" and "gegen" (see wen), because that form never changes the name itself.
 * - Surnames never stand in the genitive: "die Seite von Šego", not "Šegos Seite".
 */
import type { Pos, Stage } from '../engine/types'
import { APP } from './app'
import type { Texts } from './en'
import { formats } from './format'
import type { Choices, EraWord, NoteTexts, Outcome, StatKey, Tally, TeamWord } from './types'

const locale = 'de-DE'
const f = formats(locale)

/* ---- Helpers ---- */

const n = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`
const wins = (count: number) => n(count, 'Sieg', 'Siege')
const draws = (count: number) => `${count} Unentschieden`
const coins = (count: number) => n(count, 'Münze', 'Münzen')

const perfect = 'Die perfekte Sieben'
/** "8 Siege, 1 Unentschieden und 1 Niederlage" */
const inWords = ({ w, d, l }: Outcome) => f.and([wins(w), ...(d ? [draws(d)] : []), n(l, 'Niederlage', 'Niederlagen')])

const posName: Record<Pos, string> = {
  GK: 'Torwart', LW: 'Linksaußen', LB: 'Rückraum links', CB: 'Rückraum Mitte', RB: 'Rückraum rechts', RW: 'Rechtsaußen', PV: 'Kreisläufer',
}
/** KM is Kreismitte, the usual short form next to LA, RL, RM, RR and RA. */
const posShort: Record<Pos, string> = { GK: 'TW', LW: 'LA', LB: 'RL', CB: 'RM', RB: 'RR', RW: 'RA', PV: 'KM' }
/** Where he stands: "spielt auf Linksaußen". */
const at: Record<Pos, string> = {
  GK: 'im Tor', LW: 'auf Linksaußen', LB: 'auf Rückraum links', CB: 'auf Rückraum Mitte', RB: 'auf Rückraum rechts', RW: 'auf Rechtsaußen', PV: 'am Kreis',
}
/** Where he goes: "ins Tor stellen". */
const to: Record<Pos, string> = { ...at, GK: 'ins Tor', PV: 'an den Kreis' }
/** Buttons on the draft. The same words from the bench and from another position. */
const put: Record<Pos, string> = {
  GK: 'Ins Tor', LW: 'Auf Linksaußen', LB: 'Auf Rückraum links', CB: 'Auf Rückraum Mitte', RB: 'Auf Rückraum rechts', RW: 'Auf Rechtsaußen', PV: 'An den Kreis',
}

const era: Record<EraWord, string> = {
  '1970s': '1970er', '1980s': '1980er', '1990s': '1990er', '2000s': '2000er', '2010s': '2010er', '2020s': '2020er', now: '2026/27', legends: 'Legenden',
}

/** "Dänemark, 2010er", "Schweden, Legenden", but "Dänemark 2026/27" */
const squad = (team: TeamWord, when: EraWord) => `${team.name}${when === 'now' ? '' : ','} ${era[when]}`

/** Teams that need an article in a sentence. All others go without. */
const DEN = ['kiel', 'magdeburg', 'gummersbach', 'lemgo', 'hamburg', 'grosswallstadt', 'essen', 'barcelona', 'nantes', 'porto', 'zagreb', 'celje']
const DIE = [
  'SUI', 'TUR', 'GDR', 'URS', 'NED', 'USA', 'FRO',
  'flensburg', 'wallau', 'melsungen', 'hannover', 'berlin', 'loewen', 'schaffhausen', 'amicitia',
]
/** After "für" and "gegen": "Dänemark", "die Schweiz", "den THW Kiel" */
const wen = ({ id, name }: TeamWord) => `${DEN.includes(id) ? 'den ' : DIE.includes(id) ? 'die ' : ''}${name}`

/* Labels that the rules quote, so that both always say the same. */
const label = {
  alltime: 'Alle Zeiten', now: 'Aktuelle Kader', memory: 'Handballgott',
  newTeam: 'Neues Team', newEra: 'Neues Jahrzehnt', newLegends: 'Andere Legenden', leaveLegends: 'Selbes Team ab\u00A02000',
}

const mode = ({ kind, pool, style }: Choices) => [
  { nation: 'Nationalteams', club: 'Vereine' }[kind],
  { alltime: 'alle Zeiten', now: 'aktuelle Kader' }[pool],
  { open: 'leicht', memory: label.memory, budget: 'Budget' }[style],
].join(', ')

/** "8:0 Siege, 1 Unentschieden". The space that doesn't break keeps a bare 8:0 from standing at the end of a line. */
const score = ({ w, d, l }: Tally) => `${w}:${l}\u00A0Siege${d ? `, ${draws(d)}` : ''}`

/** How it ended. All nouns, so it reads the same as a headline and after a comma. */
const finish = ({ finish: how, place = 0 }: Outcome) => how === 'league' ? (place === 1 ? 'Meister' : `Platz ${place} in der Liga`) : {
  champion: 'Weltmeister', silver: 'Silber', bronze: 'Bronze', fourth: 'Platz 4',
  'quarter-final': 'Aus im Viertelfinale', 'main-round': 'Aus in der Hauptrunde', group: 'Aus in der Vorrunde',
}[how]

const stage: Record<Stage, string> = {
  group: 'Vorrunde', main: 'Hauptrunde', quarter: 'Viertelfinale', semi: 'Halbfinale', bronze: 'Spiel um Platz 3', final: 'Finale', league: 'Liga',
}
const decidedBy = { 'extra-time': 'nach Verlängerung', 'shoot-out': 'nach Siebenmeterwerfen' }

const stat: Record<StatKey, { short: string; long: string }> = {
  att: { short: 'Angriff', long: 'Angriff' },
  ply: { short: 'Aufbau', long: 'Spielaufbau' },
  def: { short: 'Abwehr', long: 'Abwehr' },
  spd: { short: 'Tempo', long: 'Tempo' },
  sav: { short: 'Paraden', long: 'Paraden' },
  out: { short: 'Pässe', long: 'Gegenstoßpässe' },
}

const COUNT = ['', '', '', 'Drei', 'Vier', 'Fünf', 'Sechs']

/* ---- The notes on the result ---- */
const notes: NoteTexts = {
  'gk-wins': [(x) => `${x.a} gewinnt dir Spiele im Alleingang`],
  'gk-safe': [(x) => `${x.a} hält, was er halten muss, und ein paar Unhaltbare dazu`, (x) => `Wenn du eine Parade brauchst, ist ${x.a} da`],
  'gk-outlet': [(x) => `Langer Ball von ${x.a}, und ${x.b} ist weg`],
  'gk-hole': [(x) => `Im Tor hält ${x.a} viel zu wenig`],
  'gk-short': [(x) => `Enge Spiele gewinnt dir ${x.a} nicht`, (x) => `Die Spitzenteams treffen gegen ${x.a} zu leicht`],

  'def-block': [(x) => `${x.a} und ${x.b} machen die Mitte dicht`, (x) => `An ${x.a} und ${x.b} kommt keiner vorbei`],
  'def-line': [() => 'Gegen diesen Mittelblock gibt es keine einfachen Tore'],
  'def-boss': [(x) => `${x.a} ist der Abwehrchef`],
  'def-nobody': [() => 'In der Mitte kann keiner decken'],
  'def-alone': [(x) => `In der Abwehr steht ${x.a} allein auf weiter Flur`],
  'def-thin': [() => 'Die Mitte hält, aber ein Topangriff findet die Lücken'],
  'def-leaks': [() => 'Sobald der Ball schnell läuft, geht in der Mitte die Tür auf'],

  'shot-both': [(x) => `Links ${x.a}, rechts ${x.b}: Aus dem Rückraum knallt es von beiden Seiten`, (x) => `Tritt die Abwehr auf ${x.a} raus, trifft ${x.b} von der anderen Seite`],
  'shot-star': [(x) => `Wenn vorne nichts mehr geht: Ball zu ${x.a}`],
  'shot-all': [() => 'Tore von allen Positionen'],
  'shot-none': [() => 'Aus dem Rückraum kommt zu wenig, da bleibt jede Abwehr einfach am Kreis stehen'],
  'shot-side': [(x) => `Aus dem Rückraum geht fast alles über ${x.a}, und das merkt jede Abwehr`],
  'shot-short': [() => 'Es wird Phasen geben, da fällt vorne minutenlang kein Tor'],

  'play-boss': [(x) => `${x.a} gibt den Takt vor`, (x) => `${x.a} sieht den Pass, bevor die Abwehr ihn ahnt`],
  'play-line': [() => 'Im Rückraum hat jeder das Auge für den Nebenmann, der Ball läuft und läuft', () => 'Drei Spielmacher im Rückraum'],
  'play-scorer': [(x) => `${x.a} sucht zuerst den Abschluss, und sonst baut keiner das Spiel auf`],
  'play-nobody': [() => 'Im Angriff führt keiner Regie'],
  'play-alone': [(x) => `Nimmt der Gegner ${x.a} aus dem Spiel, geht im Angriff nichts mehr`],

  'pace-wings': [(x) => `${x.a} und ${x.b} machen aus jedem Ballgewinn einen Gegenstoß`, (x) => `Ballgewinn, und ${x.a} oder ${x.b} ist schon weg`],
  'pace-line': [() => 'Dieses Tempo geht kaum ein Team 60 Minuten mit'],
  'pace-slow': [() => 'Nach Ballverlusten kommt deine Sieben zu langsam zurück'],
  'pace-wing': [(x) => `Für den Gegenstoß ist ${x.a} zu langsam`],
  'wing-finish': [(x) => `${x.a} trifft aus Winkeln, die es gar nicht gibt`],
  'wing-waste': [(x) => `${x.a} lässt ${at[x.at]} zu viele Chancen liegen`],

  'pivot-both': [(x) => `${x.a} ist in der Abwehr genauso stark wie am Kreis`],
  'pivot-line': [(x) => `${x.a} bindet am Kreis zwei Abwehrspieler`],
  'pivot-quiet': [(x) => `${x.a} macht am Kreis zu wenig Tore`],
  'pivot-swap': [(x) => `Sobald es nach hinten geht, muss ${x.a} vom Feld`],

  together: [(x) => (x.era === 'now'
    ? `${x.a} und ${x.b} spielen auch sonst zusammen für ${wen(x.team)}`
    : `${x.a} und ${x.b} haben in den ${era[x.era]}n beide für ${wen(x.team)} gespielt`)],

  'all-world-class': [() => 'Weltklasse auf allen sieben Positionen'],
  balanced: [() => 'Keine einzige Schwachstelle, das ist selten'],
  'left-side': [(x) => `Mit ${x.a} und ${x.b} hast du rechts zwei echte Linkshänder`],
  'hand-back': [(x) => `${x.a} ist Rechtshänder, da fehlt ihm auf halbrechts der Winkel`],
  'hand-wing': [(x) => `${x.a} ist Rechtshänder, da wird der Winkel auf Rechtsaußen ganz schön spitz`],
  'out-many': [(x) => (x.count === 7 ? 'Kein Einziger spielt auf seiner Stammposition' : `${COUNT[x.count] ?? x.count} aus deiner Sieben spielen nicht auf ihrer Stammposition`)],
  'out-one': [(x) => `${x.a} spielt hier ${at[x.at]} statt ${at[x.main]}`],
  'squad-players': [() => 'Zu viele Ergänzungsspieler, zu wenig Stars'],
  gap: [(x) => `Neben ${x.a} fällt ${x.b} deutlich ab`],
  'thin-spot': [(x) => `Am dünnsten besetzt ist deine Sieben ${at[x.at]}`],
  'best-player': [(x) => `Der Lichtblick in deiner Sieben heißt ${x.a}`],
  weakest: [(x) => `Bei ${x.a} setzt jeder Gegner an`],
  'weakest-elite': [(x) => `Gegen die Allerbesten könnte es bei ${x.a} eng werden`],

  'match-goals': [(x) => `Gegen ${wen(x.team)} ${x.them - x.us === 1 ? 'hat ein Tor' : 'haben zwei Tore'} gefehlt`],
  'match-extra': [(x) => `Erst in der Verlängerung gegen ${wen(x.team)} verloren`],
  'match-shootout': [(x) => `Im Siebenmeterwerfen gegen ${wen(x.team)} verloren`],
  'match-draw': [(x) => `Gegen ${wen(x.team)} nur unentschieden gespielt`],
  'match-only': [(x) => `Das ${x.us}:${x.them} gegen ${wen(x.team)} war das einzige Spiel, das du nicht gewonnen hast`],
  'match-title': [(x) => `Das ${x.us}:${x.them} gegen ${wen(x.team)} hat dich den Titel gekostet`],
}

const de: Texts = {
  locale,

  title: {
    home: APP,
    draft: `Draft, ${APP}`,
    run: `Spiele, ${APP}`,
    result: `Ergebnis, ${APP}`,
    share: `Teilen, ${APP}`,
    how: `So geht’s, ${APP}`,
    about: `Über ${APP}`,
    privacy: `Datenschutz, ${APP}`,
    support: `Hilfe, ${APP}`,
  },
  description: 'Der Zufall bestimmt das Team, du den Spieler. Gewinnt deine Handball-Sieben jedes Spiel?',

  back: 'Zurück zum Start',
  close: 'Schließen',
  sound: 'Ton',

  record: ({ w, l }) => `${w}:${l}`,
  recordWord: 'Siege',
  goals: (us, them) => `${us}:${them}`,

  posName,
  posShort,
  era,
  stat,

  home: {
    ask: (record) => `Schaffst du ${record} Siege?`,
    lead: 'Sieben zufällige Teams, aus jedem ein Spieler. Dann geht’s um den Titel.',
    language: 'Sprache',
    languageFailed: 'Die Sprache konnte nicht geladen werden. Prüf deine Verbindung und lade die Seite neu.',

    kind: {
      legend: 'Wettbewerb',
      nation: { label: 'Nationalteams', hint: 'Neun Spiele bis zum WM-Titel 2027' },
      club: { label: 'Vereine', hint: 'Eine Saison mit Hin- und Rückrunde, 34 Spiele' },
    },
    pool: {
      legend: 'Spieler',
      alltime: { label: label.alltime, hint: 'Team und Jahrzehnt ab 2000, manchmal Legenden' },
      now: { label: label.now, hint: 'Jedes Team mit dem Kader dieser Saison' },
    },
    style: {
      legend: 'Spielweise',
      open: { label: 'Leicht', hint: 'Du siehst beim Draften alle Werte' },
      memory: { label: 'Handball\u00ADgott', hint: 'Nur Namen und Positionen, bunt gemischt. Deine Note kommt am Schluss' },
      budget: { label: 'Budget', hint: (count) => `Du hast ${coins(count)}, und Stars sind teuer` },
    },

    start: 'Draft starten',
    resume: 'Draft fortsetzen',
    progress: (round, choices) => `Runde ${round} von 7. ${mode(choices)}`,
    startNew: 'Neuen Draft starten',
    replace: {
      ask: (round) => `Du bist in Runde ${round}. Ein neuer Draft löscht diesen.`,
      yes: 'Neu anfangen',
      no: 'Diesen behalten',
    },
    best: (o) => `Dein Rekord in diesem Modus: ${score(o)}, ${finish(o)}`,
    noBest: 'In diesem Modus hast du noch nicht gespielt',
    first: 'Sieben Spieler, etwa drei Minuten',
    perfect: (o, next) => (next
      ? `${score(o)} geschafft. ${{ open: 'Leicht nimmst du auch noch mit', memory: `Und jetzt als ${label.memory}`, budget: 'Und jetzt mit Budget' }[next]}`
      : `${score(o)}, leicht, als ${label.memory} und mit Budget. Mehr geht nicht`),
    last: 'Letztes Ergebnis ansehen',

    more: 'Mehr',
    how: 'So geht’s',
    about: 'Über das Spiel',
  },

  daily: {
    title: 'Tagesdraft',
    date: (iso) => f.day(iso),
    pitch: 'Dieselben Teams für alle, einmal am Tag',
    going: (round) => `Du bist in Runde ${round} von 7`,
    done: (o) => `Dein Ergebnis: ${score(o)}, ${finish(o)}`,
    play: 'Tagesdraft spielen',
    resume: 'Fortsetzen',
    see: 'Ergebnis ansehen',
    heading: (iso) => `Tagesdraft vom ${f.date(iso)}`,
  },
  mode,

  draft: {
    round: (round) => `Runde ${round} von 7`,
    daily: 'Tagesdraft',
    memory: label.memory,
    coins,
    keep: (count) => `davon ${count} für den Rest`,

    spin: 'Diese Runde',
    team: squad,
    players: (team, when) => `Spieler: ${squad(team, when)}`,
    // The team stands right above on the strip. Without it the sentence fits and needs no article.
    legends: () => 'Glücksfall: Legenden aus der Zeit vor 2000. Unter jedem Namen steht, wer das war.',
    legendsMemory: () => 'Glücksfall: Legenden aus der Zeit vor 2000. Tipps gibt’s hier keine. Kennst du sie?',

    newTeam: label.newTeam,
    newEra: label.newEra,
    newLegends: label.newLegends,
    leaveLegends: label.leaveLegends,
    left: (count) => `noch ${count}`,
    nowhere: 'geht hier nicht',

    show: 'Anzeigen',
    all: 'Alle Positionen',
    sort: 'Sortieren',
    sorts: {
      ovr: 'Nach Gesamtwert', att: 'Nach Angriff', ply: 'Nach Spielaufbau', def: 'Nach Abwehr', spd: 'Nach Tempo', name: 'Nach Name', price: 'Nach Preis',
    },

    nobody: (p) => `Hier passt gerade niemand ${p ? to[p] : 'auf eine freie Position'}`,
    showAll: 'Alle Positionen zeigen',
    blocked: { taken: 'Schon in deiner Sieben', 'no-position': 'Keine Position frei', 'too-expensive': 'Zu teuer' },

    hand: { L: 'Linkshänder', R: 'Rechtshänder' },
    cost: (points) => `${n(points, 'Punkt', 'Punkte')} weniger`,
    place: put,
    move: put,
    canMove: 'Wo soll er hin?',
    cantMove: 'Keine andere Position für ihn frei',

    spun: (round, team, when) =>
      when === 'legends' ? `Runde ${round} von 7: ${team.name}, Legenden aus der Zeit vor 2000.` : `Runde ${round} von 7: ${squad(team, when)}.`,
    selected: (name, open) => `${name} kann ${f.or(open.map((p) => at[p]))} spielen.`,
    placed: (name, p) => `${name} steht jetzt ${at[p]}.`,
    complete: 'Deine Sieben steht.',
    moved: (p) => `Er steht jetzt ${at[p]}.`,
    spotOpen: (p) => `${posName[p]}: frei. Nur passende Spieler zeigen`,
    spotTaken: (p, name, rating) => `${posName[p]}: ${name}${rating === undefined ? '' : `, ${rating}`}. Auswählen, um ihn umzustellen`,
    spotPlace: (name, p) => `${name} ${to[p]} stellen`,
  },

  player: ({ name, pos: all, as, legend, numbers, coins: price }) =>
    [
      as ? `${posName[as.pos]}: ${name}` : name,
      ...(as ? [squad(as.team, as.era)] : all.map((p) => posName[p])),
      ...(legend ? [as ? legend.fact : `Legende der ${era[legend.decade]}-Jahre, ${legend.fact}`] : []),
      ...(numbers ? [`Gesamtwert ${numbers.ovr}`, ...numbers.stats.map((s) => `${stat[s.key].long} ${s.value}`)] : []),
      ...(price === undefined ? [] : [coins(price)]),
    ].join(', '),
  spot: (p, name, rating) => `${posName[p]}: ${name ?? 'frei'}${rating === undefined ? '' : `, ${rating}`}`,

  run: {
    heading: { nation: 'Handball-WM', club: 'Saison' },
    cup: 'Handball-WM 2027',
    play: { nation: 'Ab zur WM', club: 'Ab in die Saison' },
    match: (now, total) => `Spiel ${now} von ${total}`,
    skip: 'Überspringen',
    see: 'Ergebnis ansehen',
    seeScore: 'Jetzt die Werte',
  },

  stage,
  decidedBy,
  matchAloud: (m) =>
    `${stage[m.stage]}${m.home === undefined ? '' : m.home ? ', zu Hause' : ', auswärts'} gegen ${wen(m.opponent)}, ${m.us}:${m.them} ${{ W: 'gewonnen', D: 'unentschieden', L: 'verloren' }[m.result]}${m.decidedBy ? ` ${decidedBy[m.decidedBy]}` : ''}`,

  result: {
    finish,
    draws,
    headline: (o) => `${finish(o)}${o.d ? `, ${draws(o.d)}` : ''}`,
    recordAloud: inWords,
    aloud: (o) => `${o.perfect ? `${perfect}. ` : ''}${inWords(o)}. ${finish(o)}.`,
    newBest: 'Neuer Rekord',
    perfect,
    grade: (grade, ovr) => `Note ${grade}, Gesamtwert ${ovr}`,

    lines: 'Dein Team in Zahlen',
    line: { goalkeeping: 'Torwartspiel', defence: 'Abwehr', attack: 'Angriff', playmaking: 'Spielaufbau', pace: 'Tempo' },
    wonIt: 'Das hat den Titel gebracht',
    worked: 'Das lief gut',
    cost: 'Luft nach oben',
    close: 'Da war es eng',
    picky: 'Wenn man pingelig ist',
    seven: 'Deine Sieben',
    as: (p, team, when) => `${posShort[p]}, ${when ? squad(team, when) : team.name}`,
    matches: 'Spiele',
    sides: { home: { short: 'H', long: 'Heim' }, away: { short: 'A', long: 'Auswärts' } },

    tables: 'Tabellen',
    table: { group: (id) => `Gruppe ${id}`, main: (id) => `Hauptrunde, Gruppe ${id}`, league: () => 'Abschlusstabelle' },
    columns: {
      place: { short: 'Pl', long: 'Platz' },
      team: 'Team',
      played: { short: 'Sp', long: 'Spiele' },
      w: { short: 'S', long: 'Siege' },
      d: { short: 'U', long: 'Unentschieden' },
      l: { short: 'N', long: 'Niederlagen' },
      diff: { short: '+/-', long: 'Tordifferenz' },
      pts: { short: 'Pkt', long: 'Punkte' },
    },
    // League tables have plus and minus points, 57:11. The World Championship counts like everyone else.
    points: ({ d, l, pts, stage }) => (stage === 'league' ? `${pts}:${2 * l + d}` : `${pts}`),

    change: 'Modus wechseln',
    share: 'Teilen',
    again: 'Noch mal spielen',
    another: 'Neuen Draft starten',
    resume: 'Draft fortsetzen',
  },

  share: {
    title: 'Deine Sieben teilen',
    alt: 'Deine Sieben auf dem Feld, mit Bilanz und Note',
    copy: 'Text kopieren',
    copied: 'Text kopiert',
    copyBlocked: 'Kopieren geht hier nicht. Markier den Text von Hand',
    save: 'Bild speichern',
    saved: 'Bild gespeichert',
    copyImage: 'Bild kopieren',
    imageCopied: 'Bild kopiert',
    dare: { perfect: 'Schaffst du das auch?', beat: 'Schaffst du mehr?', better: 'Kannst du es besser?' },
    first: (o) => `${APP}${o.daily ? `, Tagesdraft vom ${f.date(o.daily)}` : ''}: ${score(o)}, ${finish(o)}`,
    last: (o) => `Note ${o.grade}, bester Mann: ${o.star}${o.style === 'memory' ? `. Als ${label.memory}, nur nach Namen` : ''}`,
  },

  broken: {
    title: 'Der ging übers Tor',
    text: 'Mit deinem Spielstand stimmt etwas nicht, deshalb geht es hier nicht weiter. Wenn du neu anfängst, werden deine Drafts und Ergebnisse auf diesem Gerät gelöscht.',
    fresh: 'Neu anfangen',
    again: 'Erst noch mal versuchen',
  },

  how: {
    title: 'So geht’s',
    draft: 'Der Draft',
    step1: `Jede Runde bringt dir ein zufälliges Team. Bei „${label.alltime}“ kommt ein Jahrzehnt dazu, zum Beispiel Schweden in den 2000ern.`,
    step2: 'Hol dir einen Spieler aus dem Team und stell ihn auf eine freie Position, die er spielen kann. Seine beste steht unter dem Namen ganz vorne. Auf jeder anderen sinkt sein Gesamtwert um 2 Punkte.',
    step3: 'Nach sieben Runden steht deine Sieben. Bis dahin kannst du einen Spieler noch umstellen, wenn eine andere Position frei ist, die er draufhat.',
    rerolls: `Das Team gefällt dir nicht? Bei „${label.alltime}“ bekommst du pro Draft einmal ein neues Team und einmal ein neues Jahrzehnt. Bei „${label.now}“ gibt es zweimal ein neues Team.`,

    legends: 'Legenden',
    legends1: `„${label.alltime}“ geht von 2000 bis heute. Aber ungefähr jede achte Runde bringt dir stattdessen Legenden: die ganz Großen eines Teams aus der Zeit vor 2000. Du musst sie nicht kennen. Unter jedem Namen steht, wer das war. Nur als „${label.memory}“ musst du das selbst wissen.`,
    legends2: `Keiner für dich dabei? „${label.newLegends}“ bringt dir die eines anderen Teams. Mit „${label.leaveLegends}“ bleibst du beim Team und bekommst stattdessen eins seiner Jahrzehnte ab 2000, falls es eins gibt.`,

    good: 'Was eine gute Sieben ausmacht',
    good1: 'Am wichtigsten ist der Torwart, dann kommt Rückraum Mitte. Aber sieben Torjäger, die nicht decken können, holen selten den Titel. Bewertet werden Torwartspiel, Abwehr, Angriff, Spielaufbau und Tempo. Ist nur einer dieser Werte niedrig, zieht er das ganze Team runter.',
    good2: 'Zwei Spieler aus demselben Team und Jahrzehnt bringen dir einen kleinen Bonus. Einem Rechtshänder fehlt auf der rechten Seite der Winkel, such dort also nach Linkshändern.',

    matches: 'Die Spiele',
    matches1: 'Nationalteams spielen die WM 2027 mit der echten Auslosung. Du übernimmst in einer der Gruppen den Platz des schwächsten Teams. Neun Siege in neun Spielen, und du bist der perfekte Weltmeister.',
    matches2: 'Vereine spielen eine Saison gegen 17 der besten Vereine von heute, mit Hin- und Rückrunde. Perfekt sind 34:0\u00A0Siege. Der THW Kiel hat das 2011/12 in der Bundesliga geschafft.',
    matches3: 'Die Ergebnisse kommen eins nach dem anderen. Tipp auf den Bildschirm, dann geht es schneller, oder überspring die Spiele ganz.',

    styles: 'Drei Arten zu draften',
    open: 'Du siehst alle Werte.',
    memory: 'Du siehst nur Namen und Positionen, bunt gemischt: keine Werte, keine Wurfhand und bei Legenden kein Wort darüber, wer das war. Abgerechnet wird am Schluss. Dann drehen sich die Werte einzeln um, der schlechteste zuerst, und du bekommst deine Note.',
    budget: (count) => `Du hast ${coins(count)} für sieben Spieler. Das Spiel passt auf, dass dir immer genug für die restlichen Positionen bleibt.`,

    daily: 'Der Tagesdraft',
    daily1: 'Einmal am Tag gibt es für alle denselben Draft: Nationalteams, alle Zeiten, mit allen Werten. Du hast einen Versuch, also vergleich dich mit deinen Freunden. Die letzten Teams können bei euch verschieden sein, weil das Spiel ein Team überspringt, das niemanden für deine freien Positionen hat.',
  },

  about: {
    title: 'Über das Spiel',
    opinion: 'Die Werte sind unsere Meinung',
    opinion1: 'Niemand kann beweisen, wie ein Torwart von 2004 gegen die Außen von heute aussehen würde. Jeder Wert gilt für ein bestimmtes Team und Jahrzehnt und ist mithilfe von KI aus Titeln, Auszeichnungen und Toren entstanden. Du siehst das anders? Das ist der halbe Spaß.',
    unofficial: 'Inoffiziell',
    unofficial1: `${APP} ist ein Fanspiel. Es steht mit keinem Verband, Verein oder Spieler in Verbindung und ist von niemandem genehmigt. Die Namen sagen nur, wer wo gespielt hat.`,
    sources: 'Woher die Fakten kommen',
    sources1: 'Namen, Teams, Jahre, Positionen und Erfolge stammen größtenteils aus Wikidata und Wikipedia, einige von den Seiten von Verbänden, Vereinen und Zeitungen. Jeden Erfolg haben wir ein zweites Mal mit einer Internetseite verglichen, meistens auf Wikipedia. Fehler kann es also trotzdem geben. Die Werte sind von uns.',
    free: 'Kostenlos und ohne Werbung',
    free1: 'Es gibt nichts zu kaufen, und es gibt keine Werbung.',
    privacy: 'Deine Daten',
    privacy1: 'Wir sammeln nichts. Es gibt kein Konto und kein Tracking. Deine Drafts, deine Ergebnisse und deine Einstellungen bleiben auf diesem Gerät. Wenn du die Daten der App löschst, sind sie weg.',
    privacyLink: 'Datenschutz',
    supportLink: 'Hilfe und Kontakt',
    pageFailed: 'Der Text konnte nicht geladen werden. Prüf deine Verbindung und lade die Seite neu, oder öffne ihn auf einer eigenen Seite:',
    fonts: 'Schriften',
    fonts1: 'Anybody, Familjen Grotesk, Noto Sans JP, Noto Sans KR, Noto Sans HK und Noto Sans SC, alle unter der SIL Open Font License.',
    flags: 'Flaggen',
    flags1: 'Die Wappen und Zeichen auf den Flaggen stammen aus country-flag-icons (© 2020 @catamphetamine) und flag-icons (© 2013 Panayiotis Lipiridis), beide unter der MIT-Lizenz.',
    licences: 'Lizenzen im Wortlaut',
    licencesFailed: 'Die Lizenzen konnten nicht geladen werden. Prüf deine Verbindung und lade die Seite neu.',
  },

  notes,
}

export default de
