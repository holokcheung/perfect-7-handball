/*
 * French, for France. en.ts explains what every text is for and how much room it has, docs/i18n/fr.md has the words we use and why.
 *
 * - tu, never vous. No exclamation marks. Straight apostrophes.
 * - \u202f (narrow no-break space) before ? ! ; and \u00a0 (no-break space) before : inside « » and between a number and mètres.
 * - Never de, que or jusque in front of a name: de Karabatic, but d'Omeyer. avec, par, pour, à, sur and et are safe.
 * - The big figure is wins out of matches, 9/9 or 8/9. A French fan takes 9-0 for the score of a match.
 * - Country names need an article in a sentence (la France, le Danemark, l'Espagne), so a team stands on its own, after a comma or a colon.
 *   Only the notes about a match say "contre", with the article from the.
 */
import type { Grade, LineKey, Pos, PoolEntry, Stage } from '../engine/types'
import { APP } from './app'
import type { Texts } from './en'
import { formats } from './format'
import type { Choices, EraWord, MatchWords, NoteTexts, Outcome, PlayerWords, ShareWords, StatKey, TeamWord } from './types'

const locale = 'fr-FR'
const f = formats(locale)

/* ---- Helpers for this language only ---- */

/** 0 and 1 are singular: 0 défaite, 1 nul, 2 nuls. */
const n = (count: number, one: string, many = one + 's') => `${count} ${count < 2 ? one : many}`

/** Only the first of the month is an ordinal: "vendredi 1er janvier", "samedi 2 janvier". */
const first = (date: string) => date.replace(/(^|\s)1(?=\s)/, '$11er')
const day = (iso: string) => first(f.day(iso))
const date = (iso: string) => first(f.date(iso))

const perfect = 'Un sept parfait'
/** "8 victoires, 1 nul et aucune défaite" */
const inWords = ({ w, d, l }: Outcome) => f.and([w ? n(w, 'victoire') : 'aucune victoire', ...(d ? [n(d, 'nul')] : []), l ? n(l, 'défaite') : 'aucune défaite'])

/**
 * The record inside a sentence. In French 8-0 reads like the score of a match, so it is said in words:
 * "9 victoires en 9 matchs", "8 victoires, 1 nul", "6 victoires, 2 défaites".
 */
const score = ({ w, d, l }: Outcome) => {
  if (!d && !l) return `${n(w, 'victoire')} en ${n(w, 'match')}`
  if (!d && !w) return `${n(l, 'défaite')} en ${n(l, 'match')}`
  return [n(w, 'victoire'), ...(d ? [n(d, 'nul')] : []), ...(l ? [n(l, 'défaite')] : [])].join(', ')
}

const nth = (place: number) => (place === 1 ? '1er' : `${place}e`)

const posName: Record<Pos, string> = {
  GK: 'Gardien', LW: 'Ailier gauche', LB: 'Arrière gauche', CB: 'Demi-centre', RB: 'Arrière droit', RW: 'Ailier droit', PV: 'Pivot',
}
/** The codes from the squad lists of the French league. */
const posShort: Record<Pos, string> = { GK: 'GB', LW: 'ALG', LB: 'ARG', CB: 'DC', RB: 'ARD', RW: 'ALD', PV: 'PVT' }
/** The same inside a sentence: "il joue arrière gauche", "il est demi-centre". */
const pos: Record<Pos, string> = {
  GK: 'gardien', LW: 'ailier gauche', LB: 'arrière gauche', CB: 'demi-centre', RB: 'arrière droit', RW: 'ailier droit', PV: 'pivot',
}
/** After "au poste". */
const ofPos: Record<Pos, string> = {
  GK: 'de gardien', LW: "d'ailier gauche", LB: "d'arrière gauche", CB: 'de demi-centre', RB: "d'arrière droit", RW: "d'ailier droit", PV: 'de pivot',
}
/** After placer, placé, replacer: "placer arrière gauche", but "placer dans les buts". */
const atPos = (p: Pos) => (p === 'GK' ? 'dans les buts' : pos[p])

/** The old decades only stand in front of a legend's line, where there is room for the way people say them. */
const era: Record<EraWord, string> = {
  '1970s': 'Années 70', '1980s': 'Années 80', '1990s': 'Années 90', '2000s': '2000-09', '2010s': '2010-19', '2020s': '2020+', now: '2026/27', legends: 'Légendes',
}
/** Decades where there is room, after a comma: "Danemark, années 2010". */
const eraLong: Record<EraWord, string> = {
  '1970s': 'années 1970', '1980s': 'années 1980', '1990s': 'années 1990', '2000s': 'années 2000', '2010s': 'années 2010', '2020s': 'années 2020',
  now: 'saison 2026/27', legends: 'légendes',
}

/**
 * A country after "contre": "la France", "le Danemark", "l'Espagne", "les Pays-Bas", but "Bahreïn". The table is in docs/i18n/fr.md.
 * A country nobody has sorted yet stands without an article. Not for clubs, they are just as mixed.
 */
const LA = ['FRA', 'SWE', 'NOR', 'HUN', 'POL', 'SLO', 'RUS', 'YUG', 'SRB', 'ROU', 'MKD', 'TUN', 'KOR', 'SUI', 'BLR', 'CRO', 'TUR', 'GRE']
const LE = ['DEN', 'POR', 'BRA', 'QAT', 'CPV', 'CHI', 'KUW', 'JPN']
const LES = ['NED', 'FRO', 'USA']
const L = ['GER', 'GDR', 'ESP', 'ISL', 'URS', 'EGY', 'ARG', 'AUT', 'ITA', 'KSA', 'ALG', 'URU', 'ANG']
const the = ({ id, name }: TeamWord) => `${LA.includes(id) ? 'la ' : LE.includes(id) ? 'le ' : LES.includes(id) ? 'les ' : L.includes(id) ? "l'" : ''}${name}`

const mode = ({ kind, pool, style }: Choices) => [
  { nation: 'Nations', club: 'Clubs' }[kind],
  { alltime: 'toutes époques', now: 'cette saison' }[pool],
  { open: 'facile', memory: 'boss', budget: 'budget' }[style],
].join(', ')

/** How it ended, inside a sentence. "éliminé" goes with ton sept. */
const ended = ({ finish, place = 0 }: Outcome) => finish === 'league' ? (place === 1 ? 'champions' : `${nth(place)} du championnat`) : {
  champion: 'champions du monde', silver: "médaille d'argent", bronze: 'médaille de bronze', fourth: '4e place',
  'quarter-final': 'éliminé en quart de finale', 'main-round': 'éliminé au tour principal', group: 'éliminé en poules',
}[finish]

/** How it ended, as a headline on its own. */
const finish = ({ finish: how, place = 0 }: Outcome) => how === 'league' ? (place === 1 ? 'Champions' : `${nth(place)} du championnat`) : {
  champion: 'Champions du monde', silver: "Médaille d'argent", bronze: 'Médaille de bronze', fourth: '4e place',
  'quarter-final': 'Éliminé en quart de finale', 'main-round': 'Éliminé au tour principal', group: 'Éliminé en poules',
}[how]

const stage: Record<Stage, string> = {
  group: 'Groupe', main: 'Tour principal', quarter: 'Quart de finale', semi: 'Demi-finale', bronze: 'Petite finale', final: 'Finale', league: 'Championnat',
}
const decidedBy = { 'extra-time': 'en prolongation', 'shoot-out': 'aux jets de 7\u00a0mètres' }

const stat: Record<StatKey, { short: string; long: string }> = {
  att: { short: 'Att', long: 'attaque' },
  ply: { short: 'Créa', long: 'création' },
  def: { short: 'Déf', long: 'défense' },
  spd: { short: 'Vit', long: 'vitesse' },
  sav: { short: 'Arrêts', long: 'arrêts' },
  // Goalkeepers have two numbers instead of four, so the whole word fits.
  out: { short: 'Relance', long: 'relance' },
}

/* ---- The notes on the result. en.ts says who a and b are and when a note appears. ----
 * They stand next to matches that have been played, so they say what a player is like and never what will happen:
 * "ne te sauvera pas un match serré" looks silly under a final won by one goal. */
const notes: NoteTexts = {
  'gk-wins': [(x) => `${x.a} te gagne des matchs à lui tout seul`],
  'gk-safe': [(x) => `${x.a} arrête ce qu'il doit arrêter, et même un peu plus`, (x) => `Quand il te faut un arrêt, ${x.a} est là`],
  'gk-outlet': [(x) => `${x.a} relance long, et ${x.b} file déjà au but`],
  'gk-hole': [(x) => `Avec ${x.a} dans les buts, tu es loin du compte`],
  'gk-short': [(x) => `${x.a} n'est pas du genre à te sauver un match`, (x) => `Face aux meilleures équipes, ${x.a} prend trop de buts`],

  'def-block': [(x) => `${x.a} et ${x.b} verrouillent le secteur central`, (x) => `Personne ne passe entre ${x.a} et ${x.b}`],
  'def-line': [() => 'Au centre de la défense, on ne fait pas de cadeau'],
  'def-boss': [(x) => `${x.a} est le patron de la défense`],
  'def-nobody': [() => 'Dans le secteur central, personne ne sait défendre'],
  'def-alone': [(x) => `${x.a} est bien seul au centre de la défense`],
  'def-thin': [() => 'Le secteur central tient, mais les grosses attaques trouvent la faille'],
  'def-leaks': [() => "Dès que le ballon circule vite, ta défense s'ouvre au centre"],

  // "sortir sur quelqu'un" is what a defender does to a shooter.
  'shot-both': [
    (x) => `${x.a} et ${x.b} marquent tous les deux de loin, et la défense ne sait plus sur qui sortir`,
    (x) => `Si la défense sort sur ${x.a}, c'est ${x.b} qui punit de l'autre côté`,
  ],
  'shot-star': [(x) => `Quand rien ne marche, donne le ballon à ${x.a}`],
  'shot-all': [() => 'Ça marque à tous les postes'],
  'shot-none': [() => "Personne ne fait peur de loin, alors les défenses t'attendent à 6\u00a0mètres"],
  'shot-side': [(x) => `Au tir de loin, tout repose sur ${x.a}, et les défenses le savent`],
  'shot-short': [() => 'Ton attaque connaît de longs passages à vide'],

  'play-boss': [(x) => `C'est ${x.a} qui donne le tempo`, (x) => `${x.a} a toujours une passe d'avance`],
  'play-line': [() => "Toute la base arrière sait faire jouer, le ballon ne s'arrête jamais", () => 'Trois meneurs de jeu sur la base arrière'],
  'play-scorer': [(x) => `${x.a} pense d'abord à tirer, et personne d'autre n'organise le jeu`],
  'play-nobody': [() => 'Personne ne mène le jeu en attaque'],
  // pris en individuelle: one defender does nothing but follow him.
  'play-alone': [(x) => `Si ${x.a} est pris en individuelle, ton attaque s'arrête`],

  'pace-wings': [(x) => `Avec ${x.a} et ${x.b}, chaque interception part en contre-attaque`, (x) => `Un ballon perdu en face, et ${x.a} ou ${x.b} est déjà parti`],
  'pace-line': [() => "Soixante minutes à ce rythme, peu d'équipes peuvent suivre"],
  'pace-slow': [() => 'À chaque ballon perdu, le repli est trop lent'],
  'pace-wing': [(x) => `${x.a} n'a pas les jambes pour finir les contre-attaques`],
  'wing-finish': [(x) => `${x.a} marque dans des angles impossibles`],
  'wing-waste': [(x) => `${x.a} gâche trop d'occasions à l'aile ${x.at === 'RW' ? 'droite' : 'gauche'}`],

  'pivot-both': [(x) => `${x.a} pèse autant en défense qu'en attaque`],
  // fixer: to keep a defender busy.
  'pivot-line': [(x) => `${x.a} fixe deux défenseurs sur la ligne des 6\u00a0mètres`],
  'pivot-quiet': [(x) => `Au poste de pivot, ${x.a} marque trop peu`],
  'pivot-swap': [(x) => `Dès qu'il faut défendre, ${x.a} doit laisser sa place`],

  together: [(x) => (x.era === 'now'
    ? `${x.a} et ${x.b} jouent déjà ensemble\u00a0: ${x.team.name}, ${eraLong.now}`
    : `${x.a} et ${x.b} ont porté le même maillot\u00a0: ${x.team.name}, ${eraLong[x.era]}`)],

  'all-world-class': [() => 'Sept postes, sept joueurs de classe mondiale'],
  balanced: [() => "Pas un seul point faible, et c'est rare"],
  'left-side': [(x) => `Avec ${x.a} et ${x.b}, tu as deux vrais gauchers à droite`],
  'hand-back': [(x) => `${x.a} est droitier, et au poste d'arrière droit, il perd de l'angle`],
  'hand-wing': [(x) => `${x.a} est droitier, et à l'aile droite, l'angle est vite fermé`],
  'out-many': [(x) => `${x.count} joueurs sur 7 ne sont pas à leur poste`],
  'out-one': [(x) => `${x.a} est ${pos[x.main]}, mais tu le fais jouer ${pos[x.at]}`],
  'squad-players': [() => 'Trop de joueurs de complément, pas assez de stars'],
  gap: [(x) => `Entre ${x.a} et ${x.b}, il y a un monde`],
  'thin-spot': [(x) => `C'est au poste ${ofPos[x.at]} que ton sept est le moins armé`],
  'best-player': [(x) => `Ton meilleur atout, c'est ${x.a}`],
  weakest: [(x) => `S'il y a un maillon faible, c'est ${x.a}`],
  'weakest-elite': [(x) => `Face aux tout meilleurs, ${x.a} peut souffrir`],

  'match-goals': [(x) => `Défaite ${x.them - x.us === 1 ? "d'un but" : 'de deux buts'} contre ${the(x.team)}`],
  'match-extra': [(x) => `Défaite en prolongation contre ${the(x.team)}`],
  'match-shootout': [(x) => `Défaite aux jets de 7\u00a0mètres contre ${the(x.team)}`],
  'match-draw': [(x) => `Seulement un nul contre ${the(x.team)}`],
  // The opponent can be a club here, so he stands on his own.
  'match-only': [(x) => `${x.team.name}, ${x.us}-${x.them}\u00a0: le seul match que tu n'as pas gagné`],
  'match-title': [(x) => `${x.team.name}, ${x.us}-${x.them}\u00a0: c'est là que le titre t'a échappé`],
}

const fr: Texts = {
  locale,

  title: {
    home: APP,
    draft: `Draft, ${APP}`,
    run: `Matchs, ${APP}`,
    result: `Résultat, ${APP}`,
    share: `Partager, ${APP}`,
    how: `Comment jouer, ${APP}`,
    about: `À propos, ${APP}`,
    privacy: `Confidentialité, ${APP}`,
    support: `Aide, ${APP}`,
  },
  description: 'Tire une équipe au sort, prends un joueur, remplis les sept postes. Ton sept de handball peut-il tout gagner\u202f?',

  back: "Retour à l'accueil",
  close: 'Fermer',
  sound: 'Son',

  record: ({ w, d, l, of = w + d + l }) => `${w}/${of}`,
  recordWord: '',
  goals: (us: number, them: number) => `${us}-${them}`,

  posName,
  posShort,
  era,
  stat,

  home: {
    ask: (record: string) => `Sauras-tu faire ${record}\u202f?`,
    lead: 'Tire sept équipes au sort, prends un joueur à chacune et vise le sans-faute.',
    language: 'Langue',
    languageFailed: 'Impossible de charger cette langue. Vérifie ta connexion et recharge la page.',

    kind: {
      legend: 'Compétition',
      nation: { label: 'Nations', hint: "Le Mondial 2027, 9 matchs jusqu'au titre" },
      club: { label: 'Clubs', hint: 'Une saison de championnat de 34 matchs' },
    },
    pool: {
      legend: 'Joueurs',
      alltime: { label: 'Toutes époques', hint: "De 2000 à aujourd'hui, et parfois des légendes" },
      now: { label: 'Cette saison', hint: 'À chaque tirage, un effectif de 2026/27' },
    },
    style: {
      legend: 'Style',
      open: { label: 'Facile', hint: 'Toutes les notes sont affichées' },
      memory: { label: 'Boss', hint: 'Rien que les noms et les postes, dans le désordre. Ta note tombe à la fin' },
      budget: { label: 'Budget', hint: (coins) => `Tu as ${n(coins, 'pièce')}, et les stars coûtent cher` },
    },

    start: 'Lancer la draft',
    resume: 'Reprendre la draft',
    progress: (round: number, choices: Choices) => `Tour ${round} sur 7. ${mode(choices)}`,
    startNew: 'Nouvelle draft',
    replace: {
      ask: (round: number) => `Tu en es au tour ${round}. Une nouvelle draft efface celle-ci.`,
      yes: 'En commencer une autre',
      no: 'Garder la mienne',
    },
    best: (o: Outcome) => `Ton record avec ces choix\u00a0: ${score(o)}, ${ended(o)}`,
    noBest: 'Pas encore de résultat avec ces choix',
    first: 'Sept joueurs, trois minutes environ',
    perfect: (o, next) => (next
      ? `Sans-faute\u00a0: ${o.w}/${o.w}. ${{ open: 'Il te reste le mode Facile', memory: 'Et maintenant en mode Boss\u202f?', budget: 'Et maintenant en mode Budget\u202f?' }[next]}`
      : `${o.w}/${o.w} dans les trois styles. Personne ne fait mieux`),
    last: 'Voir ton dernier résultat',

    more: 'Plus',
    how: 'Comment jouer',
    about: 'À propos',
  },

  daily: {
    title: 'Draft du jour',
    date: day,
    pitch: 'Les mêmes tirages pour tout le monde, une partie par jour',
    going: (round: number) => `Tu en es au tour ${round} sur 7`,
    done: (o: Outcome) => `C'est joué\u00a0: ${score(o)}, ${ended(o)}`,
    play: 'Jouer la draft du jour',
    resume: 'Reprendre',
    see: 'Voir ton résultat',
    heading: (iso: string) => `Draft du jour, ${day(iso)}`,
  },
  mode,

  draft: {
    round: (round: number) => `Tour ${round} sur 7`,
    daily: 'Draft du jour',
    memory: 'Mode Boss',
    coins: (coins: number) => n(coins, 'pièce'),
    keep: (coins: number) => `garde ${coins} pour la suite`,

    spin: 'Ce tirage',
    team: (team: TeamWord, when: EraWord) => `${team.name}, ${when === 'now' ? era.now : eraLong[when]}`,
    players: (team: TeamWord, when: EraWord) => (when === 'legends' ? `Joueurs de légende, ${team.name}` : `Joueurs, ${team.name}, ${eraLong[when]}`),
    legends: (team: TeamWord) => `Tirage rare\u00a0: ${team.name}, les légendes d'avant 2000. La ligne sous le nom te dit qui c'était.`,
    legendsMemory: (team: TeamWord) => `Tirage rare\u00a0: ${team.name}, les légendes d'avant 2000. Aucun indice. Tu les connais\u202f?`,

    newTeam: 'Autre équipe',
    newEra: 'Autre décennie',
    newLegends: 'Autres légendes',
    // The no-break space keeps "après 2000" together where the button is too narrow for one line.
    leaveLegends: "L'équipe après\u00a02000",
    left: (count: number) => `reste ${count}`,
    // Stands behind any of the four labels, so nothing in it agrees with them.
    nowhere: 'impossible ici',

    show: 'Afficher',
    all: 'Tous les postes',
    sort: 'Trier',
    sorts: {
      ovr: 'Par note', att: 'Par attaque', ply: 'Par création', def: 'Par défense', spd: 'Par vitesse', name: 'Par nom', price: 'Par prix',
    },

    nobody: (p?: Pos) => (p ? `Personne de disponible au poste ${ofPos[p]} pour l'instant` : 'Personne de disponible pour tes postes libres'),
    showAll: 'Voir tous les postes',
    blocked: {
      taken: 'Déjà dans ton sept', 'no-position': 'Aucun poste libre', 'too-expensive': 'Trop cher',
    } satisfies Record<NonNullable<PoolEntry['blocked']>, string>,

    hand: { L: 'Gaucher', R: 'Droitier' },
    cost: (points: number) => `${n(points, 'point')} de moins`,
    place: {
      GK: 'Placer dans les buts', LW: 'Placer ailier gauche', LB: 'Placer arrière gauche', CB: 'Placer demi-centre',
      RB: 'Placer arrière droit', RW: 'Placer ailier droit', PV: 'Placer pivot',
    } satisfies Record<Pos, string>,
    move: {
      GK: 'Replacer dans les buts', LW: 'Replacer ailier gauche', LB: 'Replacer arrière gauche', CB: 'Replacer demi-centre',
      RB: 'Replacer arrière droit', RW: 'Replacer ailier droit', PV: 'Replacer pivot',
    } satisfies Record<Pos, string>,
    canMove: 'Choisis son nouveau poste',
    cantMove: 'Aucun autre poste libre pour lui',

    spun: (round: number, team: TeamWord, when: EraWord) =>
      `Tour ${round} sur 7\u00a0: ${team.name}, ${when === 'legends' ? "les légendes d'avant 2000" : eraLong[when]}.`,
    selected: (name: string, open: Pos[]) => `${name} peut jouer ${f.or(open.map((p) => pos[p]))}.`,
    placed: (name: string, p: Pos) => `${name} placé ${atPos(p)}.`,
    complete: 'Ton sept est complet.',
    moved: (p: Pos) => `Replacé ${atPos(p)}.`,
    spotOpen: (p: Pos) => `${posName[p]}\u00a0: libre. Voir seulement les joueurs de ce poste`,
    spotTaken: (p: Pos, name: string, rating?: number) => `${posName[p]}\u00a0: ${name}${rating === undefined ? '' : `, ${rating}`}. Sélectionner pour le replacer`,
    spotPlace: (name: string, p: Pos) => `Placer ${name} ${atPos(p)}`,
  },

  player: ({ name, pos: all, as, legend, numbers, coins }: PlayerWords) =>
    [
      as ? `${posName[as.pos]}\u00a0: ${name}` : name,
      ...(as ? [`${as.team.name}, ${eraLong[as.era]}`] : all.map((p) => pos[p])),
      ...(legend ? [as ? legend.fact : `légende des ${eraLong[legend.decade]}, ${legend.fact}`] : []),
      ...(numbers ? [`note globale ${numbers.ovr}`, ...numbers.stats.map((s) => `${stat[s.key].long} ${s.value}`)] : []),
      ...(coins === undefined ? [] : [n(coins, 'pièce')]),
    ].join(', '),
  spot: (p: Pos, name: string | undefined, rating?: number) => `${posName[p]}\u00a0: ${name ?? 'libre'}${rating === undefined ? '' : `, ${rating}`}`,

  run: {
    heading: { nation: 'Mondial', club: 'Saison de championnat' },
    cup: 'Mondial 2027',
    play: { nation: 'Jouer le Mondial', club: 'Jouer la saison' },
    match: (now: number, total: number) => `Match ${now} sur ${total}`,
    skip: 'Passer',
    see: 'Voir ton résultat',
    seeScore: 'Voir les notes',
  },

  stage,
  decidedBy,
  matchAloud: (m: MatchWords) =>
    `${stage[m.stage]}${m.home === undefined ? '' : m.home ? ', à domicile' : ", à l'extérieur"}, ${m.opponent.name}, ${{ W: 'victoire', D: 'match nul', L: 'défaite' }[m.result]} ${m.us}-${m.them}${m.decidedBy ? ` ${decidedBy[m.decidedBy]}` : ''}`,

  result: {
    finish,
    draws: (count: number) => n(count, 'nul'),
    headline: (o: Outcome) => `${finish(o)}${o.d ? `, ${n(o.d, 'nul')}` : ''}`,
    recordAloud: inWords,
    aloud: (o: Outcome) => `${o.perfect ? `${perfect}. ` : ''}${inWords(o)}. ${finish(o)}.`,
    newBest: 'Nouveau record',
    perfect,
    grade: (grade: Grade, ovr: number) => `Mention ${grade}, note de l'équipe ${ovr}`,

    lines: 'Ton équipe en chiffres',
    line: {
      goalkeeping: 'Gardien', defence: 'Défense', attack: 'Attaque', playmaking: 'Création', pace: 'Vitesse',
    } satisfies Record<LineKey, string>,
    wonIt: 'Les clés du titre',
    worked: 'Ce qui a marché',
    cost: 'Ce qui a coincé',
    close: "Là où c'était serré",
    picky: 'Pour chipoter un peu',
    seven: 'Ton sept',
    as: (p: Pos, team: TeamWord, when?: EraWord) => `${posShort[p]}, ${team.name}${when ? `, ${era[when]}` : ''}`,
    matches: 'Matchs',
    sides: { home: { short: 'D', long: 'Domicile' }, away: { short: 'E', long: 'Extérieur' } },

    tables: 'Classements',
    table: { group: (id: string) => `Groupe ${id}`, main: (id: string) => `Tour principal, groupe ${id}`, league: (_id: string) => 'Classement final' },
    columns: {
      place: { short: 'Pl', long: 'Place' },
      team: 'Équipe',
      played: { short: 'J', long: 'Matchs joués' },
      w: { short: 'V', long: 'Victoires' },
      d: { short: 'N', long: 'Nuls' },
      l: { short: 'D', long: 'Défaites' },
      diff: { short: '+/-', long: 'Différence de buts' },
      pts: { short: 'Pts', long: 'Points' },
    },
    points: ({ pts }) => `${pts}`,

    change: 'Changer de mode',
    share: 'Partager',
    again: 'Rejouer',
    another: 'Nouvelle draft',
    // Two lines on a phone. The no-break space keeps "la draft" together.
    resume: 'Reprendre la\u00a0draft',
  },

  share: {
    title: 'Partage ton sept',
    alt: 'Ton sept sur le terrain, avec le bilan et la mention',
    copy: 'Copier le texte',
    copied: 'Texte copié',
    copyBlocked: 'Impossible de copier ici. Sélectionne le texte à la place',
    save: "Enregistrer l'image",
    saved: 'Image enregistrée',
    copyImage: "Copier l'image",
    imageCopied: 'Image copiée',
    dare: { perfect: "Et toi, tu y arrives\u202f?", beat: 'Qui dit mieux\u202f?', better: 'Tu fais mieux\u202f?' },
    first: (o: ShareWords) => `${APP}${o.daily ? `, draft du jour, ${date(o.daily)}` : ''}\u00a0: ${score(o)}, ${ended(o)}`,
    last: (o: ShareWords) => `Mention ${o.grade}, avec ${o.star} en chef de file${o.style === 'memory' ? ". En mode Boss, rien qu'avec les noms" : ''}`,
  },

  broken: {
    title: 'Ça passe au-dessus du but',
    text: "Quelque chose cloche dans ta partie enregistrée, et l'appli ne peut pas continuer. Repartir de zéro efface tes drafts et tes résultats sur cet appareil.",
    fresh: 'Repartir de zéro',
    again: "Réessayer d'abord",
  },

  how: {
    title: 'Comment jouer',
    draft: 'La draft',
    step1: 'À chaque tour, une équipe est tirée au sort pour toi. «\u00a0Toutes époques\u00a0» y ajoute une décennie, par exemple la Suède des années 2000.',
    step2: "Prends un joueur de cette équipe et place-le à un poste libre où il peut jouer. Le premier poste de sa liste est son meilleur. Partout ailleurs, il perd 2 points.",
    step3: "Au septième joueur, la draft est finie. D'ici là, tu peux replacer un joueur à un autre poste libre qu'il connaît.",
    rerolls: "L'équipe ne te plaît pas\u202f? Avec «\u00a0Toutes époques\u00a0», tu peux changer une fois d'équipe et une fois de décennie par partie. Avec «\u00a0Cette saison\u00a0», tu peux changer deux fois d'équipe.",

    legends: 'Les légendes',
    legends1: "«\u00a0Toutes époques\u00a0» va de 2000 à aujourd'hui. Mais environ une fois sur huit, le tirage tombe sur des légendes\u00a0: les grands noms d'une même équipe avant 2000. Pas besoin de les connaître. Sous chaque nom, une ligne te dit qui c'était, sauf en mode Boss.",
    legends2: "Tu veux quelqu'un d'autre\u202f? «\u00a0Autres légendes\u00a0» te donne celles d'une autre équipe. «\u00a0L'équipe après\u00a02000\u00a0» quitte les légendes et te donne la même équipe dans une de ses décennies depuis 2000, si elle en a une.",

    good: 'Ce qui fait un bon sept',
    good1: "C'est le gardien qui compte le plus, puis le demi-centre. Mais sept buteurs qui ne savent pas défendre vont rarement au bout. Ton sept est noté sur le gardien, la défense, l'attaque, la création et la vitesse, et une seule mauvaise note tire toute l'équipe vers le bas.",
    good2: "Deux joueurs de la même équipe et de la même décennie s'aident un peu. Côté droit, un droitier perd de l'angle, alors cherche plutôt des gauchers.",

    matches: 'Les matchs',
    matches1: "Les nations jouent le Mondial 2027, avec le vrai tirage au sort. Tu prends la place de l'équipe la plus faible d'un des groupes. Le sans-faute, c'est 9/9\u00a0: neuf victoires en neuf matchs, et le titre au bout.",
    matches2: "Les clubs jouent une saison de championnat contre 17 des meilleurs clubs d'aujourd'hui, à domicile et à l'extérieur. Là, le sans-faute, c'est 34/34. Le THW Kiel l'a fait en Bundesliga en 2011/12.",
    matches3: "Les scores tombent un par un. Touche l'écran pour aller plus vite, ou passe directement à ton résultat.",

    styles: 'Trois façons de jouer',
    open: 'Tu vois toutes les notes.',
    memory: "Tu ne vois que les noms et les postes, dans le désordre\u00a0: pas de notes, pas de bras de tir, et rien sur les légendes. À la fin, les notes se dévoilent une par une, en commençant par la plus basse, puis ta mention tombe.",
    budget: (coins) => `Tu as ${n(coins, 'pièce')} pour sept joueurs. Le jeu t'en fait toujours garder assez pour finir ton équipe.`,

    daily: 'La draft du jour',
    daily1: "Une fois par jour, tout le monde a les mêmes tirages\u00a0: nations, toutes époques, notes affichées. Tu n'as droit qu'à une partie, alors compare avec tes amis. Vos derniers tirages peuvent être différents, car le jeu saute une équipe qui n'a personne pour tes postes libres.",
  },

  about: {
    title: 'À propos',
    opinion: "Les notes, c'est notre avis",
    opinion1: "Personne ne peut prouver ce qu'un gardien de 2004 ferait face aux ailiers d'aujourd'hui. Chaque note vaut pour une équipe et une décennie précises. Elle a été établie avec l'aide de l'IA, à partir des titres, des distinctions et des buts. Pas d'accord\u202f? Tant mieux, ça fait partie du plaisir.",
    unofficial: 'Non officiel',
    unofficial1: `${APP} est un jeu de fans. Il n'est lié à aucune fédération, aucun club ni aucun joueur, et aucun d'eux ne l'a approuvé. Les noms servent à dire qui a joué où.`,
    sources: "D'où viennent les infos",
    sources1: 'Les noms, les équipes, les années, les postes et les palmarès viennent surtout de Wikidata et de Wikipédia, et parfois des sites de fédérations, de clubs ou de journaux. Nous avons vérifié chaque palmarès une deuxième fois sur une page web, le plus souvent sur Wikipédia. Il peut donc rester des erreurs. Les notes sont de nous.',
    free: 'Gratuit et sans pub',
    free1: "Il n'y a rien à acheter, et pas de pub.",
    privacy: 'Tes données',
    privacy1: "Rien n'est collecté. Pas de compte, pas de pistage. Tes drafts, tes résultats et tes réglages restent sur cet appareil, et ils disparaissent si tu effaces les données de l'appli.",
    privacyLink: 'Confidentialité',
    supportLink: 'Aide et contact',
    pageFailed: 'Impossible de charger le texte. Vérifie ta connexion et recharge la page, ou ouvre-le sur sa propre page\u00a0:',
    fonts: 'Polices',
    fonts1: 'Anybody, Familjen Grotesk, Noto Sans JP, Noto Sans KR, Noto Sans HK et Noto Sans SC, toutes sous licence SIL Open Font License.',
    flags: 'Drapeaux',
    flags1: 'Les emblèmes des drapeaux viennent de country-flag-icons (© 2020 @catamphetamine) et de flag-icons (© 2013 Panayiotis Lipiridis), tous les deux sous licence MIT.',
    licences: 'Texte complet des licences',
    licencesFailed: 'Impossible de charger les licences. Vérifie ta connexion et recharge la page.',
  },

  notes,
}

export default fr
