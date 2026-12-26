/*
 * Simplified Chinese for readers in mainland China. en.ts explains every text and how much room it has. The words chosen here
 * come from the word list for this language. It is a text of its own and not zh.ts in other letters: 左边锋 and not 左翼,
 * 俱乐部 and not 球會, 平 and not 和.
 *
 * Things to keep in mind when changing a text:
 * - Mandarin with the words of mainland sports pages. No exclamation marks, the player is 你.
 * - Full-width marks in sentences, and no space between Chinese and digits or Latin letters. Only the colon of a score is half width.
 * - The score of a match takes a colon, 28:29, the record a hyphen, 9-0. In a sentence the record is said in words: 9战全胜, 6胜2负.
 * - Names of teams and players can be Chinese or Latin. Never put a digit right behind one, and never point back at a team with 他们.
 * - 代表 is for countries, 效力 for clubs. A country as an opponent takes 队, a club never does: one of them ends in 队 already.
 *   Say 代表队, not 国家队.
 * - The pivot is 底线, which is a place. Where a person is meant it has to be 底线球员.
 * - After a change to a text the Chinese font has to be cut again, see scripts/make-font.py.
 */
import type { Pos, Stage } from '../engine/types'
import { APP } from './app'
import type { Texts } from './en'
import { formats } from './format'
import type { Choices, EraWord, NoteTexts, Outcome, StatKey, Tally, TeamWord } from './types'

const locale = 'zh-CN'
const f = formats(locale)

/* ---- Helpers ---- */

const coins = (count: number) => `${count}枚金币`
/** Stands alone next to how it ended. */
const draws = (count: number) => `${count}场平局`

const posName: Record<Pos, string> = { GK: '守门员', LW: '左边锋', LB: '左内锋', CB: '组织后卫', RB: '右内锋', RW: '右边锋', PV: '底线' }
/** Two letters fill a disc. */
const posShort: Record<Pos, string> = { GK: '门将', LW: '左边', LB: '左内', CB: '组织', RB: '右内', RW: '右边', PV: '底线' }
/** The one who plays there. 底线 alone is only the place. */
const person: Record<Pos, string> = { ...posName, PV: '底线球员' }
/** What a player can do: "可以打左内锋、组织后卫或底线", but "可以守门". */
const canPlay = (all: Pos[]) => (all.every((p) => p === 'GK') ? '可以守门' : `可以打${f.or(all.map((p) => posName[p]))}`)
/** A button for each position: "放在左边锋". */
const each = (verb: string) => Object.fromEntries(Object.entries(posName).map(([p, name]) => [p, verb + name])) as Record<Pos, string>

const era: Record<EraWord, string> = {
  '1970s': '1970年代', '1980s': '1980年代', '1990s': '1990年代', '2000s': '2000年代', '2010s': '2010年代', '2020s': '2020年代', now: '2026/27', legends: '传奇',
}
/** As a label: "瑞典，2010年代", "瑞典传奇" */
const label = (team: TeamWord, when: EraWord) => `${team.name}${when === 'legends' ? '' : '，'}${era[when]}`
/** For screen readers, in one breath: "2010年代瑞典", "2026/27赛季瑞典", "瑞典传奇". A Latin name never has a digit behind it. */
const squad = (team: TeamWord, when: EraWord) => (when === 'legends' ? label(team, when) : `${era[when]}${when === 'now' ? '赛季' : ''}${team.name}`)
/** A team you play against, or the team somebody played for: "丹麦队", but "基尔". */
const side = (team: TeamWord) => `${team.name}${team.kind === 'nation' ? '队' : ''}`

/* Labels that the rules quote, so that both always say the same. */
const say = {
  alltime: '历代阵容', now: '现役阵容', open: '轻松局', memory: '高端局', budget: '省钱局', newLegends: '换一队传奇', leaveLegends: '本队2000年后',
}

const mode = ({ kind, pool, style }: Choices) => [{ nation: '代表队', club: '俱乐部' }[kind], say[pool], say[style]].join('、')

/** "9战全胜", "6胜2负", "8胜1平", "26胜3平5负" */
const score = ({ w, d, l }: Tally) => {
  if (!d && !l) return `${w}战全胜`
  if (!w && !d) return `${l}战全负`
  return [w && `${w}胜`, d && `${d}平`, l && `${l}负`].filter(Boolean).join('')
}

/** The name of the game says it: a perfect seven. */
const perfect = '完美七人'
/** How it ended. All of it reads the same as a headline and after a comma. 世锦赛 has to be there: the line is shared as text. */
const finish = ({ finish: how, place = 0 }: Outcome) => how === 'league' ? (place === 1 ? '联赛冠军' : `联赛第${place}名`) : {
  champion: '世界冠军', silver: '世锦赛亚军', bronze: '世锦赛季军', fourth: '世锦赛第四名',
  'quarter-final': '世锦赛止步四分之一决赛', 'main-round': '世锦赛止步主赛阶段', group: '世锦赛止步小组赛',
}[how]

const stage: Record<Stage, string> = {
  group: '小组赛', main: '主赛', quarter: '1/4决赛', semi: '半决赛', bronze: '铜牌战', final: '决赛', league: '联赛',
}
const decidedBy = { 'extra-time': '加时', 'shoot-out': '七米球决胜' }

const stat: Record<StatKey, { short: string; long: string }> = {
  att: { short: '进攻', long: '进攻' },
  // Not 组织: that is what the disc of the centre back says, and it stands in the same row.
  ply: { short: '传球', long: '传球' },
  def: { short: '防守', long: '防守' },
  spd: { short: '速度', long: '速度' },
  sav: { short: '扑救', long: '扑救' },
  out: { short: '长传', long: '长传发动' },
}

/* ---- The notes on the result. Who x.a and x.b are stands above each note in en.ts. ---- */
const notes: NoteTexts = {
  'gk-wins': [(x) => `光靠${x.a}一个人，就能帮你拿下比赛`],
  'gk-safe': [(x) => `该扑的${x.a}都能扑到，必进的球也能扑出几个`, (x) => `关键时刻，${x.a}总能扑出一球`],
  'gk-outlet': [(x) => `${x.a}一记长传，${x.b}已经冲出去了`],
  'gk-hole': [(x) => `球门只靠${x.a}，远远不够`],
  'gk-short': [(x) => `比分咬得紧时，别指望${x.a}帮你守住胜利`, (x) => `碰上顶尖球队，${x.a}把守的球门太容易被攻破`],

  'def-block': [(x) => `${x.a}和${x.b}把中路封死了`, (x) => `有${x.a}和${x.b}在，谁也别想从中路过去`],
  'def-line': [() => '中路防守从不白送进球'],
  'def-boss': [(x) => `整条防线都听${x.a}指挥`],
  'def-nobody': [() => '中路没有一个人会防守'],
  'def-alone': [(x) => `中路只有${x.a}一个人在防`],
  'def-thin': [() => '中路守得住，但顶级进攻总能找到空当'],
  'def-leaks': [() => '对手传球一快，中路就漏了'],

  // a plays on the left and b on the right.
  'shot-both': [(x) => `${x.a}和${x.b}在9米线外都能得分，对手顾此失彼`, (x) => `封住${x.a}，${x.b}就从另一边进球`],
  'shot-star': [(x) => `久攻不下的时候，把球给${x.a}就对了`],
  'shot-all': [() => '每个位置都能进球'],
  'shot-none': [() => '9米线外没有威胁，对手只需退守6米线等着你'],
  'shot-side': [(x) => `远射全靠${x.at === 'LB' ? '左' : '右'}边的${x.a}，对手一眼就能看穿`],
  'shot-short': [() => '进球荒一来，会持续好一阵子'],

  'play-boss': [(x) => `进攻快慢，全由${x.a}说了算`, (x) => `防线还没反应过来，${x.a}已经看到传球路线了`],
  'play-line': [() => '外围三个人都会传球，球转得停不下来', () => '外围等于有三个组织后卫'],
  'play-scorer': [(x) => `${x.a}拿球就射，却没有别人能组织进攻`],
  'play-nobody': [() => '没有人来组织进攻'],
  'play-alone': [(x) => `对手只要盯死${x.a}，你的进攻就停摆了`],

  'pace-wings': [(x) => `每次断球，${x.a}和${x.b}都能打成快攻`, (x) => `球一断下来，${x.a}或${x.b}早就冲出去了`],
  'pace-line': [() => '没几支球队能陪这七个人跑满60分钟'],
  'pace-slow': [() => '球权一丢，全队回防总是慢半拍'],
  'pace-wing': [(x) => `${x.a}速度太慢，快攻跟不上`],
  'wing-finish': [(x) => `几乎零度角，${x.a}也能打进`],
  'wing-waste': [(x) => `${x.a}打${posName[x.at]}会浪费不少机会`],

  'pivot-both': [(x) => `${x.a}攻守兼备，防守和打底线一样强`],
  'pivot-line': [(x) => `${x.a}在6米线上，一个人就能牵制两名防守球员`],
  'pivot-quiet': [(x) => `别指望${x.a}在底线打进很多球`],
  'pivot-swap': [(x) => `每次轮到防守，都得把${x.a}换下来`],

  // Not "2010年代代表": two 代 in a row are hard to read.
  together: [(x) => (x.era === 'now'
    ? `${x.a}和${x.b}在${x.team.name}${x.team.kind === 'nation' ? '代表队' : ''}本来就是队友`
    : `${x.a}和${x.b}都曾在${era[x.era]}为${side(x.team)}出场`)],

  'all-world-class': [() => '七个位置，个个都是世界级'],
  balanced: [() => '找不到一个弱点，这可不多见'],
  'left-side': [(x) => `${x.a}和${x.b}都是左手球员，右边就该这么排`],
  'hand-back': [(x) => `${x.a}是右手球员，打右内锋射门角度会变小`],
  'hand-wing': [(x) => `${x.a}是右手球员，打右边锋角度就更小了`],
  'out-many': [(x) => (x.count === 7 ? '七个人，没有一个打的是自己的位置' : `七个人里，有${x.count}个打的不是自己的位置`)],
  'out-one': [(x) => `${x.a}本来打${posName[x.main]}，这次客串${person[x.at]}`],
  'squad-players': [() => '轮换球员太多，球星太少'],
  gap: [(x) => `从${x.a}到${x.b}，水平差了一大截`],
  'thin-spot': [(x) => `这套阵容最薄弱的位置是${posName[x.at]}`],
  'best-player': [(x) => `这套阵容最大的亮点是${x.a}`],
  weakest: [(x) => `对手一定会针对${x.a}`],
  'weakest-elite': [(x) => `碰上最顶尖的对手，问题可能出在${x.a}身上`],

  'match-goals': [(x) => `以${x.them - x.us}球之差不敌${side(x.team)}`],
  'match-extra': [(x) => `打到加时，还是输给了${side(x.team)}`],
  'match-shootout': [(x) => `七米球决胜，输给了${side(x.team)}`],
  'match-draw': [(x) => `对${side(x.team)}只打成平局`],
  'match-only': [(x) => `唯一没赢下来的，是对${side(x.team)}的那场${x.us}:${x.them}`],
  'match-title': [(x) => `对${side(x.team)}的那场${x.us}:${x.them}，让你丢掉了冠军`],
}

const cn: Texts = {
  locale,

  title: {
    home: APP,
    draft: `选秀，${APP}`,
    run: `比赛，${APP}`,
    result: `战绩，${APP}`,
    share: `分享，${APP}`,
    how: `玩法说明，${APP}`,
    about: `关于${APP}`,
    privacy: `隐私政策，${APP}`,
    support: `支持，${APP}`,
  },
  description: '抽球队，选球员，填满七个位置。你的手球首发七人，能赢下每一场比赛吗？',

  back: '返回首页',
  close: '关闭',
  sound: '音效',

  record: ({ w, l }) => `${w}-${l}`,
  recordWord: '战绩',
  goals: (us, them) => `${us}:${them}`,

  posName,
  posShort,
  era,
  stat,

  home: {
    ask: (record) => `你能打出${record}吗？`,
    lead: '抽七支球队，每队选一人，凑齐首发七人，去争冠军。',
    language: '语言',
    languageFailed: '这种语言没有加载成功。请检查网络连接，然后重新加载页面。',

    kind: {
      legend: '赛事',
      nation: { label: '代表队', hint: '打9场，争夺2027年世锦赛冠军' },
      club: { label: '俱乐部', hint: '打一个联赛赛季，主客场共34场' },
    },
    pool: {
      legend: '球员',
      alltime: { label: say.alltime, hint: '2000年以来的球队和年代，偶尔抽到传奇' },
      now: { label: say.now, hint: '抽到的都是球队本赛季的阵容' },
    },
    style: {
      legend: '选秀方式',
      open: { label: say.open, hint: '选人时，能力值全都看得见' },
      memory: { label: say.memory, hint: '只有名字和位置，顺序随机，能力值最后揭晓' },
      budget: { label: say.budget, hint: (count) => `你有${coins(count)}，球星可不便宜` },
    },

    start: '开始选秀',
    resume: '继续选秀',
    progress: (round, choices) => `第${round}轮，共7轮。${mode(choices)}`,
    startNew: '重新选秀',
    replace: {
      ask: (round) => `你已经选到第${round}轮。重新选秀会删除这次的进度。`,
      yes: '重新选秀',
      no: '保留进度',
    },
    best: (o) => `当前模式最佳战绩：${score(o)}，${finish(o)}`,
    noBest: '当前模式还没有战绩',
    first: '选七个人，大约3分钟',
    perfect: (o, next) => (next ? `${score(o)}到手。${next === 'open' ? `把${say.open}也拿下吧` : `下一个挑战：${say[next]}`}` : `三种方式全都${score(o)}，没人能做得更好了`),
    last: '查看上次战绩',

    more: '更多',
    // Two letters would be too small to tap.
    how: '玩法说明',
    about: '关于游戏',
  },

  daily: {
    title: '每日挑战',
    date: (iso) => f.day(iso),
    pitch: '所有人抽到的球队都一样，每天一次机会',
    going: (round) => `你在第${round}轮，共7轮`,
    done: (o) => `今日战绩：${score(o)}，${finish(o)}`,
    play: '开始今日挑战',
    resume: '继续',
    see: '查看战绩',
    heading: (iso) => `每日挑战，${f.day(iso)}`,
  },
  mode,

  draft: {
    round: (round) => `第${round}/7轮`,
    daily: '每日挑战',
    memory: say.memory,
    coins,
    keep: (count) => `至少留${count}枚`,

    spin: '本轮抽到的球队',
    team: label,
    players: (team, when) => `球员名单：${squad(team, when)}`,
    legends: (team) => `手气真好：${team.name}传奇，都是2000年以前的球星。名字下面写着他是谁。`,
    legendsMemory: (team) => `手气真好：${team.name}传奇，都是2000年以前的球星。这里没有提示，你认得几个？`,

    newTeam: '换球队',
    newEra: '换年代',
    newLegends: say.newLegends,
    leaveLegends: say.leaveLegends,
    left: (count) => `剩${count}次`,
    nowhere: '没有可换的',

    show: '显示',
    all: '所有位置',
    sort: '排序',
    sorts: { ovr: '总评最高', att: '进攻最强', ply: '传球最好', def: '防守最强', spd: '速度最快', name: '姓名', price: '身价最高' },

    // True for every reason: he can't play there, or he costs too much.
    nobody: (p) => `这支球队暂时没有可选的${p ? person[p] : '球员'}`,
    showAll: '显示所有位置',
    blocked: { taken: '已在阵中', 'no-position': '没有空位', 'too-expensive': '金币不够' },

    hand: { L: '左手球员', R: '右手球员' },
    place: { ...each('放到'), GK: '把守球门' },
    cost: (points) => `总评减${points}`,
    move: { ...each('移到'), GK: '改守球门' },
    canMove: '选择他的新位置',
    cantMove: '没有他能打的其他空位',

    spun: (round, team, when) => `第${round}轮，共7轮：${squad(team, when)}${when === 'legends' ? '，都是2000年以前的球星' : ''}。`,
    selected: (name, open) => `${name}${canPlay(open)}。`,
    placed: (name, p) => `${name}已放在${posName[p]}位置。`,
    complete: '你的首发七人已经选齐。',
    moved: (p) => `已移到${posName[p]}位置。`,
    spotOpen: (p) => `${posName[p]}：空位。只显示能打这个位置的球员`,
    spotTaken: (p, name, rating) => `${posName[p]}：${name}${rating === undefined ? '' : `，${rating}`}。选中他可以换位置`,
    spotPlace: (name, p) => `把${name}放在${posName[p]}位置`,
  },

  player: ({ name, pos: all, as, legend, numbers, coins: price }) =>
    [
      as ? `${posName[as.pos]}：${name}` : name,
      as ? squad(as.team, as.era) : all.map((p) => posName[p]).join('、'),
      ...(legend ? [as ? legend.fact : `${era[legend.decade]}传奇，${legend.fact}`] : []),
      ...(numbers ? [`总评${numbers.ovr}`, ...numbers.stats.map((s) => `${stat[s.key].long}${s.value}`)] : []),
      ...(price === undefined ? [] : [coins(price)]),
    ].join('，'),
  spot: (p, name, rating) => `${posName[p]}：${name ?? '空位'}${rating === undefined ? '' : `，${rating}`}`,

  run: {
    heading: { nation: '世锦赛', club: '联赛赛季' },
    cup: '2027年男子手球世锦赛',
    match: (now, total) => `第${now}场，共${total}场`,
    play: { nation: '出战世锦赛', club: '出战联赛' },
    skip: '跳过',
    see: '查看战绩',
    seeScore: '揭晓能力值',
  },

  stage,
  decidedBy,
  // "半决赛对丹麦队，加时后31:30获胜", "联赛客场对Kolstad，28:28战平"
  matchAloud: (m) =>
    `${stage[m.stage]}${m.home === undefined ? '' : m.home ? '主场' : '客场'}对${side(m.opponent)}，${m.decidedBy ? `${decidedBy[m.decidedBy]}后` : ''}${m.us}:${m.them}${{ W: '获胜', D: '战平', L: '失利' }[m.result]}`,

  result: {
    finish,
    perfect,
    draws,
    headline: (o) => `${finish(o)}${o.d ? `，${draws(o.d)}` : ''}`,
    recordAloud: score,
    aloud: (o) => `${o.perfect ? `${perfect}。` : ''}${score(o)}。${finish(o)}。`,
    newBest: '刷新个人最佳',
    grade: (grade, ovr) => `评级${grade}，全队总评${ovr}`,

    lines: '全队各项能力值',
    line: { goalkeeping: '守门', defence: '防守', attack: '进攻', playmaking: '传球', pace: '速度' },
    // Three headings that belong together. Without the title it says 差, not 输: it can also have been a draw too many.
    wonIt: '赢在哪里',
    worked: '打得好的地方',
    cost: '差在哪里',
    close: '险在哪里',
    picky: '非要挑毛病的话',
    seven: '你的首发七人',
    as: (p, team, when) => `${posShort[p]}，${when ? label(team, when) : team.name}`,
    matches: '逐场比分',
    sides: { home: { short: '主', long: '主场' }, away: { short: '客', long: '客场' } },

    tables: '积分榜',
    table: { group: (id) => `${id}组`, main: (id) => `主赛${id}组`, league: () => '最终积分榜' },
    columns: {
      place: { short: '#', long: '排名' },
      team: '球队',
      played: { short: '赛', long: '已赛场次' },
      w: { short: '胜', long: '胜' },
      d: { short: '平', long: '平' },
      l: { short: '负', long: '负' },
      diff: { short: '+/-', long: '净胜球' },
      pts: { short: '分', long: '积分' },
    },
    points: ({ pts }) => `${pts}`,

    change: '切换模式',
    share: '分享',
    again: '再来一局',
    another: '另开一局',
    resume: '继续选秀',
  },

  share: {
    title: '分享你的首发七人',
    alt: '你的首发七人站在球场上，附战绩和评级',
    copy: '复制文字',
    copied: '文字已复制',
    copyBlocked: '这里无法复制，请手动选择文字',
    save: '保存图片',
    saved: '图片已保存',
    copyImage: '复制图片',
    imageCopied: '图片已复制',
    dare: { perfect: '你也能做到吗？', beat: '你能超越吗？', better: '你能打得更好吗？' },
    // The comma keeps the 7 of the name away from the Chinese word: "7每日" would read like "every 7 days".
    first: (o) => `${APP}${o.daily ? `，${f.date(o.daily)}每日挑战` : ''}：${score(o)}，${finish(o)}`,
    last: (o) => `评级${o.grade}，由${o.star}领衔${o.style === 'memory' ? `。${say.memory}，只看名字` : ''}`,
  },

  broken: {
    title: '这球打高了',
    text: '你的存档里有些数据对不上，游戏没法继续。重新开始会清除这台设备上的选秀进度和战绩。',
    fresh: '重新开始',
    again: '先再试一次',
  },

  how: {
    title: '玩法说明',
    draft: '选秀',
    step1: `每一轮都会为你抽一支球队。选${say.alltime}时，还会抽一个年代，比如2000年代的瑞典。`,
    step2: '从这支球队选一名球员，放到他能打的空位上。排在最前面的是他最擅长的位置，放到其他位置，总评减2。',
    step3: '选满七次，选秀就结束了。在这之前，你可以把球员移到他能打的其他空位。',
    rerolls: `对抽到的球队不满意？${say.alltime}每局可以换一次球队、换一次年代。${say.now}可以换两次球队。`,

    legends: '传奇',
    legends1: `${say.alltime}从2000年一直到今天。不过大约每抽8次，就有1次会抽到传奇：一支球队2000年以前最出色的球星。不认识他们也没关系，名字下面那行会告诉你他是谁，${say.memory}除外。`,
    legends2: `想选别人？按“${say.newLegends}”，会抽到另一支球队的传奇。按“${say.leaveLegends}”，就会离开传奇，换成同一支球队2000年以来某个年代的阵容，前提是这支球队有。`,

    good: '好阵容是什么样的',
    good1: '守门员最重要，其次是组织后卫。不过，七个只会进球、不会防守的人，很少能走到最后。守门、防守、进攻、传球和速度各有一个能力值，哪一项低了，都会拖累整支球队。',
    good2: '两名球员来自同一支球队、同一个年代，会给彼此带来一点加成。右手球员打右边，射门角度会变小，所以右边最好找左手球员。',

    matches: '比赛',
    matches1: '代表队按照真实的抽签结果，出战2027年世锦赛。你会顶替其中一个小组里最弱的球队。9场全胜，就是完美冠军。',
    matches2: '俱乐部打一个联赛赛季，对手是当今17家顶尖俱乐部，主客场各打一场。完美赛季是34-0，也就是34战全胜。基尔在2011/12赛季的德甲做到过。',
    matches3: '比分会一场一场公布。点一下屏幕可以加快，也可以按“跳过”，直接看战绩。',

    styles: '三种选秀方式',
    open: '能力值全都看得见。',
    memory: '你只看得到名字和位置，顺序随机：不显示能力值和惯用手，也不会告诉你传奇是谁。最后，能力值从低到高逐个揭晓，然后给出你的评级。',
    budget: (count) => `你有${coins(count)}，要选七名球员。游戏会替你留出足够的金币，保证你总能选齐。`,

    daily: '每日挑战',
    daily1: '每天一次，所有人抽到的球队都一样：代表队、历代阵容，能力值看得见。你只有一次机会，记得和朋友比一比。最后几轮抽到的球队可能和朋友不同：如果一支球队没有人能打你剩下的空位，就会跳过这支球队。',
  },

  about: {
    title: '关于游戏',
    opinion: '能力值是我们的看法',
    opinion1: '没有人能证明，2004年的守门员碰上今天的边锋会怎么样。每个能力值只针对那支球队、那个年代，是我们借助AI，根据冠军、奖项和进球评出来的。不同意？争一争才有意思。',
    unofficial: '非官方',
    unofficial1: `${APP}是一款球迷游戏，和任何协会、俱乐部或球员都没有关系，也没有得到他们的认可。名字只用来说明谁在哪里打过球。`,
    sources: '资料从哪里来',
    sources1: '姓名、球队、年份、位置和荣誉大多来自Wikidata和Wikipedia，部分来自协会、俱乐部和报纸的网页。每项荣誉我们都对照网页再核对了一遍，但对照的多数还是Wikipedia，所以仍然可能有错。能力值是我们自己定的。',
    free: '免费，没有广告',
    free1: '游戏里没有任何要花钱的东西，也没有广告。',
    privacy: '你的隐私',
    privacy1: '我们不收集任何信息，没有账号，也没有跟踪。你的选秀进度、战绩和设置都只留在这台设备上，清除应用的数据后就会消失。',
    privacyLink: '隐私政策',
    supportLink: '支持与联系',
    pageFailed: '内容没有加载成功。请检查网络连接并重新加载页面，或直接打开下面的网页：',
    fonts: '字体',
    fonts1: 'Anybody、Familjen Grotesk、Noto Sans JP、Noto Sans KR、Noto Sans HK和Noto Sans SC，全部采用SIL Open Font License。',
    flags: '旗帜',
    flags1: '旗帜上的图案来自country-flag-icons（© 2020 @catamphetamine）和flag-icons（© 2013 Panayiotis Lipiridis），两者都采用MIT License。',
    licences: '许可证全文',
    licencesFailed: '许可证没有加载成功。请检查网络连接，然后重新加载页面。',
  },

  notes,
}

export default cn
