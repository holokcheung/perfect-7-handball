/*
 * Every word the player sees, in English. This file also defines the type of the other languages: a text that is
 * missing in one of the other languages is a type error.
 *
 * For translators
 * - Write what a handball fan would say, not what the English says word for word. German uses du, French uses tu.
 * - A text with names or numbers in it is a function. Everything inside it is yours: word order, plurals, cases, articles.
 *   The small helpers above the catalogue belong to this language only. Change them, drop them or add your own.
 * - A team comes with its id (`team.id`, see data/teams.json), so you can keep a list of articles: "für die Schweiz", "pour le Danemark".
 *   Team names and player facts are translated in src/data/<language>.json, not here.
 * - "Room" in a comment is what fits on a small phone. Longer text usually wraps, but it won't look good.
 *   In a long word, \u00AD marks where it may break: 'National\u00ADmannschaften'.
 * - Sentence case, no full stop on single labels, and no exclamation marks.
 * - `locale` decides how dates, lists and sorting work.
 */
import type { Grade, LineKey, Pos, PoolEntry, Stage, Style } from '../engine/types'
import { APP } from './app'
import { formats } from './format'
import type { Choices, EraWord, MatchWords, NoteTexts, Outcome, PlayerWords, PointsWords, ShareWords, StatKey, Tally, TeamWord } from './types'

const locale = 'en-GB'
const f = formats(locale)

/* ---- Helpers for this language only ---- */

const n = (count: number, one: string, many = one + 's') => `${count} ${count === 1 ? one : many}`

const perfect = 'A perfect seven'
/** "8 wins, 1 draw and 1 loss" */
const inWords = ({ w, d, l }: Outcome) => f.and([n(w, 'win'), ...(d ? [n(d, 'draw')] : []), n(l, 'loss', 'losses')])

const nth = (place: number) => {
  const tens = place % 100
  const end = tens > 10 && tens < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][place % 10] ?? 'th'
  return `${place}${end}`
}

/** Position names on their own: under the empty spots on the court and in a menu. Room: 14 letters. */
const posName: Record<Pos, string> = {
  GK: 'Goalkeeper', LW: 'Left wing', LB: 'Left back', CB: 'Centre back', RB: 'Right back', RW: 'Right wing', PV: 'Pivot',
}
/** The same on the round spots and in the player list. Room: 3 letters, 2 look best. */
const posShort: Record<Pos, string> = { GK: 'GK', LW: 'LW', LB: 'LB', CB: 'CB', RB: 'RB', RW: 'RW', PV: 'PV' }
/** The same inside a sentence. */
const pos: Record<Pos, string> = {
  GK: 'goalkeeper', LW: 'left wing', LB: 'left back', CB: 'centre back', RB: 'right back', RW: 'right wing', PV: 'pivot',
}
/** "at left back", but "in goal". */
const atPos = (p: Pos) => (p === 'GK' ? 'in goal' : `at ${pos[p]}`)

/** The name of a team inside a sentence: "the Soviet Union", but "Sweden". */
const the = (team: TeamWord) => `${['URS', 'NED', 'FRO', 'USA'].includes(team.id) ? 'the ' : ''}${team.name}`

/** Decades as a label next to a team, room 8 letters. `now` is this season's squad, `legends` are greats from before 2000. */
const era: Record<EraWord, string> = {
  '1970s': '1970s', '1980s': '1980s', '1990s': '1990s', '2000s': '2000s', '2010s': '2010s', '2020s': '2020s', now: '2026/27', legends: 'Legends',
}

/** The three choices from the home screen in one line, for example at the bottom of the share picture. Room: 42 letters. */
const mode = ({ kind, pool, style }: Choices) => [
  { nation: 'National teams', club: 'Clubs' }[kind],
  { alltime: 'all time', now: "today's squads" }[pool],
  { open: 'easy', memory: 'real baller', budget: 'budget' }[style],
].join(', ')

/** "8-0 with 1 draw" */
const score = ({ w, d, l }: Outcome) => `${w}-${l}${d ? ` with ${n(d, 'draw')}` : ''}`

/** How it ended, inside a sentence. */
const ended = ({ finish, place = 0 }: Outcome) => finish === 'league' ? (place === 1 ? 'league champions' : `${nth(place)} in the league`) : {
  champion: 'world champions', silver: 'silver medal', bronze: 'bronze medal', fourth: 'fourth place',
  'quarter-final': 'out in the quarter-final', 'main-round': 'out in the main round', group: 'out in the group stage',
}[finish]

/** How it ended, as a headline on its own. */
const finish = ({ finish: how, place = 0 }: Outcome) => how === 'league' ? (place === 1 ? 'League champions' : `${nth(place)} in the league`) : {
  champion: 'World champions', silver: 'Silver medal', bronze: 'Bronze medal', fourth: 'Fourth place',
  'quarter-final': 'Out in the quarter-final', 'main-round': 'Out in the main round', group: 'Out in the group stage',
}[how]

const stage: Record<Stage, string> = {
  group: 'Group', main: 'Main round', quarter: 'Quarter-final', semi: 'Semi-final', bronze: 'Bronze match', final: 'Final', league: 'League',
}
const decidedBy = { 'extra-time': 'after extra time', 'shoot-out': 'after a shoot-out' }

const stat: Record<StatKey, { short: string; long: string }> = {
  // `short` stands under a number in the player list. Room: 6 letters.
  att: { short: 'Attack', long: 'attack' },
  ply: { short: 'Play', long: 'playmaking' },
  def: { short: 'Def', long: 'defence' },
  spd: { short: 'Pace', long: 'pace' },
  sav: { short: 'Saves', long: 'saves' },
  // Long passes that start fast breaks.
  out: { short: 'Outlet', long: 'outlet' },
}

/* ---- The notes on the result: what won it and what cost you. One sentence each, no full stop. ----
 * `x.a` and `x.b` are surnames, who they are stands above each group. Two sentences in a row are two ways to say
 * the same thing. You may write one or two for any note, but one is enough only where one wording doesn't get boring. */
const notes: NoteTexts = {
  // a: the goalkeeper
  'gk-wins': [(x) => `${x.a} wins you matches on his own`],
  'gk-safe': [(x) => `${x.a} saves the ones he should and a few he shouldn't`, (x) => `${x.a} gives you a save when you need one`],
  // a: the goalkeeper, b: the faster of the two wings
  'gk-outlet': [(x) => `One long pass from ${x.a} and ${x.b} is away`],
  'gk-hole': [(x) => `You need far more in goal than ${x.a} can give you`],
  'gk-short': [(x) => `${x.a} won't steal a close match for you`, (x) => `The best teams will score too easily past ${x.a}`],

  // Defence. "The middle" is the middle block of a 6-0: backs and pivot. a: the best defender, b: the second best
  'def-block': [(x) => `${x.a} and ${x.b} shut the middle`, (x) => `Nobody walks past ${x.a} and ${x.b}`],
  'def-line': [() => 'The middle block gives nothing away cheaply'],
  'def-boss': [(x) => `${x.a} runs the defence`],
  'def-nobody': [() => 'Nobody in the middle can defend'],
  'def-alone': [(x) => `${x.a} is defending the middle alone`],
  'def-thin': [() => 'The middle holds, but a top attack will find the gaps'],
  'def-leaks': [() => 'The middle opens up as soon as the ball moves fast'],

  // Shooting from nine metres. a: left back, b: right back
  'shot-both': [(x) => `${x.a} and ${x.b} both score from nine metres, so nobody can cheat to one side`, (x) => `Close down ${x.a}, and ${x.b} scores from the other side`],
  // a: the better shooter of the two
  'shot-star': [(x) => `When nothing works, give it to ${x.a}`],
  'shot-all': [() => 'Goals from every position'],
  'shot-none': [() => 'No threat from nine metres, so defences sit deep and wait'],
  // a: the only one of the two who can shoot. x.at says where he plays, left back (LB) or right back (RB)
  'shot-side': [(x) => `All the shooting is on ${x.a}'s side, and defences will see it`],
  'shot-short': [() => 'There will be long spells without a goal'],

  // a: the centre back
  'play-boss': [(x) => `${x.a} decides how fast this team plays`, (x) => `${x.a} sees the pass before the defence does`],
  'play-line': [() => 'The whole back line can pass, so the ball never stops', () => 'Three playmakers across the back line'],
  'play-scorer': [(x) => `${x.a} shoots first, and nobody else sets up the attack`],
  'play-nobody': [() => 'Nobody is running the attack'],
  'play-alone': [(x) => `If they mark ${x.a} out of the game, your attack stops`],

  // a: left wing, b: right wing
  'pace-wings': [(x) => `${x.a} and ${x.b} turn every steal into a fast break`, (x) => `One steal, and ${x.a} or ${x.b} is already gone`],
  'pace-line': [() => 'Few teams can run with this one for sixty minutes'],
  'pace-slow': [() => 'Lose the ball and this team is slow getting back'],
  // a: a wing. x.at says which one, 'LW' or 'RW'
  'pace-wing': [(x) => `${x.a} is too slow to finish fast breaks`],
  'wing-finish': [(x) => `${x.a} scores from angles that aren't there`],
  'wing-waste': [(x) => `${x.a} will waste chances on the ${pos[x.at]}`],

  // a: the pivot
  'pivot-both': [(x) => `${x.a} is as good in defence as he is on the line`],
  'pivot-line': [(x) => `${x.a} ties up two defenders on the six-metre line`],
  'pivot-quiet': [(x) => `${x.a} won't get you many goals from the line`],
  'pivot-swap': [(x) => `${x.a} has to come off every time you defend`],

  // a and b both have a card for x.team in x.era, a decade or 'now'. For a decade, don't say that they played together:
  // one may have left before the other came. For 'now' they really are team-mates.
  together: [(x) => (x.era === 'now' ? `${x.a} and ${x.b} play together for ${the(x.team)}` : `${x.a} and ${x.b} both played for ${the(x.team)} in the ${x.era}`)],

  'all-world-class': [() => 'World class in all seven positions'],
  balanced: [() => "No weak spot anywhere, and that's rare"],
  // a: right back, b: right wing. Left-handers belong on the right side
  'left-side': [(x) => `${x.a} and ${x.b} give you a proper left-handed right side`],
  // a: the right back
  'hand-back': [(x) => `${x.a} is right-handed, and that closes his angle from right back`],
  // a: the right wing
  'hand-wing': [(x) => `${x.a} is right-handed, and that's a tight angle from the right wing`],
  // x.count is 3 to 7
  'out-many': [(x) => `${x.count} of your seven are out of position`],
  // a: the only or first player out of position. x.at is where he plays here, x.main is his own position
  'out-one': [(x) => `${x.a} plays ${pos[x.at]} here instead of ${pos[x.main]}`],
  'squad-players': [() => 'Too many squad players and not enough stars'],
  // a: the best of the seven, b: the weakest
  gap: [(x) => `It's a long way down from ${x.a} to ${x.b}`],
  // Said instead of any reproach to a player rated 72 or less, often an amateur. Only his position, x.at. Never name him here
  'thin-spot': [(x) => `This seven is thinnest ${x.at === 'LW' || x.at === 'RW' ? `on the ${pos[x.at]}` : atPos(x.at)}`],
  // a: the best of the seven
  'best-player': [(x) => `${x.a} is the best thing about this seven`],
  // a: the weakest of the seven
  weakest: [(x) => `${x.a} is the one opponents will go after`],
  // The same, but he is very good too
  'weakest-elite': [(x) => `Against the very best, ${x.a} is where it could go wrong`],

  // One match of this run. x.team is the opponent, x.us and x.them the score. The first four only come up after a World Championship.
  // Lost by one goal or by two
  'match-goals': [(x) => `${x.them - x.us === 1 ? 'One goal' : 'Two goals'} short against ${the(x.team)}`],
  'match-extra': [(x) => `Lost to ${the(x.team)} after extra time`],
  'match-shootout': [(x) => `Lost the shoot-out against ${the(x.team)}`],
  'match-draw': [(x) => `Only a draw against ${the(x.team)}`],
  // A draw or a defeat. All others were won, and so was the title
  'match-only': [(x) => `The ${x.us}-${x.them} against ${the(x.team)} was the only match you didn't win`],
  // Clubs only, a draw or a narrow defeat. With a win you would have been champions
  'match-title': [(x) => `The ${x.us}-${x.them} against ${the(x.team)} cost you the title`],
}

const en = {
  locale,

  /** Browser tab and what a screen reader says first on each screen. */
  title: {
    home: APP,
    draft: `Draft, ${APP}`,
    run: `Matches, ${APP}`,
    result: `Result, ${APP}`,
    share: `Share, ${APP}`,
    how: `How to play, ${APP}`,
    about: `About ${APP}`,
    privacy: `Privacy policy, ${APP}`,
    support: `Support, ${APP}`,
  },
  /** For search engines and link previews. About 100 letters. */
  description: 'Spin a team, pick a player, fill all seven positions. Can your handball seven win every match?',

  /** Label of the arrow button at the top left. Only screen readers. */
  back: 'Back to start',
  /** Label of the cross on a sheet, and a small button. */
  close: 'Close',
  /** The name of the button that turns the sound effects on and off, for screen readers. They add whether it is on. */
  sound: 'Sound',

  /** Wins and losses, set very large. The perfect one is nine wins or 34, the longest have two digits on both sides. Room: 5 characters. */
  record: ({ w, l }: Tally) => `${w}-${l}`,
  /** A small word next to it, where people would take the bare figure for a score: "8:0 Siege". May be empty. Room: 7 letters. */
  recordWord: '',
  /** The score of one match, yours first. */
  goals: (us: number, them: number) => `${us}-${them}`,

  // These four stand at the top of this file.
  posName,
  posShort,
  era,
  stat,

  home: {
    /**
     * The big question. It has to contain the record exactly once, 9-0 or 34-0 here. The app sets what comes before it small,
     * the record huge, and what comes after it small again. Room before the record: 18 letters.
     */
    ask: (record: string) => `Can you go ${record}?`,
    /** Under the question. Room: two lines, 75 letters. */
    lead: 'Spin seven teams, take one player from each, then play to win it all.',
    /** Label of the language menu. Only screen readers. */
    language: 'Language',
    languageFailed: "That language didn't load. Check your connection and reload the page.",

    /*
     * Three rows of buttons. `legend` is only for screen readers. The labels stand side by side, so they are short: room 14 letters
     * where there are two in a row, 9 where there are three. One hint below the rows explains the last choice. Room: 48 letters for one line.
     */
    kind: {
      legend: 'Competition',
      nation: { label: 'National teams', hint: 'Nine matches to win the 2027 World Championship' },
      club: { label: 'Clubs', hint: 'A league season, 34 matches home and away' },
    },
    pool: {
      legend: 'Players',
      // 'Legends' are great players from before 2000. They turn up now and then, and only here.
      alltime: { label: 'All time', hint: 'A team and a decade since 2000, or its legends' },
      now: { label: "Today's squads", hint: 'Every spin is a team as it is this season' },
    },
    style: {
      legend: 'Style',
      // 'open' is the easy version, 'memory' the one for people who know their players: a name, his positions and nothing else.
      open: { label: 'Easy', hint: 'You see every rating while you pick' },
      memory: { label: 'Real Baller', hint: 'Only names and positions, in random order. Your score comes at the end' },
      budget: { label: 'Budget', hint: (coins: number) => `You have ${n(coins, 'coin')}, and stars cost a lot` },
    },

    /** The big button. Room: 20 letters. */
    start: 'Start draft',
    /** The big button while a draft is half done. */
    resume: 'Continue draft',
    /** Under the button: "Round 3 of 7. National teams, all time, easy" */
    progress: (round: number, choices: Choices) => `Round ${round} of 7. ${mode(choices)}`,
    /** Smaller button. It throws the half-done draft away. */
    startNew: 'Start a new draft',
    /** Asked first when there are players in it. */
    replace: {
      ask: (round: number) => `You are in round ${round}. A new draft deletes that one.`,
      yes: 'Start a new one',
      no: 'Keep my draft',
    },
    /** "Your best with these choices: 8-0 with 1 draw, silver medal" */
    best: (o: Outcome) => `Your best with these choices: ${score(o)}, ${ended(o)}`,
    noBest: 'No result with these choices yet',
    /** The very first time instead of that. */
    first: 'Seven picks, about three minutes',
    /** After a perfect record: what is left to do. `next` is a style without one, nothing when all three have it. The easy one comes last. */
    perfect: (o: Tally, next?: Style) => (next
      ? `You went ${o.w}-${o.l}. Now ${{ open: 'tick off Easy too', memory: 'do it in Real Baller', budget: 'do it in Budget' }[next]}`
      : `You went ${o.w}-${o.l} in all three styles. Nobody can do more`),
    /** Small button, once a game is finished. */
    last: 'See your last result',

    /** Links at the bottom. `more` is only for screen readers. */
    more: 'More',
    how: 'How to play',
    about: 'About',
  },

  daily: {
    title: 'Daily draw',
    /** On its own line: "Wednesday 13 January". The app makes the first letter big. */
    date: (iso: string) => f.day(iso),
    pitch: 'The same spins for everyone, one go a day',
    going: (round: number) => `You are in round ${round} of 7`,
    /** "Done: 8-0 with 1 draw, silver medal" */
    done: (o: Outcome) => `Done: ${score(o)}, ${ended(o)}`,
    play: "Play today's draw",
    resume: 'Continue',
    see: 'See result',
    /** At the top of the result and at the bottom of the share picture. */
    heading: (iso: string) => `Daily draw, ${f.day(iso)}`,
  },
  mode,

  draft: {
    /** Heading. Room: 16 letters. */
    round: (round: number) => `Round ${round} of 7`,
    /** Top right in the daily draw, in Real Baller, and the coins in Budget. Room: 14 letters. */
    daily: 'Daily draw',
    memory: 'Real Baller',
    coins: (coins: number) => n(coins, 'coin'),
    /** Under the coins: what has to stay for the positions that are still open. Room: 24 letters. */
    keep: (coins: number) => `keep ${coins} for the rest`,

    /** Screen reader name of the strip with team and decade. */
    spin: 'This spin',
    /** The strip that runs along the 9-metre line, and the name of the player list: "Sweden 2010s", "Sweden Legends" */
    team: (team: TeamWord, when: EraWord) => `${team.name} ${era[when]}`,
    players: (team: TeamWord, when: EraWord) => (when === 'legends' ? `Players, legends of ${the(team)}` : `Players, ${team.name} ${era[when]}`),
    /**
     * Above the list when the wheel stops on legends, which happens about once in eight spins. Most people don't know these players.
     * It says what happened, and that the line under each name tells them who he was. Room: two lines, 95 letters.
     * Not in Real Baller, which has no such lines.
     */
    legends: (team: TeamWord) => `A rare one: the greats of ${the(team)}, from before 2000. The lines below say who they were.`,
    /** The same in Real Baller, where nothing says who they were. Room: 95 letters. */
    legendsMemory: (team: TeamWord) => `A rare one: the greats of ${the(team)}, from before 2000. No hints. Do you know them?`,

    /*
     * Two buttons side by side that change the spin. The count stands after the label. Room for the first two: 16 letters.
     * On a legend spin they do something else, so they say something else, with the count on a line below. Room: 20 letters.
     */
    newTeam: 'New team',
    newEra: 'New decade',
    /** Legends again, but of another team. */
    newLegends: "New team's legends",
    /** Leaves the legends for a normal squad of the same team, from one of its decades since 2000. */
    leaveLegends: 'Same team since 2000',
    left: (count: number) => `${count} left`,
    /** Instead of the count, when the wheel has nowhere else to go. */
    nowhere: 'none to change to',

    /** Two menus above the list. The labels are only for screen readers. */
    show: 'Show',
    all: 'All positions',
    sort: 'Sort by',
    /** Room: 18 letters. */
    sorts: {
      ovr: 'Best overall', att: 'Best attack', ply: 'Best playmaking', def: 'Best defence', spd: 'Best pace', name: 'Name', price: 'Most coins',
    },

    /** The list is empty. Without a position nobody on this team fits anywhere that is still open. */
    nobody: (p?: Pos) => `Nobody here fits ${p ? pos[p] : 'an open position'} right now`,
    showAll: 'Show all positions',
    /** Why a player can't be picked. Stands after his positions, in small print. Room: 24 letters. */
    blocked: {
      taken: 'Already in your seven', 'no-position': 'No open position', 'too-expensive': 'Costs too much',
    } satisfies Record<NonNullable<PoolEntry['blocked']>, string>,

    /** Under the name of the player you selected. */
    hand: { L: 'Left-handed', R: 'Right-handed' },
    /** Buttons for the selected player, up to three side by side. Room: 21 letters, on two lines if need be. */
    place: {
      GK: 'Place in goal', LW: 'Place at left wing', LB: 'Place at left back', CB: 'Place at centre back',
      RB: 'Place at right back', RW: 'Place at right wing', PV: 'Place at pivot',
    } satisfies Record<Pos, string>,
    /** On those buttons, below: what it costs him to play out of position. Room: 14 letters. */
    cost: (points: number) => `${n(points, 'point')} less`,
    /** Buttons for a player who is on the court already. */
    move: {
      GK: 'Move to goal', LW: 'Move to left wing', LB: 'Move to left back', CB: 'Move to centre back',
      RB: 'Move to right back', RW: 'Move to right wing', PV: 'Move to pivot',
    } satisfies Record<Pos, string>,
    /** Next to his name, when you tap a player on the court. */
    canMove: 'Choose his new position',
    cantMove: 'No other open position for him',

    /* From here on only screen readers, as full sentences where something has just happened. */
    spun: (round: number, team: TeamWord, when: EraWord) =>
      when === 'legends' ? `Round ${round} of 7: legends of ${the(team)}, from before 2000.` : `Round ${round} of 7: ${team.name}, ${era[when]}.`,
    selected: (name: string, open: Pos[]) => `${name} can play ${f.or(open.map((p) => pos[p]))}.`,
    placed: (name: string, p: Pos) => `${name} placed ${atPos(p)}.`,
    complete: 'Your seven is complete.',
    moved: (p: Pos) => `Moved to ${p === 'GK' ? 'goal' : pos[p]}.`,
    /** Labels of the seven spots on the court. */
    spotOpen: (p: Pos) => `${posName[p]}: open. Show only players who fit`,
    spotTaken: (p: Pos, name: string, rating?: number) => `${posName[p]}: ${name}${rating === undefined ? '' : `, ${rating}`}. Select to move him`,
    spotPlace: (name: string, p: Pos) => `Place ${name} ${atPos(p)}`,
  },

  /** Screen readers: one player with everything the list shows about him. */
  player: ({ name, pos: all, as, legend, numbers, coins }: PlayerWords) =>
    [
      as ? `${posName[as.pos]}: ${name}` : name,
      ...(as ? [`${as.team.name} ${era[as.era]}`] : all.map((p) => pos[p])),
      ...(legend ? [as ? legend.fact : `legend of the ${legend.decade}, ${legend.fact}`] : []),
      ...(numbers ? [`overall ${numbers.ovr}`, ...numbers.stats.map((s) => `${stat[s.key].long} ${s.value}`)] : []),
      ...(coins === undefined ? [] : [n(coins, 'coin')]),
    ].join(', '),
  /** Screen readers: one spot on the finished court. */
  spot: (p: Pos, name: string | undefined, rating?: number) => `${posName[p]}: ${name ?? 'open'}${rating === undefined ? '' : `, ${rating}`}`,

  run: {
    /** Heading. Only screen readers. */
    heading: { nation: 'World Championship', club: 'League season' },
    /** Under the record while the matches come in. Room: 26 letters. */
    cup: 'World Championship 2027',
    match: (now: number, total: number) => `Match ${now} of ${total}`,
    /** The big button under the finished seven. The matches start when you tap it. Room: 27 letters. */
    play: { nation: 'Play the World Championship', club: 'Play the season' },
    /** Jumps over the matches that are still to come. */
    skip: 'Skip',
    /** The big button when they are over. Room: 20 letters. */
    see: 'See your result',
    /** The same after a Real Baller draft, because that is where the ratings turn over. */
    seeScore: 'See your score',
  },

  /** Rounds of the competition, in front of each match. Room: 14 letters. */
  stage,
  /** Small print behind an opponent. */
  decidedBy,
  /** Screen readers: "Semi-final, Denmark, won 31-30 after extra time" */
  matchAloud: (m: MatchWords) =>
    `${stage[m.stage]}${m.home === undefined ? '' : m.home ? ', home' : ', away'}, ${m.opponent.name}, ${{ W: 'won', D: 'drew', L: 'lost' }[m.result]} ${m.us}-${m.them}${m.decidedBy ? ` ${decidedBy[m.decidedBy]}` : ''}`,

  result: {
    /** Big line under the record. Room: 26 letters. */
    finish,
    /** Above it when you won every match. Room: 22 letters. */
    perfect,
    /** Next to it, in lighter type. The record itself only counts wins and losses. */
    draws: (count: number) => n(count, 'draw'),
    /** Both in one line, on the share picture: "Silver medal, 1 draw" */
    headline: (o: Outcome) => `${finish(o)}${o.d ? `, ${n(o.d, 'draw')}` : ''}`,
    /** Screen readers: "8 wins, 1 draw and 1 loss" */
    recordAloud: inWords,
    /** Screen readers, once the last match is in: "A perfect seven. 9 wins and 0 losses. World champions." */
    aloud: (o: Outcome) => `${o.perfect ? `${perfect}. ` : ''}${inWords(o)}. ${finish(o)}.`,
    /** The best result so far with these choices. */
    newBest: 'New best',
    /** Screen readers. Grades are S, A+, A, B+, B, C+, C, D in every language. */
    grade: (grade: Grade, ovr: number) => `Grade ${grade}, team rating ${ovr}`,

    /* Headings on the result. Room: 26 letters. */
    lines: 'Your team, line by line',
    /** The five numbers of the team. Room: 13 letters. */
    line: {
      goalkeeping: 'Goalkeeping', defence: 'Defence', attack: 'Attack', playmaking: 'Playmaking', pace: 'Pace',
    } satisfies Record<LineKey, string>,
    /** Above the good notes when you are champions. */
    wonIt: 'What won it',
    /** Above the good notes when you aren't. */
    worked: 'What worked',
    /** Above the bad notes. */
    cost: 'What cost you',
    /** The same when you won the title anyway. */
    close: 'Where it was close',
    /** The same when you won every match. Only one note stands below it. */
    picky: 'If we have to be picky',
    /** Also your own row in the tables, where the room is 16 letters. */
    seven: 'Your seven',
    /** Small print under a player: "LB, Denmark 2010s". Legends come without a decade, it stands on the line below. */
    as: (p: Pos, team: TeamWord, when?: EraWord) => `${posShort[p]}, ${team.name}${when ? ` ${era[when]}` : ''}`,
    matches: 'Matches',
    /** Home and away in a season. `short` is one letter next to the opponent, `long` explains it below. */
    sides: { home: { short: 'H', long: 'Home' }, away: { short: 'A', long: 'Away' } },

    /** Heading over several tables. */
    tables: 'Tables',
    /** Heading of one. Groups are A to H, main-round groups are I to IV. */
    table: { group: (id: string) => `Group ${id}`, main: (id: string) => `Main round ${id}`, league: (_id: string) => 'Final table' },
    /** Columns. `short` has room for 3 letters, `long` is for screen readers and mouse users. */
    columns: {
      place: { short: 'Pos', long: 'Position' },
      team: 'Team',
      played: { short: 'P', long: 'Played' },
      w: { short: 'W', long: 'Won' },
      d: { short: 'D', long: 'Drawn' },
      l: { short: 'L', long: 'Lost' },
      diff: { short: '+/-', long: 'Goal difference' },
      pts: { short: 'Pts', long: 'Points' },
    },
    /** What stands in the last column. Room: 5 characters. */
    points: ({ pts }: PointsWords) => `${pts}`,

    /** Goes to the home screen to choose another competition. */
    change: 'Change game',
    /** Two buttons side by side at the bottom. Room: 16 letters each. */
    share: 'Share',
    again: 'Play again',
    /** The same button after a daily draw. */
    another: 'Play a new draft',
    /** The same button when another draft is half done. */
    resume: 'Continue draft',
  },

  /** On a phone or browser without a share sheet. */
  share: {
    title: 'Share your seven',
    /** What the picture shows, for screen readers. */
    alt: 'Your seven on the court with the record and grade',
    copy: 'Copy text',
    copied: 'Text copied',
    copyBlocked: 'Copying is blocked here. Select the text instead',
    save: 'Save image',
    saved: 'Image saved',
    copyImage: 'Copy picture',
    imageCopied: 'Picture copied',
    /** At the bottom of the picture, for the friend who gets it. `beat` after a title, `better` without one. Room: 26 letters. */
    dare: { perfect: 'Can you do it too?', beat: 'Can you beat it?', better: 'Can you do better?' },
    /** First line of the shared text. Rows of green, yellow and red squares follow, one for each match. */
    first: (o: ShareWords) => `${APP}${o.daily ? ` daily draw, ${f.date(o.daily)}` : ''}: ${score(o)}, ${ended(o)}`,
    /** Below the squares. */
    last: (o: ShareWords) => `Grade ${o.grade}, led by ${o.star}${o.style === 'memory' ? '. Real Baller, names only' : ''}`,
  },

  /** Shown if saved data ever trips the app up. */
  broken: {
    title: 'That one went over the goal',
    text: "Something in your saved game doesn't add up, so the app can't go on. A fresh start clears your drafts and results on this device.",
    fresh: 'Start fresh',
    again: 'Try again first',
  },

  how: {
    title: 'How to play',
    draft: 'The draft',
    /** Numbered one to three. */
    step1: 'Every round spins a team for you. In all-time drafts it comes with a decade too, like Sweden in the 2000s.',
    step2: 'Take one player from that team and put him in an open position he can play. The first position on his list is his best one. Anywhere else costs him 2 points.',
    step3: 'Do it seven times and the draft is over. Until then you can move a player to another open position he knows.',
    rerolls: "Not happy with the team? All-time drafts give you one new team and one new decade per game. With today's squads you get two new teams.",

    legends: 'Legends',
    legends1: "All-time drafts run from 2000 to today. About once in eight spins the wheel stops on Legends instead: the greats of one team from before 2000. You don't have to know them. The line under each name says who he was, except in Real Baller.",
    legends2: "Want someone else? A new team brings you another team's legends. The other button leaves the legends and gives you the same team in a decade since 2000, if it has one.",

    good: 'What makes a good seven',
    good1: "The goalkeeper matters most, then the centre back. But seven scorers who can't defend rarely go all the way. You are rated on goalkeeping, defence, attack, playmaking and pace, and a low number in any of them drags the whole team down.",
    good2: 'Two players from the same team and decade help each other a little. A right-hander on the right side loses some of his angle, so look for left-handers there.',

    matches: 'The matches',
    matches1: 'National teams play the 2027 World Championship with the real draw. You take the place of the weakest team in one of the groups. Nine wins out of nine makes you a perfect champion.',
    matches2: "Clubs play a league season against 17 of today's best clubs, home and away. The perfect season is 34-0. THW Kiel did it in the Bundesliga in 2011/12.",
    matches3: 'The results come in one by one. Tap the matches to speed them up, or skip straight to your result.',

    /** Followed by the names of the three styles, as on the home screen, each with one of these sentences. */
    styles: 'Three ways to draft',
    open: 'You see every rating.',
    memory: 'You see only names and positions, in random order: no ratings, no throwing hand, and nothing about who a legend was. At the end the ratings turn over one by one, the worst first, and then you get your grade.',
    budget: (coins: number) => `You have ${n(coins, 'coin')} for seven players. The game keeps enough back so you can always fill your team.`,

    daily: 'The daily draw',
    daily1: 'Once a day, everyone gets the same spins: national teams, all time, with ratings. You have one go, so compare with your friends. Your last spins can differ from theirs, because the wheel skips a team with nobody for your open positions.',
  },

  about: {
    title: 'About',
    opinion: 'The ratings are our opinion',
    opinion1: "Nobody can prove how a goalkeeper from 2004 would do against today's wings. Each rating is for that team and that decade, worked out with the help of AI from titles, awards and goals. Disagree with us, that's half the fun.",
    unofficial: 'Unofficial',
    unofficial1: `${APP} is a fan game. It is not connected to, or approved by, any federation, club or player. Names are used to say who played where.`,
    sources: 'Where the facts come from',
    sources1: 'Names, teams, years, positions and honours come mostly from Wikidata and Wikipedia, and some from the pages of federations, clubs and newspapers. We checked every honour a second time against a web page, most often on Wikipedia, so there can still be mistakes. The ratings are ours.',
    free: 'Free, with no ads',
    free1: 'There is nothing to buy, and there are no ads.',
    privacy: 'Your privacy',
    privacy1: "Nothing is collected. There is no account and no tracking. Your drafts, results and settings stay on this device, and they are gone if you clear the app's data.",
    /** Two links to pages of their own. */
    privacyLink: 'Privacy policy',
    supportLink: 'Support and contact',
    pageFailed: "The text didn't load. Check your connection and reload the page, or open the text on a page of its own:",
    fonts: 'Fonts',
    fonts1: 'Anybody, Familjen Grotesk, Noto Sans JP, Noto Sans KR, Noto Sans HK and Noto Sans SC, all under the SIL Open Font License.',
    flags: 'Flags',
    flags1: 'The emblems on the flags come from country-flag-icons (© 2020 @catamphetamine) and flag-icons (© 2013 Panayiotis Lipiridis), both under the MIT License.',
    /** Opens the text of all licences below it. */
    licences: 'Licences in full',
    licencesFailed: "The licences didn't load. Check your connection and reload the page.",
  },

  notes,
}

export default en
export type Texts = typeof en
