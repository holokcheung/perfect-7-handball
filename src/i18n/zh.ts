/*
 * Traditional Chinese for Hong Kong. en.ts explains every text and how much room it has, docs/i18n/zh.md the words chosen here.
 *
 * Things to keep in mind when changing a text:
 * - Written Chinese with the words of Hong Kong sports pages. No Cantonese spelling, no exclamation marks, the player is 你.
 * - Full-width marks in sentences, and no space between Chinese and digits or Latin letters. Only the colon of a score is half width.
 * - The score of a match takes a colon, 28:29, the record a hyphen, 9-0. In a sentence the record is said in words: 9戰全勝, 6勝2負.
 * - Names of teams and players can be Chinese or Latin. Never put a digit right behind one, and never point back at a team with 他們.
 * - 代表 is for countries, 效力 for clubs. No 隊 behind a team's name: one of them ends in 隊 already.
 * - After a change to a text run scripts/make-font.py, which cuts the Chinese font to the letters in this file.
 */
import type { Pos, Stage } from '../engine/types'
import { APP } from './app'
import type { Texts } from './en'
import { formats } from './format'
import type { Choices, EraWord, NoteTexts, Outcome, StatKey, Tally, TeamWord } from './types'

const locale = 'zh-HK'
const f = formats(locale)

/* ---- Helpers ---- */

const coins = (count: number) => `${count}金幣`
/** Stands alone next to how it ended. */
const draws = (count: number) => `${count}場和局`

const posName: Record<Pos, string> = { GK: '門將', LW: '左翼', LB: '左輔', CB: '控球後衛', RB: '右輔', RW: '右翼', PV: '中鋒' }
/** Two letters fill a disc. */
const posShort: Record<Pos, string> = { ...posName, CB: '控球' }
/** What a player can do: "可打左輔、控球後衛或中鋒", but "可任門將". */
const canPlay = (all: Pos[]) => `可${all.every((p) => p === 'GK') ? '任' : '打'}${f.or(all.map((p) => posName[p]))}`
/** A button for each position: "出任左翼". */
const each = (verb: string) => Object.fromEntries(Object.entries(posName).map(([p, name]) => [p, verb + name])) as Record<Pos, string>

const era: Record<EraWord, string> = {
  '1970s': '1970年代', '1980s': '1980年代', '1990s': '1990年代', '2000s': '2000年代', '2010s': '2010年代', '2020s': '2020年代', now: '2026/27', legends: '名宿',
}
/** As a label: "瑞典，2010年代", "瑞典名宿" */
const label = (team: TeamWord, when: EraWord) => `${team.name}${when === 'legends' ? '' : '，'}${era[when]}`
/** For screen readers, in one breath: "2010年代瑞典", "2026/27球季瑞典", "瑞典名宿". A Latin name never has a digit behind it. */
const squad = (team: TeamWord, when: EraWord) => (when === 'legends' ? label(team, when) : `${era[when]}${when === 'now' ? '球季' : ''}${team.name}`)

/* Labels that the rules quote, so that both always say the same. */
const say = {
  alltime: '歷代球員', now: '現役陣容', open: '輕鬆', memory: '真．高手', budget: '預算', newLegends: '換另一隊名宿', leaveLegends: '同隊，2000年起',
}

const mode = ({ kind, pool, style }: Choices) => [{ nation: '代表隊', club: '球會' }[kind], say[pool], say[style]].join('、')

/** "9戰全勝", "6勝2負", "8勝1和", "26勝3和5負" */
const score = ({ w, d, l }: Tally) => {
  if (!d && !l) return `${w}戰全勝`
  if (!w && !d) return `${l}戰全敗`
  return [w && `${w}勝`, d && `${d}和`, l && `${l}負`].filter(Boolean).join('')
}

/** The name of the game says it: a perfect seven. */
const perfect = '完美7人'
/** How it ended. All nouns, so it reads the same as a headline and after a comma. 世錦賽 has to be there: the line is shared as text. */
const finish = ({ finish: how, place = 0 }: Outcome) => how === 'league' ? (place === 1 ? '聯賽冠軍' : `聯賽第${place}名`) : {
  champion: '世界冠軍', silver: '世錦賽銀牌', bronze: '世錦賽銅牌', fourth: '世錦賽殿軍',
  'quarter-final': '世錦賽止步8強', 'main-round': '世錦賽止步第二階段', group: '世錦賽止步分組賽',
}[how]

const stage: Record<Stage, string> = {
  group: '分組賽', main: '第二階段', quarter: '8強', semi: '4強', bronze: '銅牌戰', final: '決賽', league: '聯賽',
}
const decidedBy = { 'extra-time': '加時', 'shoot-out': '7米球決勝' }

const stat: Record<StatKey, { short: string; long: string }> = {
  att: { short: '進攻', long: '進攻' },
  ply: { short: '組織', long: '組織' },
  def: { short: '防守', long: '防守' },
  spd: { short: '速度', long: '速度' },
  sav: { short: '撲救', long: '撲救' },
  out: { short: '長傳', long: '快攻長傳' },
}

/* ---- The notes on the result. Who x.a and x.b are stands above each note in en.ts. ---- */
const notes: NoteTexts = {
  'gk-wins': [(x) => `單靠${x.a}一個人，就能替你贏得比賽`],
  'gk-safe': [(x) => `該救的，${x.a}都救到，必入球也撲出幾個`, (x) => `關鍵時刻，${x.a}總會救出一球`],
  'gk-outlet': [(x) => `${x.a}一記長傳，${x.b}已經單刀殺到`],
  'gk-hole': [(x) => `龍門只靠${x.a}，遠遠不夠`],
  'gk-short': [(x) => `比數緊貼時，別指望${x.a}替你守住勝利`, (x) => `遇上頂尖球隊，${x.a}把關太容易失守`],

  'def-block': [(x) => `${x.a}和${x.b}把中路封死了`, (x) => `有${x.a}和${x.b}在，誰也別想從中路穿過`],
  'def-line': [() => '中路防線不會白送對手入球'],
  'def-boss': [(x) => `整條防線都聽${x.a}指揮`],
  'def-nobody': [() => '中路門戶大開，沒有一個人守得住'],
  'def-alone': [(x) => `中路只有${x.a}一個人在守`],
  'def-thin': [() => '中路守得穩，但頂級攻勢總會找到空隙'],
  'def-leaks': [() => '對手傳球一快，中路就守不住'],

  // a plays on the left and b on the right, and 左右開弓 is what an archer does who shoots with either hand.
  'shot-both': [(x) => `${x.a}和${x.b}左右開弓，9米線外都能入球，對手顧此失彼`, (x) => `封住${x.a}，${x.b}就在另一邊入球`],
  'shot-star': [(x) => `久攻不下時，把球交給${x.a}就對了`],
  'shot-all': [() => '由左翼到右翼，人人都能入球'],
  'shot-none': [() => '9米線外沒有威脅，對手只須退守6米線等你'],
  'shot-side': [(x) => `遠射全靠${x.at === 'LB' ? '左' : '右'}邊的${x.a}，對手一眼就看穿`],
  'shot-short': [() => '這隊鬧起入球荒來，會持續好一段時間'],

  'play-boss': [(x) => `攻勢快慢，全在${x.a}掌握之中`, (x) => `防線還未察覺，${x.a}已經看到傳球路線`],
  'play-line': [() => '外圍3人都懂傳球，球轉個不停', () => '外圍就像有3個控球後衛'],
  'play-scorer': [(x) => `${x.a}有球就射，卻沒有其他人組織攻勢`],
  'play-nobody': [() => '進攻欠缺一個穿針引線的人'],
  'play-alone': [(x) => `對手只要盯死${x.a}，你的進攻就癱瘓`],

  'pace-wings': [(x) => `每次搶斷，${x.a}和${x.b}都能打成快攻`, (x) => `球一搶到，${x.a}或${x.b}早已絕塵而去`],
  'pace-line': [() => '沒有多少球隊能跟這隊跑足60分鐘'],
  'pace-slow': [() => '球權一失，全隊回防總慢半拍'],
  'pace-wing': [(x) => `快攻講求速度，${x.a}欠的正是這個`],
  'wing-finish': [(x) => `沒有角度的球，${x.a}也射得入`],
  'wing-waste': [(x) => `${x.a}在${posName[x.at]}會白白浪費機會`],

  'pivot-both': [(x) => `${x.a}攻守兼備，守中路和打中鋒一樣強`],
  'pivot-line': [(x) => `${x.a}在6米線上，一個人就牽制了2名防守球員`],
  'pivot-quiet': [(x) => `${x.a}在6米線上不會替你入很多球`],
  'pivot-swap': [(x) => `每次轉攻為守，都要換走${x.a}`],

  // Not "2010年代代表過": two 代 in a row are hard to read. And "代表過2010年代的香港" is about the city, not the team.
  together: [(x) => (x.era === 'now'
    ? `${x.a}和${x.b}在${x.team.name}${x.team.kind === 'nation' ? '代表隊' : ''}本來就是隊友`
    : `${x.a}和${x.b}都曾在${era[x.era]}為${x.team.name}${x.team.kind === 'nation' ? '隊' : ''}上陣`)],

  'all-world-class': [() => '7個位置，個個都是世界級'],
  balanced: [() => '找不到一個弱點，這可不常見'],
  'left-side': [(x) => `${x.a}和${x.b}都是左手球員，右邊就該這樣排`],
  'hand-back': [(x) => `${x.a}是右手球員，打右輔時射門角度會收窄`],
  'hand-wing': [(x) => `${x.a}是右手球員，打右翼時角度更小`],
  'out-many': [(x) => (x.count === 7 ? '7個人，沒有一個打自己的位置' : `7人之中，有${x.count}人不是打自己的位置`)],
  'out-one': [(x) => `${x.a}本來是${posName[x.main]}，這次客串${posName[x.at]}`],
  'squad-players': [() => '工兵太多，球星太少'],
  gap: [(x) => `由${x.a}到${x.b}，水準差了一大截`],
  'thin-spot': [(x) => `這隊最單薄的位置是${posName[x.at]}`],
  'best-player': [(x) => `這7人之中，最搶眼的是${x.a}`],
  weakest: [(x) => `對手一定會針對${x.a}`],
  'weakest-elite': [(x) => `遇上最頂尖的對手，漏洞可能出在${x.a}身上`],

  'match-goals': [(x) => `以${x.them - x.us}球之差不敵${x.team.name}`],
  'match-extra': [(x) => `打到加時，還是不敵${x.team.name}`],
  'match-shootout': [(x) => `打到7米球決勝，還是輸給${x.team.name}`],
  'match-draw': [(x) => `只能賽和${x.team.name}`],
  'match-only': [(x) => `唯一沒有贏的，就是對${x.team.name}那場${x.us}:${x.them}`],
  'match-title': [(x) => `對${x.team.name}那場${x.us}:${x.them}，斷送了你的冠軍夢`],
}

const zh: Texts = {
  locale,

  title: {
    home: APP,
    draft: `組隊，${APP}`,
    run: `比賽，${APP}`,
    result: `賽果，${APP}`,
    share: `分享，${APP}`,
    how: `玩法說明，${APP}`,
    about: `關於${APP}`,
    privacy: `私隱政策，${APP}`,
    support: `支援，${APP}`,
  },
  description: '抽球隊，選球員，填滿7個位置。你的手球7人陣容，能每場都贏嗎？',

  back: '返回主頁',
  close: '關閉',
  sound: '音效',

  record: ({ w, l }) => `${w}-${l}`,
  recordWord: '戰績',
  goals: (us, them) => `${us}:${them}`,

  posName,
  posShort,
  era,
  stat,

  home: {
    // The record is set huge above the rest of the sentence. 全勝 stands right under it, so nobody takes 9-0 for the score of a match.
    ask: (record) => `${record}全勝，你做得到嗎？`,
    lead: '抽7隊，每隊選1人，組成你的7人陣容，向冠軍進發。',
    language: '語言',
    languageFailed: '未能載入這種語言。請檢查網絡連線，然後重新載入頁面。',

    kind: {
      legend: '賽事',
      nation: { label: '代表隊', hint: '打9場，爭2027年世錦賽冠軍' },
      club: { label: '球會', hint: '打一季聯賽，主場和作客共34場' },
    },
    pool: {
      legend: '球員',
      alltime: { label: say.alltime, hint: '2000年至今的球隊和年代，偶爾抽到名宿' },
      now: { label: say.now, hint: '抽到的都是球隊今季的陣容' },
    },
    style: {
      legend: '組隊方式',
      open: { label: say.open, hint: '選人時看到所有評分' },
      memory: { label: say.memory, hint: '只有名字和位置，次序隨機，最後才公布評分' },
      budget: { label: say.budget, hint: (count) => `你有${coins(count)}，球星不便宜` },
    },

    start: '開始組隊',
    resume: '繼續組隊',
    progress: (round, choices) => `第${round}輪，共7輪。${mode(choices)}`,
    startNew: '重新組隊',
    replace: {
      ask: (round) => `你已經組隊到第${round}輪。重新組隊會刪去這一隊。`,
      yes: '重新組隊',
      no: '保留這一隊',
    },
    best: (o) => `這個模式的最佳成績：${score(o)}，${finish(o)}`,
    noBest: '這個模式未有成績',
    first: '選7個人，大約3分鐘',
    perfect: (o, next) => (next ? `${score(o)}到手。${next === 'open' ? `「${say.open}」也一併拿下吧` : `下一個挑戰：${say[next]}`}` : `3種方式都${score(o)}，已是最高境界`),
    last: '看上次賽果',

    more: '更多',
    // Two letters would be too small to tap.
    how: '玩法說明',
    about: '關於遊戲',
  },

  daily: {
    title: '每日挑戰',
    date: (iso) => f.day(iso),
    pitch: '今天人人抽到相同的球隊，每人1次機會',
    going: (round) => `你在第${round}輪，共7輪`,
    done: (o) => `今天成績：${score(o)}，${finish(o)}`,
    play: '開始今天的挑戰',
    resume: '繼續',
    see: '看賽果',
    heading: (iso) => `每日挑戰，${f.day(iso)}`,
  },
  mode,

  draft: {
    round: (round) => `第${round}/7輪`,
    daily: '每日挑戰',
    memory: say.memory,
    coins,
    keep: (count) => `預留${count}金幣`,

    spin: '這輪抽到的球隊',
    team: label,
    players: (team, when) => `球員名單：${squad(team, when)}`,
    legends: (team) => `難得一遇：${team.name}名宿，2000年以前的球星。名字下面寫着他是誰。`,
    legendsMemory: (team) => `難得一遇：${team.name}名宿，2000年以前的球星。這裏沒有提示，你認得多少個？`,

    newTeam: '換球隊',
    newEra: '換年代',
    newLegends: say.newLegends,
    leaveLegends: say.leaveLegends,
    left: (count) => `剩${count}次`,
    nowhere: '沒有其他',

    show: '顯示',
    all: '所有位置',
    sort: '排序',
    sorts: { ovr: '總評最高', att: '進攻最強', ply: '組織最強', def: '防守最強', spd: '速度最快', name: '姓名', price: '身價最高' },

    // True for every reason: he can't play there, or he costs too much.
    nobody: (p) => `這隊暫時沒有可選的${p ? posName[p] : '球員'}`,
    showAll: '顯示所有位置',
    blocked: { taken: '已在陣中', 'no-position': '沒有空缺位置', 'too-expensive': '金幣不足' },

    hand: { L: '左手球員', R: '右手球員' },
    place: each('出任'),
    cost: (points) => `扣${points}分`,
    move: each('改任'),
    canMove: '選擇他的新位置',
    cantMove: '沒有其他空缺適合他',

    spun: (round, team, when) => `第${round}輪，共7輪：${squad(team, when)}${when === 'legends' ? '，2000年以前的球星' : ''}。`,
    selected: (name, open) => `${name}${canPlay(open)}。`,
    placed: (name, p) => `${name}出任${posName[p]}。`,
    complete: '你的7人陣容已經齊全。',
    moved: (p) => `已改任${posName[p]}。`,
    spotOpen: (p) => `${posName[p]}：空缺。只顯示適合的球員`,
    spotTaken: (p, name, rating) => `${posName[p]}：${name}${rating === undefined ? '' : `，${rating}`}。選擇他就可更換位置`,
    spotPlace: (name, p) => `安排${name}出任${posName[p]}`,
  },

  player: ({ name, pos: all, as, legend, numbers, coins: price }) =>
    [
      as ? `${posName[as.pos]}：${name}` : name,
      as ? squad(as.team, as.era) : all.map((p) => posName[p]).join('、'),
      ...(legend ? [as ? legend.fact : `${era[legend.decade]}名宿，${legend.fact}`] : []),
      ...(numbers ? [`總評${numbers.ovr}`, ...numbers.stats.map((s) => `${stat[s.key].long}${s.value}`)] : []),
      ...(price === undefined ? [] : [coins(price)]),
    ].join('，'),
  spot: (p, name, rating) => `${posName[p]}：${name ?? '空缺'}${rating === undefined ? '' : `，${rating}`}`,

  run: {
    heading: { nation: '世錦賽', club: '聯賽球季' },
    cup: '2027年男子手球世錦賽',
    match: (now, total) => `第${now}場，共${total}場`,
    play: { nation: '出戰世錦賽', club: '出戰聯賽' },
    skip: '略過',
    see: '看賽果',
    seeScore: '揭開評分',
  },

  stage,
  decidedBy,
  // "4強對丹麥，加時後31:30勝出", "聯賽作客對Veszprém，28:28賽和"
  matchAloud: (m) =>
    `${stage[m.stage]}${m.home === undefined ? '' : m.home ? '主場' : '作客'}對${m.opponent.name}，${m.decidedBy ? `${decidedBy[m.decidedBy]}後` : ''}${m.us}:${m.them}${{ W: '勝出', D: '賽和', L: '落敗' }[m.result]}`,

  result: {
    finish,
    perfect,
    draws,
    headline: (o) => `${finish(o)}${o.d ? `，${draws(o.d)}` : ''}`,
    recordAloud: score,
    aloud: (o) => `${o.perfect ? `${perfect}。` : ''}${score(o)}。${finish(o)}。`,
    newBest: '個人新紀錄',
    grade: (grade, ovr) => `評級${grade}，全隊總評${ovr}`,

    lines: '全隊各項評分',
    line: { goalkeeping: '守門', defence: '防守', attack: '進攻', playmaking: '組織', pace: '速度' },
    // Three headings that belong together. Without the title it says 差, not 輸: it can also have been a draw too many.
    wonIt: '贏在哪裏',
    worked: '打得好的地方',
    cost: '差在哪裏',
    close: '險在哪裏',
    picky: '硬要挑剔的話',
    seven: '你的7人',
    as: (p, team, when) => `${posShort[p]}，${when ? label(team, when) : team.name}`,
    matches: '逐場賽果',
    sides: { home: { short: '主', long: '主場' }, away: { short: '客', long: '作客' } },

    tables: '積分榜',
    table: { group: (id) => `分組賽${id}組`, main: (id) => `第二階段${id}組`, league: () => '最終積分榜' },
    columns: {
      place: { short: '名', long: '名次' },
      team: '球隊',
      played: { short: '賽', long: '場數' },
      w: { short: '勝', long: '勝' },
      d: { short: '和', long: '和' },
      l: { short: '負', long: '負' },
      diff: { short: '+/-', long: '得失球差' },
      pts: { short: '分', long: '積分' },
    },
    points: ({ pts }) => `${pts}`,

    change: '轉換模式',
    share: '分享',
    again: '再玩一次',
    another: '再組一隊',
    resume: '繼續組隊',
  },

  share: {
    title: '分享你的7人',
    alt: '你的7人站在球場上，附戰績和評級',
    copy: '複製文字',
    copied: '文字已複製',
    copyBlocked: '這裏無法複製，請自行選取文字',
    save: '儲存圖片',
    saved: '圖片已儲存',
    copyImage: '複製圖片',
    imageCopied: '圖片已複製',
    dare: { perfect: '你也做得到嗎？', beat: '你能超越嗎？', better: '你能做得更好嗎？' },
    first: (o) => `${APP}${o.daily ? `每日挑戰（${f.date(o.daily)}）` : ''}：${score(o)}，${finish(o)}`,
    last: (o) => `評級${o.grade}，由${o.star}領軍${o.style === 'memory' ? `。${say.memory}模式，只看名字` : ''}`,
  },

  broken: {
    title: '這球射高了',
    text: '你的遊戲紀錄有些地方對不上，無法繼續。重新開始會刪除這部裝置上的組隊進度和賽果。',
    fresh: '重新開始',
    again: '先再試一次',
  },

  how: {
    title: '玩法說明',
    draft: '組隊',
    step1: `每輪會為你抽出1隊。選「${say.alltime}」的話，還會抽出一個年代，例如2000年代的瑞典。`,
    step2: '從這隊選1名球員，放到他能打而又有空缺的位置。列在最前的是他最擅長的位置，打其他位置會扣2分。',
    step3: '選滿7次，組隊就完成。在此之前，你可以把球員調到他能打的另一個空缺位置。',
    rerolls: `不滿意抽到的球隊？「${say.alltime}」每局可換1次球隊、1次年代。「${say.now}」可換2次球隊。`,

    legends: '名宿',
    legends1: `「${say.alltime}」由2000年到今天。不過大約每抽8次，就有1次抽到名宿：一支球隊在2000年以前的頂尖球星。不認識他們也不要緊，名字下面那行字會告訴你他是誰，「${say.memory}」模式除外。`,
    legends2: `想選其他人？按「${say.newLegends}」，會抽出另一隊的名宿。按「${say.leaveLegends}」，就會留在同一隊，換成2000年起某個年代的陣容。這隊2000年起沒有陣容的話，就沒有這個選擇。`,

    good: '好陣容的條件',
    good1: '門將最重要，其次是控球後衛。不過，7個只會入球、不懂防守的人，很少能走到最後。守門、防守、進攻、組織和速度各有評分，任何一項偏低，都會拖低整隊。',
    good2: '有2名球員來自同一隊、同一年代，可得少許加分。右手球員打右邊，射門角度會差一點，所以右邊最好找左手球員。',

    matches: '比賽',
    matches1: '代表隊按真實的抽籤結果，出戰2027年世錦賽。你會頂替其中一組最弱的球隊。打出9-0戰績，即9戰全勝，就是完美的冠軍。',
    matches2: '球會打一季聯賽，對手是當今17家頂尖球會，主場和作客各打一場。完美的球季是34-0，即34戰全勝。基爾在2011/12球季的德甲做到過。',
    matches3: '賽果會逐場公布。想快一點，可以按一下畫面，也可以按「略過」，直接看你的賽果。',

    styles: '3種組隊方式',
    open: '你會看到所有評分。',
    memory: '你只看到名字和位置，次序隨機：不顯示評分和慣用手，也不會說明名宿是誰。最後評分由低至高逐一揭開，再公布你的評級。',
    budget: (count) => `你有${coins(count)}，要選7名球員。遊戲會為你預留足夠的金幣，讓你一定能選齊全隊。`,

    daily: '每日挑戰',
    daily1: '每天1次，人人抽到相同的球隊：代表隊、歷代球員，看到所有評分。你只有1次機會，記得跟朋友比一比。最後幾輪抽到的球隊可能跟朋友不同：如果一隊沒有人適合你餘下的空缺，遊戲就會跳過這隊。',
  },

  about: {
    title: '關於遊戲',
    opinion: '評分是我們的看法',
    opinion1: '沒有人能證明，2004年的門將遇上今天的翼鋒會怎樣。每個評分只屬於那一隊、那個年代，是我們借助AI，根據錦標、獎項和入球評定的。不同意？有爭論才有趣。',
    unofficial: '非官方',
    unofficial1: `${APP}是球迷遊戲，與任何總會、球會或球員都沒有關係，也未經他們認可。名字只用來說明誰曾在哪裏打球。`,
    sources: '資料從哪裏來',
    sources1: '姓名、球隊、年份、位置和榮譽，大多來自Wikidata和Wikipedia，部分來自總會、球會和報章的網頁。每項榮譽我們都對照網頁再核對了一次，但對照的多數是Wikipedia，所以仍可能有錯。評分則是我們自己定的。',
    free: '免費，沒有廣告',
    free1: '遊戲沒有任何收費項目，也沒有廣告。',
    privacy: '你的私隱',
    privacy1: '我們不收集任何資料，沒有帳戶，也沒有追蹤。你的組隊進度、賽果和設定都只留在這部裝置上，清除應用程式的資料後就會消失。',
    privacyLink: '私隱政策',
    supportLink: '支援及聯絡',
    pageFailed: '未能載入內容。請檢查網絡連線並重新載入頁面，或直接開啟以下網頁：',
    fonts: '字體',
    fonts1: 'Anybody、Familjen Grotesk、Noto Sans JP、Noto Sans KR、Noto Sans HK和Noto Sans SC，全部採用SIL Open Font License。',
    flags: '旗幟',
    flags1: '旗幟上的圖案來自country-flag-icons（© 2020 @catamphetamine）和flag-icons（© 2013 Panayiotis Lipiridis），兩者均採用MIT License。',
    licences: '授權條款全文',
    licencesFailed: '未能載入授權條款。請檢查網絡連線，然後重新載入頁面。',
  },

  notes,
}

export default zh
