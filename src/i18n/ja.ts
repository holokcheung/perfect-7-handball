/*
 * Japanese. en.ts explains every text and how much room it has, docs/i18n/ja.md the words chosen here.
 *
 * Things to keep in mind when changing a text:
 * - The words of the federation (JHA), League H and the sports papers. Short です／ます in sentences, plain nouns on labels
 *   and buttons. No exclamation marks. あなた only where the sentence falls apart without it.
 * - Full-width marks、。「」（）：？in sentences, a half-width space only behind a ？ in the middle of a text and between a team and
 *   its decade. No space between Japanese and digits or Latin letters.
 * - Match scores and the record both have a hyphen, 28-29 and 9-0. In a sentence the record is said in words: 9戦全勝, 6勝2敗.
 * - Names of teams and players can be Japanese or Latin and need nothing but a particle: に, の, と, で, 戦.
 *   代表 only behind a country, never behind a club.
 * - 予選ラウンド is the group stage. 世界選手権予選 would be the qualifiers, so the two never stand together.
 * - 能力値 is a rating, 評価 the grade at the end, モード one of the three ways to draft.
 * - After a change to a text the Japanese font has to be cut again to the letters in this file.
 */
import type { Pos, Stage } from '../engine/types'
import { APP } from './app'
import type { Texts } from './en'
import { formats } from './format'
import type { Choices, EraWord, NoteTexts, Outcome, StatKey, Tally, TeamWord } from './types'

const locale = 'ja-JP'
const f = formats(locale)

/* ---- Helpers ---- */

const coins = (count: number) => `${count}コイン`
/** Stands alone next to how it ended. 1分 would be read as one minute. */
const draws = (count: number) => `引き分け${count}`

const posName: Record<Pos, string> = { GK: 'ゴールキーパー', LW: '左サイド', LB: '左バック', CB: 'センター', RB: '右バック', RW: '右サイド', PV: 'ポスト' }
/** The codes League H and the federation print next to every player. */
const posShort: Record<Pos, string> = { GK: 'GK', LW: 'LW', LB: 'LB', CB: 'CB', RB: 'RB', RW: 'RW', PV: 'PV' }
/** Where a player is put: into the goal, not into the goalkeeper. */
const spot: Record<Pos, string> = { ...posName, GK: 'ゴール' }
/** A button for each position: "左サイドに置く". */
const each = (verb: string) => Object.fromEntries(Object.entries(spot).map(([p, name]) => [p, name + verb])) as Record<Pos, string>

const era: Record<EraWord, string> = {
  '1970s': '1970年代', '1980s': '1980年代', '1990s': '1990年代', '2000s': '2000年代', '2010s': '2010年代', '2020s': '2020年代', now: '2026-27', legends: 'レジェンド',
}
/** As a label: "スウェーデン 2010年代", "スウェーデンのレジェンド" */
const label = (team: TeamWord, when: EraWord) => `${team.name}${when === 'legends' ? 'の' : ' '}${era[when]}`
/** For screen readers, in one breath: "2010年代のスウェーデン", "2026-27シーズンのスウェーデン", "スウェーデンのレジェンド" */
const squad = (team: TeamWord, when: EraWord) => (when === 'legends' ? label(team, when) : `${era[when]}${when === 'now' ? 'シーズン' : ''}の${team.name}`)
/** The team a player played for: "デンマーク代表", but "THWキール". */
const side = (team: TeamWord) => `${team.name}${team.kind === 'nation' ? '代表' : ''}`

/* Labels that the rules quote, so that both always say the same. */
const say = {
  alltime: '歴代選手', now: '今季メンバー', open: 'イージー', memory: 'ガチ勢', budget: '予算制',
  newTeam: '別チーム', newEra: '別年代', newLegends: '別チームのレジェンド', leaveLegends: '同チームの2000年以降', skip: 'スキップ',
}

const mode = ({ kind, pool, style }: Choices) => [{ nation: '代表チーム', club: 'クラブ' }[kind], say[pool], say[style]].join('、')

/** "9戦全勝", "6勝2敗", "8勝1分0敗", "26勝3分5敗" */
const score = ({ w, d, l }: Tally) => (d || l ? `${w}勝${d ? `${d}分` : ''}${l}敗` : `${w}戦全勝`)
/** The same for screen readers, which would say "one minute" for 1分. */
const inWords = ({ w, d, l }: Tally) => [`${w}勝`, ...(d ? [draws(d)] : []), `${l}敗`].join('、')

/** The name of the game says it: a perfect seven. */
const perfect = 'パーフェクトな7人'
/** How it ended. All nouns, so it reads the same as a headline and after a comma. */
const finish = ({ finish: how, place = 0 }: Outcome) => how === 'league' ? (place === 1 ? 'リーグ優勝' : `リーグ${place}位`) : {
  champion: '世界選手権優勝', silver: '世界選手権準優勝', bronze: '世界選手権3位', fourth: '世界選手権4位',
  'quarter-final': '世界選手権ベスト8', 'main-round': 'メインラウンド敗退', group: '予選ラウンド敗退',
}[how]

const stage: Record<Stage, string> = {
  group: '予選ラウンド', main: 'メインラウンド', quarter: '準々決勝', semi: '準決勝', bronze: '3位決定戦', final: '決勝', league: 'リーグ戦',
}
const decidedBy = { 'extra-time': '延長', 'shoot-out': '7mコンテスト' }
const after = { 'extra-time': '延長戦の末', 'shoot-out': '7mスローコンテストの末' }

const stat: Record<StatKey, { short: string; long: string }> = {
  att: { short: '攻撃', long: '攻撃' },
  ply: { short: '組立', long: '組み立て' },
  def: { short: '守備', long: '守備' },
  spd: { short: '速さ', long: '速さ' },
  sav: { short: 'セーブ', long: 'セーブ' },
  out: { short: '球出し', long: '速攻のパス' },
}

/* ---- The notes on the result. Who x.a and x.b are stands above each note in en.ts. ---- */
const notes: NoteTexts = {
  'gk-wins': [(x) => `${x.a}は、1人で試合に勝たせてくれるGKです`],
  'gk-safe': [(x) => `${x.a}は止めるべきシュートを止め、決まって当然のシュートも何本か防ぎます`, (x) => `ここぞという場面で、${x.a}が止めてくれます`],
  'gk-outlet': [(x) => `${x.a}のロングパス1本で、${x.b}が抜け出します`],
  'gk-hole': [(x) => `${x.a}にゴールを任せるのは、かなり不安です`],
  'gk-short': [(x) => `接戦をものにするには、${x.a}のセーブが足りません`, (x) => `強豪が相手だと、${x.a}は簡単に決められてしまいます`],

  'def-block': [(x) => `${x.a}と${x.b}が中央を封じます`, (x) => `${x.a}と${x.b}の壁は、誰も破れません`],
  'def-line': [() => '中央の守備は、簡単には点を許しません'],
  'def-boss': [(x) => `守備を仕切るのは${x.a}です`],
  'def-nobody': [() => '中央で守れる選手が1人もいません'],
  'def-alone': [(x) => `中央を守っているのは${x.a}だけです`],
  'def-thin': [() => '中央は持ちこたえますが、トップレベルの攻撃にはすき間を突かれます'],
  'def-leaks': [() => 'ボールを速く回されると、中央がすぐに開きます'],

  'shot-both': [(x) => `${x.a}と${x.b}がどちらも9mから決めるので、相手は片側に寄れません`, (x) => `${x.a}を抑えても、反対側から${x.b}が決めます`],
  'shot-star': [(x) => `攻めあぐねたら、${x.a}にボールを預けましょう`],
  'shot-all': [() => 'どのポジションからも点が取れます'],
  'shot-none': [() => '9mからの脅威がないので、相手は引いて待つだけです'],
  'shot-side': [(x) => `ロングシュートは${x.at === 'LB' ? '左' : '右'}の${x.a}頼みで、相手に読まれます`],
  'shot-short': [() => '点が入らない時間帯が長くなりそうです'],

  'play-boss': [(x) => `攻撃のテンポを決めるのは${x.a}です`, (x) => `${x.a}には、相手が気づく前にパスコースが見えています`],
  'play-line': [() => 'バックは3人ともパスが出せるので、ボールが止まりません', () => 'バックに司令塔が3人並んでいます'],
  'play-scorer': [(x) => `${x.a}はまずシュートを狙うので、攻撃を組み立てる選手がいません`],
  'play-nobody': [() => '攻撃を組み立てる選手がいません'],
  'play-alone': [(x) => `${x.a}を徹底マークされると、攻撃が止まります`],

  'pace-wings': [(x) => `インターセプトのたびに、${x.a}と${x.b}が速攻を決めます`, (x) => `ボールを奪った瞬間、${x.a}か${x.b}がもう飛び出しています`],
  'pace-line': [() => '60分間このチームと走り合える相手は、そう多くありません'],
  'pace-slow': [() => 'ボールを失ったあと、戻りが遅いチームです'],
  'pace-wing': [(x) => `速攻で走り切るには、${x.a}はスピード不足です`],
  'wing-finish': [(x) => `${x.a}は、角度のないところからでも決めます`],
  'wing-waste': [(x) => `${x.a}は、${posName[x.at]}でチャンスを逃しそうです`],

  'pivot-both': [(x) => `${x.a}は、ポストでも守備でも同じくらい頼りになります`],
  'pivot-line': [(x) => `6mライン上の${x.a}に、相手は2人がかりです`],
  'pivot-quiet': [(x) => `${x.a}のポストシュートは、あまり期待できません`],
  'pivot-swap': [(x) => `守備のたびに、${x.a}をベンチに下げることになります`],

  together: [(x) => (x.era === 'now' ? `${x.a}と${x.b}は、${side(x.team)}のチームメートです` : `${x.a}と${x.b}は、2人とも${era[x.era]}に${side(x.team)}でプレーしました`)],

  'all-world-class': [() => '7つのポジションすべてがワールドクラスです'],
  balanced: [() => '弱点がどこにもない、めったに見ないチームです'],
  'left-side': [(x) => `${x.a}と${x.b}はどちらも左利きで、右側にぴったりです`],
  'hand-back': [(x) => `${x.a}は右利きなので、右バックではシュートの角度が狭くなります`],
  'hand-wing': [(x) => `${x.a}は右利きなので、右サイドではほとんど角度がありません`],
  'out-many': [(x) => (x.count === 7 ? '7人全員が、本職ではないポジションです' : `7人中${x.count}人が、本職ではないポジションです`)],
  'out-one': [(x) => `${x.a}の本職は${posName[x.main]}ですが、ここでは${posName[x.at]}です`],
  'squad-players': [() => '控え選手が多すぎて、スターが足りません'],
  gap: [(x) => `${x.a}と${x.b}の間には、大きな力の差があります`],
  'thin-spot': [(x) => `この7人でいちばん手薄なのは、${posName[x.at]}です`],
  'best-player': [(x) => `この7人でいちばん光るのは${x.a}です`],
  weakest: [(x) => `相手が狙ってくるのは${x.a}です`],
  'weakest-elite': [(x) => `最強クラスが相手だと、ほころびが出るのは${x.a}かもしれません`],

  'match-goals': [(x) => `${x.team.name}に${x.them - x.us}点差で敗れました`],
  'match-extra': [(x) => `延長戦の末、${x.team.name}に敗れました`],
  'match-shootout': [(x) => `7mスローコンテストの末、${x.team.name}に敗れました`],
  'match-draw': [(x) => `${x.team.name}とは引き分けに終わりました`],
  'match-only': [(x) => `勝てなかったのは、${x.us}-${x.them}の${x.team.name}戦だけです`],
  'match-title': [(x) => `${x.us}-${x.them}の${x.team.name}戦で、優勝を逃しました`],
}

const ja: Texts = {
  locale,

  title: {
    home: APP,
    draft: `ドラフト | ${APP}`,
    run: `試合 | ${APP}`,
    result: `結果 | ${APP}`,
    share: `シェア | ${APP}`,
    how: `遊び方 | ${APP}`,
    about: `このゲームについて | ${APP}`,
    privacy: `プライバシーポリシー | ${APP}`,
    support: `サポート | ${APP}`,
  },
  description: 'ルーレットでチームを決め、選手を選び、7つのポジションを埋めるハンドボールゲーム。あなたの7人は、全試合に勝てますか？',

  back: 'ホームに戻る',
  close: '閉じる',
  sound: '効果音',

  record: ({ w, l }) => `${w}-${l}`,
  recordWord: '勝敗',
  goals: (us, them) => `${us}-${them}`,

  posName,
  posShort,
  era,
  stat,

  home: {
    // The record is set huge above the rest. A line can't begin with の, so there is a space instead, which the app drops there.
    ask: (record) => `${record} 全勝できますか？`,
    lead: 'ルーレットで7チームを引き、1人ずつ選んで優勝へ。',
    language: '言語',
    languageFailed: '言語を読み込めませんでした。通信状況を確認して、ページを再読み込みしてください。',

    kind: {
      legend: '大会',
      nation: { label: '代表チーム', hint: '9試合で2027年世界選手権の優勝を目指します' },
      club: { label: 'クラブ', hint: 'ホームとアウェイで34試合のリーグ戦です' },
    },
    pool: {
      legend: '選手',
      alltime: { label: say.alltime, hint: '2000年以降のチームと年代、たまにレジェンドも' },
      now: { label: say.now, hint: 'どのチームも今季のメンバーで出てきます' },
    },
    style: {
      legend: 'モード',
      open: { label: say.open, hint: '選手の能力値を見ながら選べます' },
      memory: { label: say.memory, hint: '名前とポジションだけ、順番はランダム。評価は最後に' },
      budget: { label: say.budget, hint: (count) => `予算は${coins(count)}、スター選手は高額です` },
    },

    start: 'ドラフト開始',
    resume: 'ドラフト再開',
    progress: (round, choices) => `7人中${round}人目。${mode(choices)}`,
    startNew: '新しいドラフト',
    replace: {
      ask: (round) => `今のドラフトは${round}人目です。新しく始めると、このドラフトは消えます。`,
      yes: '新しく始める',
      no: '今のドラフトを残す',
    },
    best: (o) => `この設定での自己ベスト：${score(o)}、${finish(o)}`,
    noBest: 'この設定での結果はまだありません',
    first: '7人を選んで、約3分',
    perfect: (o, next) => (next
      ? `${score(o)}を達成。次は${{ open: `${say.open}でも`, memory: `${say.memory}モードで`, budget: `${say.budget}で` }[next]}全勝を狙いましょう`
      : `3つのモードすべてで${score(o)}。これ以上はありません`),
    last: '前回の結果を見る',

    more: 'その他',
    how: '遊び方',
    about: 'このゲームについて',
  },

  daily: {
    title: '今日のドラフト',
    date: (iso) => f.day(iso),
    pitch: 'ルーレットは全員共通、挑戦は1日1回',
    going: (round) => `今は7人中${round}人目です`,
    done: (o) => `今日の結果：${score(o)}、${finish(o)}`,
    play: '今日のドラフトに挑戦',
    resume: '再開',
    see: '結果を見る',
    heading: (iso) => `今日のドラフト（${f.day(iso)}）`,
  },
  mode,

  draft: {
    round: (round) => `7人中${round}人目`,
    daily: '今日のドラフト',
    memory: say.memory,
    coins,
    keep: (count) => `残り枠に${count}コイン`,

    spin: '今回のチーム',
    team: label,
    players: (team, when) => `選手リスト：${squad(team, when)}`,
    legends: (team) => `レジェンド登場。2000年より前の${team.name}の名選手たち。どんな選手かは名前の下に。`,
    legendsMemory: (team) => `レジェンド登場。2000年より前の${team.name}の名選手たち。ヒントなしでわかりますか？`,

    newTeam: say.newTeam,
    newEra: say.newEra,
    newLegends: say.newLegends,
    leaveLegends: say.leaveLegends,
    left: (count) => `あと${count}回`,
    nowhere: '候補なし',

    show: '表示',
    all: '全ポジション',
    sort: '並べ替え',
    sorts: { ovr: '総合力順', att: '攻撃順', ply: '組み立て順', def: '守備順', spd: '速さ順', name: '名前順', price: 'コインの多い順' },

    // True for every reason: he can't play there, or he costs too much.
    nobody: (p) => `このチームに、今選べる${p ? `${posName[p]}の` : ''}選手はいません`,
    showAll: '全ポジションを表示',
    blocked: { taken: '選択済み', 'no-position': '空きなし', 'too-expensive': 'コイン不足' },

    hand: { L: '左利き', R: '右利き' },
    place: each('に置く'),
    cost: (points) => `マイナス${points}点`,
    move: each('へ移す'),
    canMove: '移動先のポジションを選択',
    cantMove: 'ほかに移せるポジションなし',

    spun: (round, team, when) => `7人中${round}人目：${squad(team, when)}${when === 'legends' ? '、2000年より前の名選手たち' : ''}。`,
    selected: (name, open) => `${name}がプレーできるのは${f.or(open.map((p) => posName[p]))}です。`,
    placed: (name, p) => `${name}を${spot[p]}に置きました。`,
    complete: '7人がそろいました。',
    moved: (p) => `${spot[p]}へ移しました。`,
    spotOpen: (p) => `${posName[p]}：空き。ここに置ける選手だけを表示`,
    spotTaken: (p, name, rating) => `${posName[p]}：${name}${rating === undefined ? '' : `、${rating}`}。選択すると移せます`,
    spotPlace: (name, p) => `${name}を${spot[p]}に置く`,
  },

  player: ({ name, pos: all, as, legend, numbers, coins: price }) =>
    [
      as ? `${posName[as.pos]}：${name}` : name,
      as ? squad(as.team, as.era) : all.map((p) => posName[p]).join('、'),
      ...(legend ? [as ? legend.fact : `${era[legend.decade]}のレジェンド、${legend.fact}`] : []),
      ...(numbers ? [`総合力${numbers.ovr}`, ...numbers.stats.map((s) => `${stat[s.key].long}${s.value}`)] : []),
      ...(price === undefined ? [] : [coins(price)]),
    ].join('、'),
  spot: (p, name, rating) => `${posName[p]}：${name ?? '空き'}${rating === undefined ? '' : `、${rating}`}`,

  run: {
    heading: { nation: '世界選手権', club: 'リーグ戦' },
    cup: '2027年世界選手権',
    match: (now, total) => `${total}試合中${now}試合目`,
    play: { nation: '世界選手権に挑む', club: 'リーグ戦に挑む' },
    skip: say.skip,
    see: '結果を見る',
    seeScore: '評価を見る',
  },

  stage,
  decidedBy,
  // "準決勝、デンマークに延長戦の末31-30で勝利", "リーグ戦アウェイ、ヴェスプレームと28-28で引き分け"
  matchAloud: (m) =>
    `${stage[m.stage]}${m.home === undefined ? '' : m.home ? 'ホーム' : 'アウェイ'}、${m.opponent.name}${m.result === 'D' ? 'と' : 'に'}${m.decidedBy ? after[m.decidedBy] : ''}${m.us}-${m.them}で${{ W: '勝利', D: '引き分け', L: '敗戦' }[m.result]}`,

  result: {
    finish,
    perfect,
    draws,
    headline: (o) => `${finish(o)}${o.d ? `、${draws(o.d)}` : ''}`,
    recordAloud: inWords,
    aloud: (o) => `${o.perfect ? `${perfect}。` : ''}${inWords(o)}。${finish(o)}。`,
    newBest: '自己ベスト',
    grade: (grade, ovr) => `評価${grade}、チーム総合力${ovr}`,

    lines: 'チームの能力値',
    line: { goalkeeping: 'GK', defence: '守備', attack: '攻撃', playmaking: '組み立て', pace: '速さ' },
    // 収穫 and 課題 are what a Japanese coach talks about after a match. 課題 fits a defeat and a draw too many.
    wonIt: '勝因',
    worked: '収穫',
    cost: '課題',
    close: '危なかったところ',
    picky: 'あえて言うなら',
    seven: 'あなたの7人',
    as: (p, team, when) => `${posShort[p]}、${when ? label(team, when) : team.name}`,
    matches: '試合結果',
    sides: { home: { short: 'H', long: 'ホーム' }, away: { short: 'A', long: 'アウェイ' } },

    tables: '順位表',
    table: { group: (id) => `グループ${id}`, main: (id) => `メインラウンド${id}`, league: () => '最終順位' },
    columns: {
      place: { short: '順', long: '順位' },
      team: 'チーム',
      played: { short: '試', long: '試合数' },
      w: { short: '勝', long: '勝ち' },
      d: { short: '分', long: '引き分け' },
      l: { short: '敗', long: '負け' },
      diff: { short: '差', long: '得失点差' },
      pts: { short: '点', long: '勝点' },
    },
    points: ({ pts }) => `${pts}`,

    change: '設定を変える',
    share: 'シェア',
    again: 'もう一度',
    another: '新しいドラフト',
    resume: 'ドラフト再開',
  },

  share: {
    title: 'あなたの7人をシェア',
    alt: 'コートに並んだあなたの7人と、戦績、評価',
    copy: 'テキストをコピー',
    copied: 'テキストをコピーしました',
    copyBlocked: 'ここではコピーできません。テキストを選択してください',
    save: '画像を保存',
    saved: '画像を保存しました',
    copyImage: '画像をコピー',
    imageCopied: '画像をコピーしました',
    dare: { perfect: 'あなたにもできますか？', beat: 'これを超えられますか？', better: 'もっと上に行けますか？' },
    first: (o) => `${APP}${o.daily ? `、今日のドラフト（${f.date(o.daily)}）` : ''}：${score(o)}、${finish(o)}`,
    last: (o) => `評価${o.grade}、大黒柱は${o.star}${o.style === 'memory' ? `。${say.memory}モード、名前だけで選びました` : ''}`,
  },

  broken: {
    title: 'シュートが枠を外れました',
    text: '保存データに合わないところがあり、先に進めません。最初からやり直すと、この端末にあるドラフトと結果は消えます。',
    fresh: '最初からやり直す',
    again: 'まずもう一度試す',
  },

  how: {
    title: '遊び方',
    draft: 'ドラフト',
    step1: `毎回、ルーレットでチームが決まります。「${say.alltime}」では年代も一緒に決まります。たとえば、2000年代のスウェーデンです。`,
    step2: 'そのチームから1人を選び、その選手ができる空きポジションに置きます。選手のポジションは、最初に書いてあるのが本職です。ポストは、ピヴォット（PV）のことです。本職以外のポジションに置くと、能力値が2点下がります。',
    step3: 'これを7回くり返すと、ドラフトは終わりです。それまでは、置いた選手を、その選手ができる別の空きポジションへ移せます。',
    rerolls: `チームが気に入らなければ、引き直せます。「${say.alltime}」では、1ゲームに「${say.newTeam}」が1回、「${say.newEra}」が1回。「${say.now}」では「${say.newTeam}」が2回です。`,

    legends: 'レジェンド',
    legends1: `「${say.alltime}」で出るのは、2000年から現在までのチームです。ただし、約8回に1回はレジェンドが出ます。あるチームの、2000年より前の名選手たちです。知らなくても大丈夫。どんな選手だったかは、名前の下の1行でわかります。「${say.memory}」だけは、この1行がありません。`,
    legends2: `ほかの選手がいいですか？ 「${say.newLegends}」を押すと、別のチームのレジェンドが出ます。「${say.leaveLegends}」を押すと、レジェンドをやめて、同じチームの2000年以降の年代に変わります。その年代のメンバーがあるチームだけです。`,

    good: '強い7人の条件',
    good1: '最も重要なのはゴールキーパー、次がセンターです。ただ、点は取れても守れない7人では、なかなか頂点に届きません。チームの力はGK、守備、攻撃、組み立て、速さの5つで決まり、どれか1つでも低いと全体が下がります。',
    good2: '同じチーム、同じ年代の選手が2人いると、少しだけプラスになります。右利きの選手は右側だとシュートの角度が狭くなるので、右側には左利きを探しましょう。',

    matches: '試合',
    matches1: '代表チームでは、実際の組み合わせで2027年世界選手権を戦います。あなたの7人は、どこか1つのグループの、最も力の劣るチームと入れ替わります。9-0、つまり9戦全勝なら、パーフェクトな優勝です。',
    matches2: 'クラブでは、現在の強豪17クラブを相手に、ホームとアウェイのリーグ戦を戦います。パーフェクトなシーズンは34-0、つまり34戦全勝。THWキールが2011-12シーズンのブンデスリーガで達成しています。',
    matches3: `結果は1試合ずつ出ます。画面をタップすると速くなり、「${say.skip}」を押すとすぐに結果が見られます。`,

    styles: '3つのモード',
    open: '選手の能力値がすべて見えます。',
    memory: '見えるのは名前とポジションだけで、順番はランダムです。能力値も利き手も、レジェンドがどんな選手だったかも出ません。最後に、能力値が低いほうから1つずつ開き、そのあと評価が出ます。',
    budget: (count) => `予算は${coins(count)}、これで7人を選びます。必ず7人そろえられるように、残りのポジションに必要な分はゲームが取っておきます。`,

    daily: '今日のドラフト',
    daily1: 'ルーレットは1日1回、全員共通です。代表チーム、歴代選手、能力値ありで行います。挑戦できるのは1回だけなので、友だちと比べてみましょう。空きポジションに合う選手がいないチームは飛ばされるため、最後のほうは友だちと違うチームが出ることもあります。',
  },

  about: {
    title: 'このゲームについて',
    opinion: '能力値は私たちの主観です',
    opinion1: '2004年のゴールキーパーが今のサイドの選手を相手にどうなるかは、誰にも証明できません。能力値はそのチーム、その年代でのもので、タイトル、個人賞、得点をもとに、AIの助けも借りて決めました。異論も大歓迎です。それも楽しみのうちですから。',
    unofficial: '非公式',
    unofficial1: `${APP}はファンゲームです。連盟、クラブ、選手とは一切関係がなく、承認も受けていません。名前は、誰がどこでプレーしたかを示すために使っています。`,
    sources: 'データの出典',
    sources1: '名前、チーム、年、ポジション、タイトルは、主にWikidataとWikipedia、一部は連盟、クラブ、新聞のページによるものです。タイトルと受賞歴はすべてウェブページでもう一度確かめましたが、確認先の多くはWikipediaなので、まだ間違いがあるかもしれません。能力値は私たちが決めたものです。',
    free: '無料、広告なし',
    free1: '課金も広告もありません。',
    privacy: 'プライバシー',
    privacy1: 'データは一切集めていません。アカウントもトラッキングもありません。ドラフト、結果、設定はこの端末だけに保存され、アプリのデータを消すとなくなります。',
    privacyLink: 'プライバシーポリシー',
    supportLink: 'サポートとお問い合わせ',
    pageFailed: '文章を読み込めませんでした。通信状況を確認してページを再読み込みするか、次のページを直接開いてください。',
    fonts: 'フォント',
    fonts1: 'Anybody、Familjen Grotesk、Noto Sans JP、Noto Sans KR、Noto Sans HK、Noto Sans SC。すべてSIL Open Font Licenseで提供されています。',
    flags: '旗',
    flags1: '旗の紋章は、country-flag-icons（© 2020 @catamphetamine）とflag-icons（© 2013 Panayiotis Lipiridis）のものです。どちらもMIT Licenseで提供されています。',
    licences: 'ライセンス全文',
    licencesFailed: 'ライセンスを読み込めませんでした。通信状況を確認して、ページを再読み込みしてください。',
  },

  notes,
}

export default ja
