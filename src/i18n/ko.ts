/*
 * Korean. en.ts explains every text and how much room it has, docs/i18n/ko.md the words chosen here.
 *
 * Things to keep in mind when changing a text:
 * - Friendly 해요 style in sentences, nouns on buttons and labels. No exclamation marks, and nobody is called 당신.
 * - 이/가, 을/를, 은/는, 와/과, (으)로, 이에요/예요 change with the last sound of the word before. Nobody knows the last sound of a
 *   name, a team or a score that the app fills in, so none of them may stand right behind one. Put 선수, 팀, 자리 or 전 in between:
 *   "Hansen 선수가", "덴마크전 승리", "피벗 자리로". Always safe: 의, 에, 에게, 만, 도, 까지, 보다.
 * - The score of a match is 28-29, the record in a sentence is said in words: 9전 전승, 8승 1무, 6승 2패.
 *   Never 무패 for a perfect record, because it allows draws, and never 연패, which means titles in a row and defeats in a row.
 * - A number and its counter are one word: 9경기, 7명. Only 코인 is set apart: 100 코인.
 * - A Hangul letter is as wide as two Latin letters.
 */
import type { Pos, Stage } from '../engine/types'
import { APP } from './app'
import type { Texts } from './en'
import { formats } from './format'
import type { Choices, EraWord, NoteTexts, Outcome, StatKey, Tally, TeamWord } from './types'

const locale = 'ko-KR'
const f = formats(locale)

/* ---- Helpers ---- */

const coins = (count: number) => `${count} 코인`
/** Stands alone next to how it ended. */
const draws = (count: number) => `${count}무`

const posName: Record<Pos, string> = { GK: '골키퍼', LW: '레프트윙', LB: '레프트백', CB: '센터백', RB: '라이트백', RW: '라이트윙', PV: '피벗' }
/** Korean squad lists use the Latin codes themselves. */
const posShort: Record<Pos, string> = { GK: 'GK', LW: 'LW', LB: 'LB', CB: 'CB', RB: 'RB', RW: 'RW', PV: 'PV' }

const era: Record<EraWord, string> = {
  '1970s': '1970년대', '1980s': '1980년대', '1990s': '1990년대', '2000s': '2000년대', '2010s': '2010년대', '2020s': '2020년대', now: '2026/27', legends: '레전드',
}
/** As a label: "스웨덴 2010년대", "스웨덴 레전드" */
const label = (team: TeamWord, when: EraWord) => `${team.name} ${era[when]}`
/** For screen readers, in one breath: "2010년대 스웨덴", "2026/27 시즌 스웨덴", "스웨덴 레전드" */
const squad = (team: TeamWord, when: EraWord) => (when === 'legends' ? label(team, when) : `${era[when]}${when === 'now' ? ' 시즌' : ''} ${team.name}`)

/* Labels that the rules quote, so that both always say the same. */
const say = {
  alltime: '역대 선수', now: '현역 선수', open: '쉬움', memory: '핸잘알', budget: '샐러리캡',
  newLegends: '다른 팀 레전드', leaveLegends: '같은 팀, 2000년 이후', skip: '건너뛰기',
}

const mode = ({ kind, pool, style }: Choices) => [{ nation: '국가대표', club: '클럽' }[kind], say[pool], say[style]].join(', ')

/** "9전 전승", "6승 2패", "8승 1무", "26승 3무 5패" */
const score = ({ w, d, l }: Tally) => {
  if (!d && !l) return `${w}전 전승`
  if (!w && !d) return `${l}전 전패`
  return [w && `${w}승`, d && `${d}무`, l && `${l}패`].filter(Boolean).join(' ')
}

/** The name of the game says it: a perfect seven. */
const perfect = '퍼펙트 세븐'
/** How it ended. All nouns, so it reads the same as a headline and after a comma. 세계선수권 has to be there: the line is shared as text. */
const finish = ({ finish: how, place = 0 }: Outcome) => how === 'league' ? (place === 1 ? '리그 우승' : `리그 ${place}위`) : {
  champion: '세계선수권 우승', silver: '세계선수권 은메달', bronze: '세계선수권 동메달', fourth: '세계선수권 4위',
  'quarter-final': '세계선수권 8강 탈락', 'main-round': '세계선수권 결선리그 탈락', group: '세계선수권 조별리그 탈락',
}[how]

const stage: Record<Stage, string> = {
  group: '조별리그', main: '결선리그', quarter: '8강', semi: '준결승', bronze: '동메달 결정전', final: '결승', league: '리그',
}
const decidedBy = { 'extra-time': '연장전', 'shoot-out': '승부던지기' }

const stat: Record<StatKey, { short: string; long: string }> = {
  att: { short: '공격', long: '공격' },
  ply: { short: '조율', long: '경기 조율' },
  def: { short: '수비', long: '수비' },
  spd: { short: '스피드', long: '스피드' },
  sav: { short: '선방', long: '선방' },
  out: { short: '롱패스', long: '롱패스' },
}

/* ---- The notes on the result. Who x.a and x.b are stands above each note in en.ts. ---- */
const notes: NoteTexts = {
  'gk-wins': [(x) => `${x.a} 선수의 선방만으로 이기는 경기가 있어요`],
  'gk-safe': [(x) => `${x.a} 선수는 막을 슛은 막고, 못 막을 슛도 가끔 막아요`, (x) => `꼭 필요한 순간에 ${x.a} 선수가 하나 막아 줘요`],
  'gk-outlet': [(x) => `${x.a}의 롱패스 한 번이면 ${x.b} 선수는 벌써 골문 앞이에요`],
  'gk-hole': [(x) => `${x.a} 선수에게만 맡기기엔 골문이 너무 불안해요`],
  'gk-short': [(x) => `접전에서 ${x.a} 선수가 승리를 지켜 주긴 어려워요`, (x) => `강팀을 만나면 ${x.a} 선수가 지키는 골문이 너무 쉽게 열려요`],

  'def-block': [(x) => `${x.a}, ${x.b} 두 선수가 가운데를 꽉 막아요`, (x) => `${x.a}, ${x.b} 두 선수가 버티면 아무도 그냥 못 지나가요`],
  'def-line': [() => '가운데 수비가 쉬운 골은 내주지 않아요'],
  'def-boss': [(x) => `수비는 ${x.a} 선수가 지휘해요`],
  'def-nobody': [() => '가운데에 수비할 선수가 한 명도 없어요'],
  'def-alone': [(x) => `가운데를 ${x.a} 선수 혼자 막고 있어요`],
  'def-thin': [() => '가운데는 버티지만, 공격이 강한 팀은 빈틈을 찾아내요'],
  'def-leaks': [() => '상대 패스가 빨라지면 가운데가 바로 열려요'],

  'shot-both': [(x) => `${x.a}, ${x.b} 두 선수 모두 9m에서 넣으니 한쪽만 막을 수가 없어요`, (x) => `${x.a} 선수를 막으면 반대쪽에서 ${x.b} 선수가 넣어요`],
  'shot-star': [(x) => `공격이 안 풀릴 땐 ${x.a}에게 맡기면 돼요`],
  'shot-all': [() => '어느 포지션에서든 골이 나와요'],
  'shot-none': [() => '9m에서 위협이 없으니 상대는 6m 라인에 내려앉아 기다려요'],
  'shot-side': [(x) => `중거리 슛이 ${x.a} 선수 쪽에만 몰려서 상대가 금방 읽어요`],
  'shot-short': [() => '골이 한참 안 터지는 시간이 꼭 와요'],

  'play-boss': [(x) => `경기 템포는 ${x.a} 선수가 정해요`, (x) => `수비가 알아채기 전에 ${x.a} 선수는 벌써 패스 길을 보고 있어요`],
  'play-line': [() => '레프트백, 센터백, 라이트백 모두 패스가 좋아서 공이 멈추지 않아요', () => '백 세 명이 모두 플레이메이커예요'],
  'play-scorer': [(x) => `${x.a} 선수는 슛이 먼저인데, 공격을 풀어 줄 다른 선수가 없어요`],
  'play-nobody': [() => '공격을 조율할 선수가 없어요'],
  'play-alone': [(x) => `${x.a} 선수만 묶이면 공격이 멈춰요`],

  'pace-wings': [(x) => `공만 뺏으면 ${x.a}, ${x.b} 두 선수가 속공으로 연결해요`, (x) => `스틸 하나면 ${x.a} 선수든 ${x.b} 선수든 벌써 뛰쳐나가 있어요`],
  'pace-line': [() => '60분 내내 이 팀만큼 뛸 수 있는 팀은 많지 않아요'],
  'pace-slow': [() => '공을 잃으면 수비로 돌아오는 게 느려요'],
  'pace-wing': [(x) => `${x.a} 선수는 속공을 마무리하기엔 느려요`],
  'wing-finish': [(x) => `${x.a} 선수는 각이 없는 곳에서도 넣어요`],
  'wing-waste': [(x) => `${posName[x.at]} ${x.a} 선수가 아까운 찬스를 자주 놓쳐요`],

  'pivot-both': [(x) => `${x.a} 선수는 6m 라인에서도 수비에서도 똑같이 강해요`],
  'pivot-line': [(x) => `${x.a} 선수가 6m 라인에서 수비 두 명을 묶어 놔요`],
  'pivot-quiet': [(x) => `${x.a} 선수에게 6m 라인에서 많은 골을 기대하긴 어려워요`],
  'pivot-swap': [(x) => `수비할 때마다 ${x.a} 선수를 교체해야 해요`],

  // 출신 says that both belonged to the team in that decade, not that they were there together.
  together: [(x) => (x.era === 'now'
    ? `${x.a}, ${x.b} 두 선수는 지금 ${x.team.name}${x.team.kind === 'nation' ? ' 대표팀' : ''}에서 함께 뛰고 있어요`
    : `${x.a}, ${x.b} 두 선수 모두 ${era[x.era]} ${x.team.name}${x.team.kind === 'nation' ? ' 대표팀' : ''} 출신이에요`)],

  'all-world-class': [() => '일곱 자리 모두 월드클래스예요'],
  balanced: [() => '약한 자리가 하나도 없는, 정말 보기 드문 팀이에요'],
  'left-side': [(x) => `왼손잡이 ${x.a}, ${x.b} 두 선수가 오른쪽에 제대로 섰어요`],
  'hand-back': [(x) => `${x.a} 선수는 오른손잡이라 라이트백에서는 각도가 좁아져요`],
  'hand-wing': [(x) => `${x.a} 선수는 오른손잡이라 라이트윙에서는 각이 잘 안 나와요`],
  'out-many': [(x) => (x.count === 7 ? '7명 모두 원래 자리가 아니에요' : `7명 중 ${x.count}명이 원래 자리가 아니에요`)],
  'out-one': [(x) => `원래 ${posName[x.main]}인 ${x.a} 선수가 여기서는 ${posName[x.at]} 자리에 섰어요`],
  'squad-players': [() => '평범한 선수는 많은데 스타가 부족해요'],
  gap: [(x) => `${x.a}, ${x.b} 두 선수의 실력 차가 꽤 커요`],
  'thin-spot': [(x) => `일곱 자리 중 ${posName[x.at]} 쪽이 가장 아쉬워요`],
  'best-player': [(x) => `이 팀에서 가장 빛나는 건 ${x.a} 선수예요`],
  weakest: [(x) => `상대는 ${x.a} 선수 쪽을 집중 공략해요`],
  'weakest-elite': [(x) => `최강팀을 만나면 ${x.a} 선수 쪽이 흔들릴 수 있어요`],

  'match-goals': [(x) => `${x.team.name}전에서 ${x.them - x.us}골이 모자랐어요`],
  'match-extra': [(x) => `${x.team.name}전은 연장전 끝에 졌어요`],
  'match-shootout': [(x) => `${x.team.name}전은 승부던지기 끝에 졌어요`],
  'match-draw': [(x) => `${x.team.name}전은 무승부에 그쳤어요`],
  'match-only': [(x) => `못 이긴 경기는 ${x.team.name}전(${x.us}-${x.them}) 하나뿐이에요`],
  'match-title': [(x) => `${x.team.name}전(${x.us}-${x.them})에서 우승을 놓쳤어요`],
}

const ko: Texts = {
  locale,

  title: {
    home: APP,
    draft: `드래프트, ${APP}`,
    run: `경기, ${APP}`,
    result: `결과, ${APP}`,
    share: `공유, ${APP}`,
    how: `게임 방법, ${APP}`,
    about: `게임 정보, ${APP}`,
    privacy: `개인정보 처리방침, ${APP}`,
    support: `도움말 및 문의, ${APP}`,
  },
  description: '팀을 뽑고, 선수를 고르고, 일곱 자리를 채워 보세요. 내가 뽑은 핸드볼 베스트 7, 전승할 수 있을까요?',

  back: '첫 화면으로',
  close: '닫기',
  sound: '효과음',

  record: ({ w, l }) => `${w}-${l}`,
  // A bare 9-0 is the score of a match in Korea. This says what the two figures are: wins and losses.
  recordWord: '승-패',
  goals: (us, them) => `${us}-${them}`,

  posName,
  posShort,
  era,
  stat,

  home: {
    // 전승 stands right behind the huge record, so nobody takes 9-0 for the score of a match.
    ask: (record) => `일곱 명으로 ${record} 전승, 가능할까요?`,
    lead: '팀을 일곱 번 뽑아 팀마다 한 명씩 데려온 다음, 우승에 도전하세요.',
    language: '언어',
    languageFailed: '언어를 불러오지 못했어요. 인터넷 연결을 확인하고 페이지를 새로고침해 주세요.',

    kind: {
      legend: '대회',
      nation: { label: '국가대표', hint: '9경기, 2027 세계선수권 우승에 도전' },
      club: { label: '클럽', hint: '홈과 원정을 오가는 리그 시즌 34경기' },
    },
    pool: {
      legend: '선수',
      alltime: { label: say.alltime, hint: '2000년 이후의 팀과 시대, 가끔은 레전드' },
      now: { label: say.now, hint: '모든 팀이 이번 시즌 선수단으로 나와요' },
    },
    style: {
      legend: '모드',
      open: { label: say.open, hint: '능력치를 다 보면서 뽑아요' },
      memory: { label: say.memory, hint: '이름과 포지션만, 순서는 무작위. 능력치는 마지막에 공개' },
      budget: { label: say.budget, hint: (count) => `${coins(count)}으로 7명, 스타는 비싸요` },
    },

    start: '드래프트 시작',
    resume: '이어서 하기',
    progress: (round, choices) => `7라운드 중 ${round}라운드. ${mode(choices)}`,
    startNew: '새 드래프트 시작',
    replace: {
      ask: (round) => `지금 ${round}라운드예요. 새로 시작하면 이 드래프트는 지워져요.`,
      yes: '새로 시작',
      no: '그대로 두기',
    },
    best: (o) => `이 설정의 최고 기록: ${score(o)}, ${finish(o)}`,
    noBest: '이 설정으로는 아직 기록이 없어요',
    first: '일곱 번 고르기, 3분 정도',
    // The easy one comes last, so when it is next, it is the only one left.
    perfect: (o, next) => (next
      ? `${score(o)} 달성. ${next === 'open' ? `이제 ${say.open}만 남았어요` : `이제 ${say[next]} 모드에 도전해 보세요`}`
      : `세 가지 모드 모두 ${score(o)}, 더 오를 곳이 없어요`),
    last: '지난 결과 보기',

    more: '더 보기',
    how: '게임 방법',
    about: '게임 정보',
  },

  daily: {
    title: '오늘의 드래프트',
    date: (iso) => f.day(iso),
    pitch: '모두 같은 팀이 나와요, 기회는 하루 한 번',
    going: (round) => `7라운드 중 ${round}라운드 진행 중`,
    done: (o) => `오늘 기록: ${score(o)}, ${finish(o)}`,
    play: '오늘의 드래프트 시작',
    resume: '이어서 하기',
    see: '결과 보기',
    // The day stays in one piece, so a line ends behind the comma.
    heading: (iso) => `오늘의 드래프트, ${f.day(iso).replaceAll(' ', '\u00A0')}`,
  },
  mode,

  draft: {
    round: (round) => `라운드 ${round}/7`,
    daily: '오늘의 드래프트',
    memory: say.memory,
    coins,
    keep: (count) => `남겨 둘 코인 ${count}`,

    spin: '이번 팀',
    team: label,
    players: (team, when) => `선수 명단: ${squad(team, when)}`,
    legends: (team) => `흔치 않은 기회, 2000년 이전 ${team.name} 레전드예요. 이름 아래에 소개가 나와요.`,
    legendsMemory: (team) => `흔치 않은 기회, 2000년 이전 ${team.name} 레전드예요. 힌트는 없어요. 누군지 알겠어요?`,

    newTeam: '팀 바꾸기',
    newEra: '시대 바꾸기',
    newLegends: say.newLegends,
    leaveLegends: say.leaveLegends,
    left: (count) => `${count}번 남음`,
    nowhere: '바꿀 수 없음',

    show: '보기',
    all: '모든 포지션',
    sort: '정렬',
    sorts: { ovr: '종합 높은 순', att: '공격 높은 순', ply: '조율 높은 순', def: '수비 높은 순', spd: '스피드 높은 순', name: '이름순', price: '비싼 순' },

    nobody: (p) => `이 팀에는 지금 ${p ? `${posName[p]} 자리` : '빈자리'}에 넣을 선수가 없어요`,
    showAll: '모든 포지션 보기',
    blocked: { taken: '이미 뽑은 선수', 'no-position': '빈자리 없음', 'too-expensive': '코인 부족' },

    hand: { L: '왼손잡이', R: '오른손잡이' },
    place: {
      GK: '골키퍼로 배치', LW: '레프트윙에 배치', LB: '레프트백에 배치', CB: '센터백에 배치',
      RB: '라이트백에 배치', RW: '라이트윙에 배치', PV: '피벗에 배치',
    },
    cost: (points) => `${points}점 감점`,
    move: {
      GK: '골키퍼로 이동', LW: '레프트윙으로 이동', LB: '레프트백으로 이동', CB: '센터백으로 이동',
      RB: '라이트백으로 이동', RW: '라이트윙으로 이동', PV: '피벗으로 이동',
    },
    canMove: '새 자리를 고르세요',
    cantMove: '옮길 수 있는 빈자리가 없어요',

    spun: (round, team, when) => `7라운드 중 ${round}라운드: ${when === 'legends' ? '2000년 이전 ' : ''}${squad(team, when)}.`,
    selected: (name, open) => `${name} 선수는 ${f.or(open.map((p) => posName[p]))} 자리에 설 수 있어요.`,
    placed: (name, p) => `${name} 선수를 ${posName[p]} 자리에 배치했어요.`,
    complete: '일곱 자리가 모두 찼어요.',
    moved: (p) => `${posName[p]} 자리로 옮겼어요.`,
    spotOpen: (p) => `${posName[p]}: 비어 있음. 이 자리에 설 수 있는 선수만 보기`,
    spotTaken: (p, name, rating) => `${posName[p]}: ${name}${rating === undefined ? '' : `, ${rating}`}. 선택하면 자리를 옮길 수 있어요`,
    spotPlace: (name, p) => `${name} 선수를 ${posName[p]} 자리에 배치`,
  },

  player: ({ name, pos: all, as, legend, numbers, coins: price }) =>
    [
      as ? `${posName[as.pos]}: ${name}` : name,
      ...(as ? [squad(as.team, as.era)] : all.map((p) => posName[p])),
      ...(legend ? [as ? legend.fact : `${era[legend.decade]} 레전드, ${legend.fact}`] : []),
      ...(numbers ? [`종합 ${numbers.ovr}`, ...numbers.stats.map((s) => `${stat[s.key].long} ${s.value}`)] : []),
      ...(price === undefined ? [] : [coins(price)]),
    ].join(', '),
  spot: (p, name, rating) => `${posName[p]}: ${name ?? '비어 있음'}${rating === undefined ? '' : `, ${rating}`}`,

  run: {
    heading: { nation: '세계선수권', club: '리그 시즌' },
    cup: '2027 세계선수권',
    match: (now, total) => `${total}경기 중 ${now}번째 경기`,
    play: { nation: '세계선수권 출전', club: '시즌 시작' },
    skip: say.skip,
    see: '결과 보기',
    seeScore: '능력치 공개',
  },

  stage,
  decidedBy,
  // "준결승, 덴마크, 연장전 끝에 31-30 승리", "리그 원정경기, 베스프렘, 28-28 무승부"
  matchAloud: (m) =>
    `${stage[m.stage]}${m.home === undefined ? '' : m.home ? ' 홈경기' : ' 원정경기'}, ${m.opponent.name}, ${m.decidedBy ? `${decidedBy[m.decidedBy]} 끝에 ` : ''}${m.us}-${m.them} ${{ W: '승리', D: '무승부', L: '패배' }[m.result]}`,

  result: {
    finish,
    perfect,
    draws,
    headline: (o) => `${finish(o)}${o.d ? `, ${draws(o.d)}` : ''}`,
    recordAloud: score,
    aloud: (o) => `${o.perfect ? `${perfect}. ` : ''}${score(o)}. ${finish(o)}.`,
    newBest: '최고 기록 경신',
    grade: (grade, ovr) => `${grade} 등급, 팀 종합 ${ovr}`,

    lines: '우리 팀 능력치',
    line: { goalkeeping: '골키퍼', defence: '수비', attack: '공격', playmaking: '경기 조율', pace: '스피드' },
    wonIt: '우승 비결',
    worked: '잘된 점',
    cost: '아쉬운 점',
    close: '불안했던 점',
    picky: '굳이 흠을 잡자면',
    seven: '내 베스트 7',
    as: (p, team, when) => `${posShort[p]}, ${when ? label(team, when) : team.name}`,
    matches: '경기 결과',
    sides: { home: { short: '홈', long: '홈경기' }, away: { short: '원정', long: '원정경기' } },

    tables: '순위표',
    // Main-round groups come as I to IV. Korean reports count them: 결선리그 2조.
    table: { group: (id) => `조별리그 ${id}조`, main: (id) => `결선리그 ${['I', 'II', 'III', 'IV'].indexOf(id) + 1 || id}조`, league: () => '최종 순위표' },
    columns: {
      place: { short: '순', long: '순위' },
      team: '팀',
      played: { short: '경', long: '경기' },
      w: { short: '승', long: '승' },
      d: { short: '무', long: '무' },
      l: { short: '패', long: '패' },
      diff: { short: '+/-', long: '득실차' },
      pts: { short: '승점', long: '승점' },
    },
    points: ({ pts }) => `${pts}`,

    change: '설정 바꾸기',
    share: '공유',
    again: '다시 하기',
    another: '새 드래프트',
    resume: '하던 드래프트로',
  },

  share: {
    title: '내 베스트 7 공유',
    alt: '코트에 선 내 베스트 7, 전적과 등급',
    copy: '텍스트 복사',
    copied: '텍스트를 복사했어요',
    copyBlocked: '여기서는 복사할 수 없어요. 텍스트를 직접 선택해 주세요',
    save: '이미지 저장',
    saved: '이미지를 저장했어요',
    copyImage: '이미지 복사',
    imageCopied: '이미지를 복사했어요',
    dare: { perfect: '이 기록, 따라올 수 있어요?', beat: '이 기록, 깰 수 있어요?', better: '더 잘할 수 있어요?' },
    first: (o) => `${APP}${o.daily ? ` 오늘의 드래프트(${f.date(o.daily)})` : ''}: ${score(o)}, ${finish(o)}`,
    last: (o) => `${o.grade} 등급, 에이스는 ${o.star}${o.style === 'memory' ? `. ${say.memory} 모드, 이름만 보고 뽑음` : ''}`,
  },

  broken: {
    title: '슛이 골대 위로 넘어갔어요',
    text: '저장된 게임에 맞지 않는 데이터가 있어서 계속할 수 없어요. 새로 시작하면 이 기기에 있는 드래프트와 결과가 지워져요.',
    fresh: '새로 시작',
    again: '일단 다시 시도',
  },

  how: {
    title: '게임 방법',
    draft: '드래프트',
    step1: `라운드마다 팀이 하나 나와요. ‘${say.alltime}’에서는 2000년대 스웨덴처럼 시대도 함께 나와요.`,
    step2: '그 팀에서 선수 한 명을 골라, 뛸 수 있는 빈자리에 배치하세요. 맨 앞에 적힌 것이 주 포지션이에요. 다른 자리에 서면 2점이 깎여요.',
    step3: '일곱 번 고르면 드래프트가 끝나요. 그 전에는 선수를 뛸 수 있는 다른 빈자리로 옮길 수 있어요.',
    rerolls: `나온 팀이 마음에 안 드나요? ‘${say.alltime}’에서는 한 게임에 팀을 한 번, 시대를 한 번 바꿀 수 있어요. ‘${say.now}’에서는 팀을 두 번 바꿀 수 있어요.`,

    legends: '레전드',
    legends1: `‘${say.alltime}’에는 2000년부터 지금까지의 팀이 나와요. 다만 여덟 번에 한 번쯤은 레전드가 나와요. 2000년 이전에 그 팀을 빛낸 스타들이에요. 몰라도 괜찮아요. 이름 아래에 어떤 선수였는지 나오거든요. ‘${say.memory}’만 빼고요.`,
    legends2: `다른 선수를 원하나요? ‘${say.newLegends}’를 누르면 다른 팀의 레전드가 나와요. ‘${say.leaveLegends}’를 누르면 레전드 대신 같은 팀의 2000년 이후 선수들이 나와요. 그런 시대가 있는 팀이라면요.`,

    good: '강한 팀의 조건',
    good1: '가장 중요한 건 골키퍼, 그다음은 센터백이에요. 하지만 수비를 못하는 골잡이 일곱 명으로는 끝까지 가기 어려워요. 골키퍼, 수비, 공격, 경기 조율, 스피드를 평가하는데, 하나만 낮아도 팀 전체를 끌어내려요.',
    good2: '같은 팀, 같은 시대의 선수가 두 명 있으면 서로 조금 도움이 돼요. 오른손잡이가 오른쪽에 서면 각도가 조금 줄어드니, 그쪽에는 왼손잡이를 찾아보세요.',

    matches: '경기',
    matches1: '국가대표는 실제 조 추첨 결과 그대로 2027 세계선수권을 치러요. 내 팀은 한 조에서 가장 약한 팀 대신 들어가요. 9경기를 모두 이기면 전승 우승이에요.',
    matches2: '클럽은 지금 손꼽히는 강팀 17곳을 상대로, 홈과 원정을 오가며 리그 시즌을 치러요. 완벽한 시즌은 34-0, 34전 전승이에요. THW 킬이 2011/12 시즌 분데스리가에서 해냈어요.',
    matches3: `결과는 한 경기씩 나와요. 화면을 누르면 빨라지고, ‘${say.skip}’를 누르면 바로 최종 결과로 가요.`,

    styles: '세 가지 모드',
    open: '모든 능력치가 보여요.',
    memory: '이름과 포지션만 무작위 순서로 보여요. 능력치도, 어느 손으로 던지는지도, 레전드가 어떤 선수였는지도 안 나와요. 마지막에 능력치가 가장 낮은 선수부터 한 명씩 공개되고, 그다음에 등급이 나와요.',
    budget: (count) => `${coins(count)}으로 선수 일곱 명을 뽑아요. 팀을 끝까지 채울 만큼은 게임이 알아서 남겨 둬요.`,

    daily: '오늘의 드래프트',
    daily1: `하루에 한 번, 모두에게 같은 팀이 나와요. 국가대표, ${say.alltime}, ${say.open} 모드로 진행돼요. 기회는 한 번뿐이니 친구들과 비교해 보세요. 마지막 몇 라운드는 친구와 다른 팀이 나올 수도 있어요. 내 빈자리에 맞는 선수가 없는 팀은 건너뛰기 때문이에요.`,
  },

  about: {
    title: '게임 정보',
    opinion: '능력치는 저희 생각이에요',
    opinion1: '2004년의 골키퍼가 요즘 윙을 상대로 어떨지는 아무도 증명할 수 없어요. 능력치는 그 팀, 그 시대에만 해당하고, 우승과 수상 경력, 골 기록을 바탕으로 AI의 도움을 받아 정했어요. 생각이 다르다고요? 그런 얘기를 나누는 것도 재미예요.',
    unofficial: '비공식',
    // 은 fits however the 7 is read, 세븐 or 칠.
    unofficial1: `${APP}은 팬이 만든 게임이에요. 어떤 연맹, 클럽, 선수와도 관계가 없고, 승인을 받은 것도 아니에요. 이름은 누가 어디서 뛰었는지 알려 주기 위해서만 써요.`,
    sources: '자료 출처',
    sources1: '이름, 팀, 연도, 포지션, 수상 경력은 대부분 Wikidata와 Wikipedia에서, 일부는 연맹, 클럽, 신문사의 홈페이지에서 가져왔어요. 수상 경력은 모두 웹페이지와 대조해 한 번 더 확인했어요. 하지만 그때 본 것도 대부분 Wikipedia라서, 틀린 내용이 남아 있을 수 있어요. 능력치는 저희가 정했어요.',
    free: '무료, 광고 없음',
    free1: '돈을 내고 살 것도, 광고도 없어요.',
    privacy: '개인정보',
    privacy1: '아무것도 수집하지 않아요. 계정도, 추적도 없어요. 드래프트와 결과, 설정은 이 기기에만 저장되고, 앱 데이터를 지우면 함께 사라져요.',
    privacyLink: '개인정보 처리방침',
    supportLink: '도움말 및 문의',
    pageFailed: '내용을 불러오지 못했어요. 인터넷 연결을 확인하고 페이지를 새로고침하거나, 아래 페이지를 직접 열어 주세요.',
    fonts: '글꼴',
    fonts1: 'Anybody, Familjen Grotesk, Noto Sans JP, Noto Sans KR, Noto Sans HK, Noto Sans SC. 모두 SIL Open Font License를 따라요.',
    flags: '깃발',
    flags1: '깃발의 문양은 country-flag-icons(© 2020 @catamphetamine)와 flag-icons(© 2013 Panayiotis Lipiridis)에서 가져왔어요. 둘 다 MIT License를 따라요.',
    licences: '라이선스 전문',
    licencesFailed: '라이선스를 불러오지 못했어요. 인터넷 연결을 확인하고 페이지를 새로고침해 주세요.',
  },

  notes,
}

export default ko
