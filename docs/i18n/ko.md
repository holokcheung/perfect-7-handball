# Korean glossary and style sheet (한국어, ko-KR)

For Handball Perfect 7, written for South Korea. Checked on Korean news and sports pages on 26 December 2026 (list at the end), and read a second time the same day by a second reader (section "Second reading"). Where a note says **own choice**, no page settled it and a Korean fan should confirm it. MK is MK스포츠, the one Korean outlet found that reports on European club handball every week.

Written by an AI. No native speaker has confirmed any of it. Where the texts in `src/i18n/ko.ts` and this page differ, the texts are the newer ones.

## Style

- Sentences in friendly **해요** style. No 당신, no 너, no 귀하: leave "you" out. "Your seven" is 내 베스트 7.
- Labels, buttons and player facts are nouns without an ending: 드래프트 시작, 결과 보기, 2007 세계선수권 우승.
- No exclamation marks. No full stop on labels, buttons and facts. Full stop after full sentences.
- Words are separated by spaces as usual. A counter follows its number without a space: 9경기, 203골, 7명, 2점, 1번. **One exception: 코인.** Write 100 코인, a test looks for the space.
- Scores take a hyphen without spaces: 34-27 (all pages read).
- Numbers: 1,503골, 9.3골. Heights keep their digits: 2.10m.
- Years: the bare year in front of a tournament or an award (2007 세계선수권), 년 for a point or a stretch of time (2018년부터, 2009~2015년, 2026년 1월).
- Several years take a middle dot without spaces: 2019·2021·2023 세계선수권 우승.
- Seasons: 2019/20 시즌, with the slash of the English line. MK writes 2025/26 시즌 as well as 2025-26시즌. Stay with the slash.
- Dates come right from the `Intl` helper for ko-KR: 1월 13일 수요일, 1월 13일.
- Lists: `f.or` is good (레프트백, 센터백 또는 피벗). `f.and` gives "8승, 1무 및 1패", which nobody says. Write records by hand: 8승 1무 1패.
- Quotation marks: ‘ ’ for a nickname, “ ” for speech.
- The game's name stays Handball Perfect 7. The sport is 핸드볼. Korean has no capitals, so MVP, IHF, EHF and GK are the only Latin words that belong in a sentence, next to names.
- Widths: a Hangul letter is about as wide as two Latin letters. Count it as two against the room in `en.ts`.

## Particles

이/가, 을/를, 은/는, 와/과, (으)로, (이)나, (이)랑, (이)라, 이에요/예요 change with the last sound of the word before. The app fills in names it cannot read aloud (GOG, US Ivry, Mikkel Hansen), so **none of these may follow a name, a team, or a score that is filled in.**

| Instead of | Write | Why it always works |
|---|---|---|
| {a}이/가, {a}은/는, {a}을/를 | {a} 선수가, {a} 선수는, {a} 선수를 | 선수 takes the particle |
| {a}와/과 {b} | {a}, {b} 두 선수가 | the same |
| {team}이/가 | {team} 팀이 | works for countries and clubs. 대표팀 only where it is surely a country |
| {team}을/를 이기다 | {team}전 승리, {team} 상대로 승리 | 전 and 상대로 never change |
| {score}(으)로 이기다 | {score} 승리 | 28-27로, but 28-26으로 |
| {position}(으)로 | {position} 자리로 | 골키퍼로, but 피벗으로 |
| {name}이에요/예요 | 에이스는 {name} | the name stands last |

Safe right after any name: 의, 에, 에서, 에게, 만, 도, 부터, 까지, 보다, 처럼, 전, a comma, a colon, a bracket.

In a fixed line without a slot, such as a player fact, particles are allowed after a Hangul word, because its sound is known (베를린과 2030년까지 계약). After a Latin name use the safe endings there too: nobody knows how the reader says it.

Ready frames:

- `{team}전 28-27 승리`, `{team}전 1골 차 패배`, `{team}전 무승부`
- `{team} 2010년대`, `{team} 레전드`
- `{a}, {b} 두 선수가 가운데를 막아요`
- `{a}에게 맡기면 돼요`, `{a}의 롱패스 한 번이면 속공이에요`
- `{a}, {b} 두 선수는 지금 {team}에서 함께 뛰고 있어요`
- `{name} 선수는 레프트백, 센터백 또는 피벗 자리에 설 수 있어요`

## Positions

| English | Full name | "Place at" button | "Move to" button | Disc | In a sentence |
|---|---|---|---|---|---|
| goalkeeper | 골키퍼 | 골키퍼로 배치 | 골키퍼로 이동 | GK | 골키퍼 자리에, 골문에 |
| left wing | 레프트윙 | 레프트윙에 배치 | 레프트윙으로 이동 | LW | 레프트윙 자리에 |
| left back | 레프트백 | 레프트백에 배치 | 레프트백으로 이동 | LB | 레프트백 자리에 |
| centre back | 센터백 | 센터백에 배치 | 센터백으로 이동 | CB | 센터백 자리에 |
| right back | 라이트백 | 라이트백에 배치 | 라이트백으로 이동 | RB | 라이트백 자리에 |
| right wing | 라이트윙 | 라이트윙에 배치 | 라이트윙으로 이동 | RW | 라이트윙 자리에 |
| pivot | 피벗 | 피벗에 배치 | 피벗으로 이동 | PV | 피벗 자리에 |

- **Full names:** MK's best seven of the 2025-26 season and the Yonhap report on the H League awards list exactly these seven, written as one word. MK also has 라이트 윙 with a space. Stay with one word.
- **Disc:** Korean reports use the Latin codes themselves. OSEN's squad list for the 2018 Asian Championship has GK, LW, LB, CB, RB, RW and PV behind the names, 엑스포츠뉴스 explains all seven. A Hangul short form does not exist in the pages read. Give the full word to screen readers.
- **피벗 or 피봇?** Both occur. MK, Yonhap and OSEN write 피벗 today, the explainer from 2009 피봇. Use 피벗. 포스트 is an older word.
- **수문장** is the reporters' second word for the goalkeeper. Good for variety in a sentence, not on a label.
- Being in goal: 골문을 지키다. "Who is in goal?" 골문은 누가 지켜요?
- The two side backs are often called 인너 in talk. Too much jargon for a label.
- Players as a group: the three backs by name, 레프트백, 센터백, 라이트백, because 백 라인 is unknown,, 윙 for the wings, 필드 플레이어 for all court players (**own choice**).

## Ratings

| English | Korean | Table, at most 6 letters | Note |
|---|---|---|---|
| attack | 공격 | 공격 | |
| playmaking | 경기 조율 | 조율 | 공격을 조율 is what a centre back does (daum, 엑스포츠뉴스). 경기 운영 is as common. The label is **own choice** |
| defence | 수비 | 수비 | |
| pace | 스피드 | 스피드 | |
| saves | 선방 | 선방 | 선방 is the good save in a sentence, 세이브 the counted one (24세이브) |
| outlet | 롱패스 | 롱패스 | MK about the national goalkeeper: 선방 이후 곧바로 공격으로 연결하는 정확한 롱패스 |
| overall rating | 종합 | 종합 | **Own choice**, as in football games. Long: 종합 능력치 |
| goalkeeping (team line) | 골키퍼 | 골키퍼 | |
| rating, ratings | 능력치 | 능력치 | **Own choice.** The usual word in games |
| grade | 등급 | 등급 | S, A+, A stay as they are: A+ 등급 |

## On the court

| English | Korean | Note |
|---|---|---|
| seven-metre throw | 7m 드로우 | The usual spelling in the press. 7미터 드로우 and 7m 던지기 also turn up. The rule book of the Korean federation writes 7m드로. Stay with 7m 드로우 |
| fast break | 속공 | In a sentence: 속공으로 득점. 역습 is the counter-attack |
| six-metre line | 6m 라인 | The area is 골 에어리어. 라인 is **own choice**, the metres are in every report |
| nine-metre line | 9m 라인 | **Own choice.** 9m 슛 is in MK |
| breakthrough | 돌파 | |
| line shot | 6m 슛 | 6미터 슛 in the statistics |
| wing shot | 윙 슛 | MK: 윙 슛 방어율 |
| shot from the back court | 중거리 슛 | 외곽포 for a shooter in form |
| block | 블록 | The statistics have 슛블록. With a number: 슛블록 2개 |
| steal | 스틸 | |
| assist, assists | 어시스트 | 도움 is just as common. Stay with 어시스트 |
| goal, goals | 골 | 득점 in statistics and for "to score" |
| save percentage | 방어율 | MK also has 선방률 |
| shooting angle | 각도 | 각이 없다: there is no angle. **Own choice** |
| centre block | 가운데 수비 | **Own choice** |
| set a team-mate free | 찬스를 만들어 주다 | 엑스포츠뉴스 |
| empty goal | 빈 골문 | |
| squad player | 평범한 선수 | **Own choice**. 백업 선수 is somebody on the bench |
| the bench | 벤치 | |
| extra time | 연장전 | After a score: 연장전 끝에 |
| shoot-out | 승부던지기 | 경향신문 and OSEN about the 2004 Olympic final. After a score: 승부던지기 끝에. 승부차기 is football |
| left-hander, right-hander | 왼손잡이, 오른손잡이 | |
| captain | 주장 | 캡틴 for variety |
| coach | 감독 | The head coach. 코치 is an assistant |
| out of position | 원래 자리가 아님 | **Own choice.** 2 points less: 2점 감점 |

## Competitions

| English | Korean | Note |
|---|---|---|
| World Championship 2027 | 2027 세계선수권 | In full 세계남자핸드볼선수권대회. "월드컵" is football |
| Olympic Games | 올림픽 | 2016 올림픽, without a space inside |
| European Championship, Euro | 유럽선수권 | 유로 alone is football for most readers |
| Asian Championship | 아시아선수권 | |
| African Championship | 아프리카선수권 | Built like the two above, no page seen |
| Junior World Championship | 주니어 세계선수권 | |
| Asian Games | 아시안게임 | One word in the press |
| National Games (China) | 중국 전국체전 | 스포티비뉴스 on the 15th edition in 2025. Always with 중국: 전국체전 alone is Korea's own event |
| Champions League | 챔피언스리그 | EHF 챔피언스리그 when football could be meant |
| European Cup (before 1993) | 유러피언컵 | Korean Wikipedia has 유러피언 챔피언스컵. The short form is **own choice** |
| European League | 유러피언리그 | MK |
| EHF Cup | EHF컵 | **No page seen**, built like DHB컵 |
| Cup Winners' Cup | 컵위너스컵 | Korean Wikipedia on 윤경신 |
| Challenge Cup, City Cup | 챌린지컵, 시티컵 | **No page seen** |
| Final Four | 파이널4 | MK |
| Bundesliga | 분데스리가 | |
| French, Spanish, Danish league | 프랑스 리그, 스페인 리그, 덴마크 리그 | MK uses the names 스타리그 and 아소발리그, which few readers know |
| German Cup | DHB컵 | MK. First time in a text: 독일 DHB컵 |
| Spanish, Swiss, French cup | 스페인 국왕컵, 스위스컵, 프랑스컵 | Only 국왕컵 was seen |
| draw (Auslosung) | 조 추첨 | Never use 추첨 for the daily draw |
| group stage | 조별리그 | |
| group | A조 | |
| main round | 결선리그 | 서울신문 on the men's World Championship of January 2023 and the women's of December 2021, daum on the 2026 Asian Championship. MK writes 메인 라운드 for European events, 세계일보 had 본선리그 once (January 2023). Second group: 결선리그 2조 |
| quarter-final | 8강 | The match: 8강전 |
| semi-final | 준결승 | 4강 is the last four: 4강 진출 |
| bronze match | 동메달 결정전 | 3·4위전 is just as common |
| final | 결승 | The match: 결승전 |
| champion | 우승 | 우승 팀. 챔피언 is good in a sentence |
| silver, bronze | 은메달, 동메달 | |
| fourth place | 4위 | |
| league, season | 리그, 시즌 | |
| table | 순위표 | |
| points | 승점 | 승점 11점 |
| home, away | 홈, 원정 | Never cut to 원, which says nothing |
| win, draw, loss | 승, 무, 패 | 승리, 무승부, 패배 in sentences |

**Table heads:** 순위, 팀, 경기, 승, 무, 패, 득실, 승점. Where only three Latin letters fit: 순, 경, 승, 무, 패, +/-, 승점.

**The perfect record.** Koreans write a record with its words: 30전 전승, 29승 1무, 15승 1무 14패 (all three from MK). A bare 9-0 is the score of a match, and in handball a silly one.

| English | Korean |
|---|---|
| 9-0 | 9-0, with 승-패 as the small word next to it. In a sentence 9전 전승 |
| 34-0 | 34-0, the same way. In a sentence 34전 전승 |
| Can you go 9-0? (home screen) | 일곱 명으로 9-0 전승, 가능할까요? |
| Can you go 34-0? (home screen) | 일곱 명으로 34승 0패, 가능할까요? |
| The same question without the record | 9경기 전부 이길 수 있어요? 34경기 전부 이길 수 있어요? |
| 6-2 | 6승 2패 |
| 8-0 with 1 draw | 8승 1무 |
| 6-2 with 1 draw | 6승 1무 2패 |
| won everything and the title | 전승 우승 |
| perfect season | 전승 시즌, 34경기 34승 |

- Order: 승, 무, 패. Leave out a zero, except in the perfect record, where 0패 is the point.
- **무패 allows draws.** Never use it for 9-0. 전승 means every match was won.
- **연패 is a trap.** It means titles in a row and also defeats in a row. MK uses it both ways: 대회 4연패 for Denmark's titles, 2연패에 빠졌다 for two defeats. Write 4년 연속 우승, and 4연승 for wins.
- **The app sets the record huge** and has room for five Latin characters. 9승 0패 is wider than 9-0 and was **not measured** in the real layout. If 34승 0패 breaks the screen, keep 34-0 as the figure and put 승-패 next to it (`recordWord`), then the question is 일곱 명으로 34-0, 가능할까요?

**How far you got:** 세계선수권 우승. 세계선수권 은메달. 세계선수권 동메달. 세계선수권 4위. 세계선수권 8강 탈락. 결선리그 탈락. 조별리그 탈락. 리그 우승. 리그 6위. 세계선수권 has to be there because this line is also shared as text. 준우승 is fine for the silver medal in a sentence.

## The game

These are this game's own words, so no handball site can confirm them all. Let a Korean player read them once.

| English | Korean | Note |
|---|---|---|
| decade, 2010s in full | 2010년대 | Fills the room of 8 letters exactly |
| decade, 2010s in short | 10년대 | Avoid it on labels: it is unclear. 90년대 is fine in a sentence |
| decade | 시대 | On a button. In a sentence 연대 is correct but stiff |
| legend, legends | 레전드 | |
| today's squads | 현역 선수 | Pairs with 역대 선수. The current roster of a team: 현재 로스터 |
| all time | 역대 선수 | In front of a noun: 역대 |
| national teams | 국가대표 | |
| clubs | 클럽 | |
| draft | 드래프트 | The H League has one every year, so the word is known |
| daily draw | 오늘의 드래프트 | Not 추첨 or 뽑기, which sound like a lottery |
| start draft | 드래프트 시작 | 이어서 하기, 새 드래프트. From the result back to it: 하던 드래프트로 |
| spin (verb, button) | 팀 뽑기 | 뽑기 is the word for a draw in mobile games. **Own choice** |
| spin (noun) | 이번 팀 | 라운드마다 팀이 하나 나와요 |
| a rare spin | 레전드 등장 | Above the list on a legend spin |
| round 3 of 7 | 라운드 3/7 | In a sentence: 7라운드 중 3라운드 |
| coin, coins | 코인 | 1 코인, 70 코인 |
| reroll | 다시 뽑기 | |
| new team | 팀 바꾸기 | 1번 남음 |
| new decade | 시대 바꾸기 | |
| new team's legends | 다른 팀 레전드 | |
| same team since 2000 | 같은 팀, 2000년 이후 | |
| your seven | 내 베스트 7 | 베스트 7 is the H League's word for the team of the season |
| already in your seven | 이미 뽑은 선수 | |
| no open position | 빈자리 없음 | |
| nobody here fits | 지금 넣을 수 있는 선수가 없어요 | |
| costs too much | 코인 부족 | |
| keep 4 for the rest | 남겨 둘 코인 4 | Two lines in the bar on a small phone. 남은 자리에 4 필요 took three |
| result | 결과 | |
| share | 공유 | |
| play again | 다시 하기 | |
| how to play | 게임 방법 | |
| about | 게임 정보 | |
| unofficial fan game | 비공식 팬 게임 | |
| licences in full (link and headline) | 라이선스 전문 | |
| The licences didn't load. Check your connection and reload the page. | 라이선스를 불러오지 못했어요. 인터넷 연결을 확인하고 페이지를 새로고침해 주세요. | The same second sentence stands behind a language or a text that didn't load |

### The three styles

| English | Korean | Line under it |
|---|---|---|
| Easy | **쉬움** | 능력치를 다 보면서 뽑아요 |
| Real Baller | **핸잘알** | 이름과 포지션만, 순서는 무작위. 능력치는 마지막에 공개 |
| Budget | **샐러리캡** | 70 코인으로 7명, 스타는 비싸요 |

**Real Baller, three candidates:**

1. **핸잘알**, the choice. Short for "핸드볼 잘 아는 사람", someone who really knows handball. Young fans say 축잘알 about football (스포츠경향 uses it in a headline and explains it) and 스잘알 about sport in general, so the handball form is understood at once. It says exactly what this mode asks for: you know the player without seeing a number. People say it proudly about themselves (나 핸잘알이야). 핸잘알 itself was **not found** on any page: **own coinage** from a living pattern.
2. **고인물**, "stagnant water": the veteran who has played a game for so long that nobody beats him. Known to every gamer, a bit teasing. It is about hours played, not about knowing handball.
3. **찐고수**, a real master. Clear and short, but without handball in it, and 찐 may sound dated soon.

Candidates 2 and 3 come from general knowledge of the language, without a page.

**쉬움** is the usual word next to 보통 and 어려움 in Korean games (**own choice**). Do not write 핸린이 for beginners: the ending -린이 comes from 어린이 and is criticised as belittling children.

**샐러리캡** is known to every fan of Korean basketball and volleyball, and it is what this mode does: a fixed sum for the whole team. 예산 is the literal word and dull.

## Honours

Pattern: year, competition, honour. No comma, no ending.

| English | Korean | Note |
|---|---|---|
| World Player of the Year 2016 | 2016 IHF 올해의 선수 | How MK and 경향신문 name the award |
| World Player of the Century | IHF 세기의 선수 | **Own choice** |
| Olympic champion 2016 | 2016 올림픽 금메달 | |
| Olympic silver, bronze | 2020 올림픽 은메달, 2016 올림픽 동메달 | |
| World champion 2019 and 2021 | 2019·2021 세계선수권 우승 | |
| World Championship silver, bronze | 2013 세계선수권 은메달, 2007 세계선수권 동메달 | |
| European champion 2012 | 2012 유럽선수권 우승 | |
| Champions League winner 2007 | 2007 챔피언스리그 우승 | |
| European Cup winner 1983 | 1983 유러피언컵 우승 | |
| German, Danish, French champion | 독일, 덴마크, 프랑스 리그 우승 | |
| top scorer, 2025 World Championship | 2025 세계선수권 득점왕 | |
| Bundesliga top scorer 2010 | 2010 분데스리가 득점왕 | |
| best player of a tournament, MVP | MVP | 최우수선수 in full |
| all-star team | 올스타팀 | MK for the World Championship. 베스트7 is the word for a season |
| best right wing | 최우수 라이트윙 | 최우수 before a position is **own choice**, built like 최우수선수. MK turns the sentence round: 라이트윙 부문에 선정 |
| best defender | 최우수 수비수 | |
| record scorer | 역대 최다 득점자 | Say for whom: 노르웨이 대표팀 역대 최다 득점자 |
| most caps | 역대 최다 출전 | |
| player of the season | 시즌 최우수선수 | |
| 338 caps, 1,503 goals | 338경기 1,503골 | Matches first. 대표팀 in front for a country: 덴마크 대표팀 338경기 1,503골 |
| captain of the world champions | 세계선수권 우승 팀 주장 | |
| Hall of Fame | 명예의 전당 | Known from baseball. EHF 명예의 전당 was not seen |
| retired number | 영구결번 | Known from baseball |

The years in the left column only show the pattern. They are not checked facts.

## Patterns for the 911 facts

Y is a year or a list of years, N a number. At most 38 characters. The numbers behind the patterns are how many of the 911 lines contain them, counted by `scripts/patterns.py`, which tried every pattern on every line: **664 lines are made only of these patterns**, 247 need a joining part or their own sentence (next two tables).

| English | Korean pattern | Example | Lines |
|---|---|---|---|
| World champion Y | Y 세계선수권 우승 | 2019·2021·2023 세계선수권 우승 | 34 |
| Olympic champion Y | Y 올림픽 금메달 | 2016 올림픽 금메달 | 22 |
| Olympic silver, bronze Y | Y 올림픽 은메달, 동메달 | 2000 올림픽 동메달 | 15 |
| World Championship silver, bronze Y | Y 세계선수권 은메달, 동메달 | 2001 세계선수권 동메달 | 16 |
| European champion Y | Y 유럽선수권 우승 | 2000 유럽선수권 우승 | 15 |
| Euro silver, bronze Y | Y 유럽선수권 은메달, 동메달 | 2010 유럽선수권 동메달 | 12 |
| African champion Y | Y 아프리카선수권 우승 | 2006 아프리카선수권 우승 | 2 |
| World Player of the Year Y | Y IHF 올해의 선수 | 1989 IHF 올해의 선수 | 29 |
| Hungarian (German, EHF ...) Player of the Year Y | Y 헝가리 올해의 선수 | 2024 EHF 올해의 선수 | 41 |
| Danish (German, Polish ...) champion Y | Y 덴마크 리그 우승 | 2003·2005 덴마크 리그 우승 | 34 |
| German Cup, Swiss Cup winner Y | Y DHB컵 우승, 스위스컵 우승 | 2014 DHB컵 우승 | 6 |
| Champions League, EHF Cup ... winner Y | Y 챔피언스리그 우승 | 2008 EHF컵 우승 | 37 |
| ... finalist Y | Y EHF컵 준우승 | 2010 EHF컵 준우승. 결승 진출 leaves the reader waiting for the result. Only where the lost final was looked up: Schaffhausen 2010, Großwallstadt 2011 | in the line above |
| Bundesliga, French league top scorer Y (with N goals) | Y 분데스리가 득점왕 (N골) | 2008 분데스리가 득점왕 | 20 |
| Top scorer at Euro Y, at the Y World Championship | Y 유럽선수권 득점왕 (N골) | 2006 유럽선수권 득점왕 | 16 |
| All-star team at ... | Y 세계선수권 올스타팀 | 2026 유럽선수권 올스타팀 | 9 |
| Best player at ... | Y 유럽선수권 MVP | 2012 올림픽 MVP | with the next line 80 |
| Best left wing, pivot, goalkeeper, defender at ... | Y 유럽선수권 최우수 레프트윙 | 2012 유럽선수권 최우수 센터백 | |
| Best ... in the French, Spanish league Y | Y 프랑스 리그 최우수 센터백, 프랑스 리그 MVP | 2007 프랑스 리그 최우수 센터백 | 11 |
| N goals in M games for Norway | 노르웨이 대표팀 M경기 N골 | 포르투갈 대표팀 202경기 1,005골 | 31 |
| N goals in his first M games for ... | 노르웨이 대표팀 첫 M경기에서 N골 | 페로 제도 대표팀 첫 28경기에서 186골 | 3 |
| N goals for, N games for a country | 스위스 대표팀 N골, N경기 | 스위스 대표팀 1,093골 | 54 |
| ... by January 2023 | (2023년 1월 기준) | 튀니지 대표팀 180골 (2023년 1월 기준) | 3 |
| More than N goals, games for ... | 노르웨이 대표팀에서 N골 넘게 득점, N경기 넘게 출전 | 크로아티아 대표팀에서 100경기 넘게 출전 | 17 |
| N (league) goals, games for a club | 바르셀로나에서 (리그) N골, N경기 | Ivry에서 1,060골 | 15 |
| N goals at the Y World Championship, Asian Games ... | Y 세계선수권 N골 | 2018 아시안게임 13골 | 29 |
| ... at the home Euro Y | 안방에서 열린 Y 유럽선수권 N골 | 안방에서 열린 2010 유럽선수권 21골 | in the line above |
| N goals in the Y season | Y 시즌 N골 | 2019/20 시즌 104골 | 6 |
| Fourth, eighth at ... | Y 유럽선수권 4위, 8위 | 2020 유럽선수권 8위 | 6 |
| At Berlin from Y to Y | Y~Y년 베를린 소속 | 2007~2016년 베를린 소속 | 40 |
| At Berlin since Y | Y년부터 베를린 소속 | 2018년부터 베를린 소속 | 10 |
| Joined Berlin in Y | Y년 베를린 입단 | 2022년 멜중겐 입단 | 21 |
| Joined Lemgo from Magdeburg in Y, Moved to ... | Y년 마그데부르크에서 렘고로 이적, Y년 렘고 이적 | 2014년 베를린에서 샤프하우젠으로 이적. With 에서 the second club takes (으)로. Not 킬: 킬로 reads as "kilo", so 2001년 Drott에서 킬 이적 | in the line above |
| In Berlin's goal, Berlin's right wing from Y to Y | Y~Y년 베를린 골키퍼, 베를린 라이트윙 | 2006~2014년 베를린 라이트윙 | 4 |
| Played at Euro Y | Y 유럽선수권 출전 | 2002 유럽선수권 출전 | 8 |
| Picked for the Y Asian Games | Y 아시안게임 대표 선발 | 2010·2014·2018 아시안게임 대표 선발 | 2 |
| First game for Austria in Y | Y년 오스트리아 대표팀 데뷔 | 2004년 오스트리아 대표팀 데뷔 | 4 |
| Captain of a country, of a club | 프랑스 대표팀 주장, 베를린 주장 | | 12 |
| Captain of the Y Olympic, world champions | Y 올림픽 금메달 팀 주장, Y 세계선수권 우승 팀 주장 | 1996 올림픽 금메달 팀 주장 | 4 |
| Captain at Euro Y | Y 유럽선수권 대표팀 주장 | 2024 유럽선수권 대표팀 주장 | 2 |
| Goalkeeper for Belarus | 벨라루스 대표팀 골키퍼 | | 2 |
| Dutch international, Dutch right back | 네덜란드 국가대표, 네덜란드 라이트백 | | 14 |
| Born in Y | Y년생 | 2001년생, 2024년 취리히 입단 | 5 |
| Norway's record scorer (with N goals) | 노르웨이 대표팀 역대 최다 득점자 (N골) | 스위스 대표팀 역대 최다 득점자 (1,094골) | 6 |
| Record N games for Brazil | 브라질 대표팀 역대 최다 N경기 | 브라질 대표팀 역대 최다 228경기 | 3 |

Two honours in one line keep their order, with a comma between them: 1970·1974 세계선수권 우승, 1977 유러피언컵 우승.

**Not bigger, not smaller:**

- "More than 200" is 200골 넘게. 200골 이상 includes 200 itself.
- 활약 means that he shone. For "at Berlin from ... to ..." write 소속, which only says he was there.
- "European Cups" in a count (won six European Cups) covers the European Cup and the Champions League: 유러피언컵 6회 우승. Do not turn it into 챔피언스리그 6회.
- "National team" words stay with countries. "Hong Kong" at China's National Games is 홍콩 팀, not 홍콩 대표팀.
- 형 and 동생 say who is older. The facts don't, so a brother is 형제, a twin 쌍둥이 형제.
- The Asian Games held in 2023 were called Hangzhou 2022. Keep the year of the English line.

**Joining parts:**

| English | Korean |
|---|---|
| ..., later ...; then ... | ..., 이후 ... |
| while at Kiel | (당시 킬 소속) |
| with Kiel, for a title | 킬에서 ... 우승 |
| as a player and as a coach | 선수와 감독으로 |
| N titles | N회 우승 |
| five years in a row | 5년 연속 |
| with two, three clubs | 두, 세 클럽에서 |
| the first ever to win it, the first German | 초대 수상자, 독일 선수 최초 |
| both times; the second time aged 36 | 두 번 모두; 두 번째는 36세에 |
| aged 38 | 38세에 |
| only two Danes have more | 덴마크 대표팀 ..., 역대 득점 3위 |
| more than any other German | 독일 역대 최다 |
| most in the team | 팀 내 최다, 홍콩 대표팀 내 최다. 홍콩 대표팀 최다 득점자 would be the record scorer |
| and the tournament's top scorer, best player | ..., 대회 득점왕, 대회 MVP |
| N goals from M shots | 슛 M개로 N골 |
| saved N of M shots | 슛 M개 중 N개 선방 |
| in the 21-20 win over ... | ...전 21-20 승리에서 |
| in the 30-30 draw with ... | ...전 30-30 무승부에서 |
| N m tall | 키 Nm |
| N years, seasons at ... | N년간 ... 소속, ...에서 N시즌 |
| back at, returned to ... after N years away | N년 만에 ... 복귀 |
| came through the youth teams of ... | ... 유스 출신 |
| contract until Y | Y년까지 계약 |
| retired his number N | 등번호 N번 영구결번 |
| voted, named, chosen in Y | Y년 선정 |
| second in the vote for ... | ... 투표 2위 |

**Model lines** for facts that need more than a pattern:

| English | Korean |
|---|---|
| 1,015 goals for Denmark, only two Danes have more | 덴마크 대표팀 1,015골, 역대 득점 3위 |
| 1,412 international goals, more than any other German | A매치 1,412골, 독일 선수 역대 최다 |
| 1,532 goals for the club, European Cup winner 1979 and 1980 | 이 클럽에서 1,532골, 1979·1980 유러피언컵 우승 |
| 12 Romanian titles and the 1977 European Cup with Steaua | 스테아우아에서 루마니아 리그 12회, 1977 유러피언컵 우승 |
| 12 years at Steaua, Romania's record scorer | 12년간 스테아우아 소속, 루마니아 대표팀 역대 최다 득점자 |
| 15 goals in one match, four world titles in a row as coach | 한 경기 15골, 감독으로 세계선수권 4회 연속 우승 |
| 19 goals for Norway in one match at Euro 2006 | 노르웨이 대표로 2006 유럽선수권 한 경기 19골 |
| 2.05 m tall, son of Martin Rubin | 키 2.05m, Martin Rubin의 아들 |
| 21 years in Essen's goal, German Player of the Year 1990 | 에센 골문을 21년 지킨 골키퍼, 1990 독일 올해의 선수 |
| 23 goals from 30 shots at the 2026 Asian Championship | 2026 아시아선수권 슛 30개로 23골 |
| 26 goals at the 2025 National Games, most in the team | 2025 중국 전국체전 26골, 팀 내 최다 |
| 36 goals at the 2026 Asian Championship, 13 against India | 2026 아시아선수권 36골, 그중 13골은 인도전 |
| 57 goals in Sporting's 2010 Challenge Cup win | 스포르팅이 우승한 2010 챌린지컵에서 57골 |
| 763 goals for Poland, coached them to the 2007 world final | 폴란드 대표팀 763골, 감독으로 2007 세계선수권 결승 진출 |
| At Berlin from 2012 to 2024, his only club | 2012~2024년 베를린 소속, 원클럽맨 |
| Back at the Löwen after nine years away | 9년 만에 뢰벤 복귀 |
| Best pivot at Euro 1998, won seven Champions Leagues | 1998 유럽선수권 최우수 피벗, 챔피언스리그 7회 우승 |
| Best player in the Bundesliga every year from 2014 to 2018 | 2014~2018년 매년 분데스리가 MVP |
| Best right back at Euro 1994, the first Euro ever played | 첫 대회였던 1994 유럽선수권 최우수 라이트백 |
| Best right wing at Euro 1994, five major titles with Sweden | 1994 유럽선수권 최우수 라이트윙, 스웨덴 대표로 메이저 5회 우승 |
| Came through the Löwen's youth teams | 뢰벤 유스 출신 |
| Captain of East Germany, banned before the 1980 Olympic gold | 동독 대표팀 주장, 1980 올림픽 전 출전 금지, 팀은 금메달 |
| Champions League winner 1994, one of his five European Cups | 1994 챔피언스리그 포함, 유러피언컵 통산 5회 우승 |
| Champions League winner five years in a row, 1996 to 2000 | 1996~2000년 챔피언스리그 5년 연속 우승 |
| Champions League winner with Barcelona as player and coach | 바르셀로나에서 선수와 감독으로 챔피언스리그 우승 |
| Coached Hong Kong to fourth at the 2025 National Games | 홍콩 팀 감독으로 2025 중국 전국체전 4위 |
| Contract with Berlin until 2030 | 베를린과 2030년까지 계약 |
| Cup Winners' Cup winner 1993, a first for any French club | 1993 컵위너스컵 우승, 프랑스 클럽 최초 |
| EHF Hall of Fame since 2024 | 2024년 EHF 명예의 전당 헌액 |
| Eight German titles and three German Cups with Kiel | 킬에서 독일 리그 8회, DHB컵 3회 우승 |
| First Frenchman to score 1,000 goals for his country | 프랑스 대표팀 최초로 1,000골 달성 |
| First to win the world title as a player and as a coach | 선수와 감독으로 모두 세계선수권 우승, 역대 최초 |
| French champion five years in a row, 2008 to 2012 | 2008~2012년 프랑스 리그 5년 연속 우승 |
| German Cup winner 2020, final played in June 2021 | 2020 DHB컵 우승, 결승은 2021년 6월 개최 |
| German Player of the Century, chosen in 1999 | 독일 세기의 선수 (1999년 선정) |
| Goalkeeper in the World Team of the Century, chosen in 2000 | 세기의 월드 올스타팀 골키퍼 (2000년 선정) |
| Goalkeeper of the Šabac Aliens, twice European Cup winners | ‘외계인 군단’ Šabac의 골키퍼, 유러피언컵 2회 우승 |
| His last-second save took West Germany to the 1976 Olympics | 종료 직전 선방으로 서독의 1976 올림픽 출전 확정 |
| Hong Kong's MVP in the 21-20 win over Shanghai in 2025 | 2025년 상하이전 21-20 승리에서 홍콩 팀 MVP |
| Icelandic Athlete of the Year 1989, later Germany's coach | 1989 아이슬란드 올해의 스포츠인, 이후 독일 대표팀 감독 |
| In goal as Magdeburg went 107 home games without defeat | 마그데부르크의 홈 107경기 무패 행진을 함께한 골키퍼 |
| Joined at seven, won six German titles with his home club | 7세에 입단한 고향 클럽에서 독일 리그 6회 우승 |
| Named greatest of all time by the world federation in 1992 | 1992년 IHF 선정 역대 최고의 선수 |
| Olympic bronze for Yugoslavia, Olympic champion for Croatia | 유고슬라비아 대표로 올림픽 동메달, 크로아티아 대표로 금메달 |
| Olympic champion 1972 as a player and 1984 as a coach | 1972년 선수로, 1984년 감독으로 올림픽 금메달 |
| Olympic champion 1980, saved the last shot of the final | 1980 올림픽 금메달, 결승전 마지막 슛 선방 |
| Olympic champion 1988 and 1992, best goalkeeper both times | 1988·1992 올림픽 금메달, 두 번 모두 최우수 골키퍼 |
| Olympic champion 1996, an Olympian for three countries | 1996 올림픽 금메달, 세 나라 대표로 올림픽 출전 |
| Porto retired his number 1 | 포르투에서 등번호 1번 영구결번 |
| Record 338 games and 1,503 goals for Denmark | 덴마크 대표팀 역대 최다 338경기 1,503골 |
| Returned in 2021/22, helped Redbergslid avoid relegation | 2021/22 시즌 복귀, Redbergslid의 잔류에 기여 |
| Saved 17 of 41 shots in the 2024 win over New Zealand | 2024년 뉴질랜드전 승리에서 슛 41개 중 17개 선방 |
| Scored the winner against Shanghai in 2025, 21-20 | 2025년 상하이전 21-20 승리의 결승골 |
| Second in the vote for World Player of the Century | IHF 세기의 선수 투표 2위 |
| Seen as the world's best player until an accident in 1979 | 1979년 사고 전까지 세계 최고로 꼽힌 선수 |
| Seven German titles with Kiel, which retired his number 2 | 킬에서 독일 리그 7회 우승, 등번호 2번 영구결번 |
| Son of Talant, brother of Alex Dujshebaev | Talant Dujshebaev의 아들, Alex의 형제 |
| Started handball at 17, won three European Cups with Minsk | 17세에 핸드볼 시작, 민스크에서 유러피언컵 3회 우승 |
| The Sorcerer, German Player of the Year seven times | ‘마법사’로 불린 골키퍼, 독일 올해의 선수 7회 수상 |
| Top-two scorer at the 1993 and 1997 World Championships | 1993·1997 세계선수권 득점 2위 이내 |
| Twin brother Michael played right back | 쌍둥이 형제 Michael의 포지션은 라이트백 |
| Voted France's best left back of all time in 2002 | 2002년 선정 프랑스 역대 최고의 레프트백 |
| World Player of the Year 1988, the first ever to win it | 1988 IHF 올해의 선수, 초대 수상자 |
| World Player of the Year 1995 while at Vitrolles | 1995 IHF 올해의 선수 (당시 Vitrolles 소속) |
| World champion 1970 and 1974, voted most skilful in 1974 | 1970·1974 세계선수권 우승, 1974년 최고의 테크니션 선정 |
| World champion 1986, saved five penalties in the 1982 final | 1986 세계선수권 우승, 1982년 결승에서 7m 드로우 5개 선방 |
| World record scorer until 2018 with 1,797 goals for Hungary | 헝가리 대표팀 1,797골, 2018년까지 세계 최다 기록 |

"The Sorcerer" is Andreas Thiel, a goalkeeper (in German Der Hexer). A매치 is the Korean word for an international match of the first team.

**Clubs and places inside facts** take the short form: 킬, 플렌스부르크, 마그데부르크, 베를린, 뢰벤, 굼머스바흐, 렘고, 멜중겐, 하노버, 함부르크, 바르셀로나, 레온, 비다소아, 몽펠리에, 낭트, 생라파엘, 베스프렘, 자그레브, 첼레, 스포르팅, 포르투, 콜스타드, 스테아우아, 샤프하우젠. Places in their usual Korean spelling, without a handball page behind them: 취리히, 에센, 민스크, 빈, 파리, 산탄데르, 레이캬비크, 상하이, 광둥. Latin stays for Ivry, Vitrolles, Drott, Redbergslid, Pays d'Aix, Metaloplastika and Šabac. Other countries: 서독, 마케도니아 (the old name, where the English line has it), 슬로바키아, 체코, 쿠바, 라트비아, 인도, 이란, 오만, 중국, 뉴질랜드.

## Team names

`teams.json` has 44 countries and 36 clubs. 11 clubs stay Latin because no Korean page for that very club was found: TV Großwallstadt, SG Wallau-Massenheim, Portland San Antonio, US Ivry, OM Vitrolles, Metaloplastika Šabac, KIF Kolding, GOG (MK keeps it Latin too), AG København, Redbergslids IK, HK Drott. **TUSEM 에센, Teka 산탄데르 and SKA 민스크** have their city in its usual Korean spelling, the same as in the facts, and the rest in Latin letters (**own choice**).

**플렌스부르크** and **마그데부르크** go without their SG and SC, as in Korean reports and in the facts.

- **한국**, as every sports page says. 대한민국 is the official name.
- **멜중겐:** MK wrote 멜중엔 up to January 2026 (six pages read) and 멜중겐 in June 2026 (two pages). The newer one also follows the national rule for German -ngen (괴팅겐, 튀빙겐).
- **굼머스바흐:** all newspapers. Korean Wikipedia alone has 구머스바흐.
- **비스와 프워츠크:** MK today, closer to Polish. In other MK reports 비슬라 플록.
- **베를린:** MK writes only this for Füchse Berlin. No Korean page with a form of Füchse was found.
- **RK 자그레브:** MK has HC 자그레브 and 자그레브. The two letters follow our English name.
- **시우다드 레알, 스테아우아 부쿠레슈티:** Korean Wikipedia only (the club's own page, and the page of Ștefan Birtalan). **바야돌리드:** Korean Wikipedia lists BM 바야돌리드, MK writes 바야돌리드 for today's successor club.
- **그라스호퍼 취리히:** OSEN and Korean Wikipedia about 강재원's club, with the city, because the name alone says nothing.
- 카보베르데 and 튀르키예 are the current forms. 터키 is out of date.

The long names: 스테아우아 부쿠레슈티 and 하노버 부르크도르프 count about 19 Latin letters.

## Player names

`names.json` has all 24 players of the South Korean roster. Family name first, no space, no 선수 in the name field. For each one the Korean label of exactly this Wikidata item was read, with the date of birth. **23 of the 24 also have their own Olympedia page** (olympedia.org/athletes/number) with the same name in Hangul under "Original name", the date of birth and handball as the sport: 강재원 32400, 윤경신 32421, 조치효 32392, 한경태 108718, 강일구 91438, 이태영 108723, 김태완 108721, 지승현 108719, 윤경민 91445, 백원철 91441, 이재우 91439, 정의경 113755, 정수영 113756, 박찬용 108726, 박민철 91443, 이창우 108722, 박찬영 127252, 임덕준 108724, 정한 124196, 유동근 124195, 엄효원 125604, 고경수 113757, 박중규 113754. 박찬영: same name and team, but Olympedia has 28 January 1983, Wikidata 26 January.

나승도 never played at the Olympics. For him: match sheets of the Korean federation ([2018](https://www.handballkorea.com/upload/gameinfo/20181202182156_2.pdf), [2022](https://www.handballkorea.com/upload/gameinfo/20220226174505_2.pdf)), number 17 of 두산, goals from the right wing, and the squad list below.

Other places where the names stand:

| Players | Second source |
|---|---|
| 강재원 (Q562756) | [OSEN](https://osen.co.kr/article/G1110567006), born 1965 in both, [Korean Wikipedia](https://ko.wikipedia.org/wiki/강재원_(핸드볼_선수)) |
| 윤경신 (Q495197) | [경향신문](https://www.khan.co.kr/article/200902101750445), [Korean Wikipedia](https://ko.wikipedia.org/wiki/윤경신) |
| 조치효 (Q1075512) | [세계일보](https://www.segye.com/newsView/20080814001940) on the 2008 Olympics, [서울신문](https://www.seoul.co.kr/news/2002/12/02/20021202018003) on his Swiss club |
| 백원철 (Q7124072), 이재우 (Q11522461), 정수영 (Q6312666), 고경수 (Q6424152), 한경태 (Q5646636) | 세계일보, the same match report |
| 정의경 (Q6180301), 엄효원 (Q5381795), 나승도 (Q11990769) | [스포츠경향](https://sports.khan.co.kr/article/201502061704233), squad list 2015 |
| 이창우 (Q6513239), 박중규 (Q7137847) | [OSEN](https://osen.co.kr/article/G1110811039), squad list 2018 |
| 강일구 (Q6362187), 이태영 (Q6515259), 김태완 (Q6409501), 지승현 (Q6191333), 윤경민 (Q8055198), 박찬용 (Q7137676), 박민철 (Q7137901), 박찬영 (Q7137673), 임덕준 (Q6548677), 정한 (Q3178562), 유동근 (Q8059906) | Squad lists 2002 to 2012 at the foot of [윤경신](https://ko.wikipedia.org/wiki/윤경신) in Korean Wikipedia. 박찬영, 임덕준, 정한 and 유동근 also in the delegation list for London 2012 ([뉴데일리](https://www.newdaily.co.kr/site/data/html/2012/07/11/2012071100078.html)) |

**Hong Kong players:** none in the file. One search in the Korean press and MK's report on Korea against Hong Kong at the Asian Games in Hangzhou gave no Hangul form for any of the 30. They stay Latin.

Everybody else stays Latin, also inside sentences: Mikkel Hansen 선수가. Koreans read such names without trouble, but MK writes them in Hangul (마티아스 기젤, and 기셀 elsewhere), so a fan may ask why we don't. The answer is that the spellings differ from page to page.

## Tone

A friend on the sofa who has watched handball all his life. Warm, quick, dry, a bit teasing, never mean. He says what happened and why. No shouting and no advertising words. Not the solemn 합니다 of the news.

1. 공격은 시원한데 뒷문이 활짝 열려 있어요.
2. 골키퍼가 골문을 걸어 잠갔어요. 거기서 승부가 갈렸어요.
3. 처음 듣는 이름이라고요? 세기의 선수로 뽑힌 사람이에요. 얼른 데려가세요.
4. 오른손잡이도 라이트윙에 설 수 있어요. 대신 몇 골은 손해 봐요.
5. 8강에서 멈췄네요. 아쉽지만 좋은 팀이었어요. 한 번 더 해 봐요.

## For the colleague who writes ko.ts

These tests and checks would trip over good Korean. Each needs a Korean entry or a careful line:

- Coins: a space between the number and 코인.
- `about.sources1` is searched for Wikipedia in Latin letters, twice. 위키백과 fails unless the test changes.
- `how.daily1` has to contain a word for a skipped day or turn that the test knows. Add the Korean one.
- `matchAloud` is expected with the name before the score. 준결승, THW 킬, 31-30 승리 does that.
- `home.ask` has to contain the record exactly once.
- The fonts Anybody and Familjen Grotesk are Latin designs. Check what Korean text falls back to on the web and on the iPhone.

## Second reading

A second reader read all 911 facts next to the English, checked the names again and opened pages for the words below himself.

- **26 of the 911 facts were changed.** The first version is in `src/facts.first.json`. The corrections are in `scripts/patterns.py` and `scripts/own_lines.py` too, so `build_facts.py` gives the corrected file.
- **No name and no team had to be taken out.**
- **The 32 most important words, each seen in a Korean handball text:**

| Words | Page |
|---|---|
| 골키퍼, 레프트윙, 레프트백, 센터백, 라이트백, 라이트윙, 피벗, 베스트7, 유럽선수권, 챔피언스리그 | [MK, best seven 2026](https://www.mksports.co.kr/news/sports/12087532) |
| 세이브, 방어율, 올스타팀, 올해의 선수, 득점왕, 세계선수권, 8강 | [MK, world championship 2025](https://www.mksports.co.kr/news/sports/11493035) |
| 7m 드로우, 선방, 준결승, 유러피언리그, 분데스리가 | [MK, 멜중겐](https://www.mksports.co.kr/news/sports/12065718) |
| 동메달 결정전, 어시스트 | [MK, bronze match 2025](https://www.mksports.co.kr/news/sports/11230630) |
| 조별리그, 결선리그 | [서울신문, January 2023](https://www.seoul.co.kr/news/sport/2023/01/13/20230113023015) |
| 승부던지기 | [경향신문, August 2008](https://www.khan.co.kr/article/200808061512255) |
| 연장전 | [rule book of the federation](https://handballkorea.com/uploads/files/rule/2024/11/28/674814fe0bb73_1732777214.pdf) |
| 속공, 주장, 아시안게임, MVP | [엑스포츠뉴스, September 2026](https://www.xportsnews.com/article/2193896) |

- 피벗 and 피봇 both live on: 9 of the saved pages have 피벗, 5 have 피봇, the federation's rule book among them. 피벗 stays, it is the word of the league awards.
- Searched again without a Korean page: EHF컵, 챌린지컵, 시티컵, 유러피언컵 in handball, and Korean names for GOG, KIF Kolding and US Ivry.

## Pages used

Opened as text:

- MK스포츠, by 김용필 unless noted. Positions and best seven: [EHF 엑설런스 어워즈 2026](https://www.mksports.co.kr/news/sports/12087532), [올스타팀 2025](https://www.mksports.co.kr/news/sports/11493035). Awards: [IHF 올해의 선수 2025](https://www.mksports.co.kr/news/sports/11969852), [유럽선수권 2026](https://www.mksports.co.kr/news/sports/11951550). Goalkeeping words: [박재용](https://www.mksports.co.kr/news/sports/12094572). World Championship 2025: [8강](https://www.mksports.co.kr/news/sports/11228635), [준결승](https://www.mksports.co.kr/news/sports/11229150), [동메달 결정전](https://www.mksports.co.kr/news/sports/11230630), [결승](https://www.mksports.co.kr/news/sports/11230638). Records: [30전 전승](https://www.mksports.co.kr/news/sports/12069388), [29승 1무](https://www.mksports.co.kr/news/sports/12071272)
- MK스포츠, club names: [Champions League 2026/27 entries](https://www.mksports.co.kr/news/sports/12079623), [European League 2025/26](https://www.mksports.co.kr/news/sports/11363425), [European League 2026/27](https://www.mksports.co.kr/news/sports/12125295), [Bundesliga](https://www.mksports.co.kr/news/sports/11313123), [샹베리](https://www.mksports.co.kr/news/sports/12185602), [멜중겐](https://www.mksports.co.kr/news/sports/12065718), [DHB컵](https://www.mksports.co.kr/news/sports/11291762), [국왕컵](https://www.mksports.co.kr/news/sports/12073324)
- MK스포츠, countries: [페로 제도, 튀르키예](https://www.mksports.co.kr/news/sports/12095114), [홍콩](https://www.mksports.co.kr/news/sports/10837410)
- 서울신문: [World Championship 2023](https://www.seoul.co.kr/news/sport/2023/01/13/20230113023015) and [women's 2021](https://www.seoul.co.kr/news/sport/2021/12/06/20211206025020) (조별리그, 결선리그)
- Yonhap text at 경북매일: [H League awards](https://www.kbmaeil.com/article/20250428500599). 파이낸셜뉴스: [2라운드 MVP](https://www.fnnews.com/news/202501131713339835)
- daum news: [득점왕](https://v.daum.net/v/20260617165109400) (7미터 드로우, 돌파, 속공), [GK상](https://v.daum.net/v/20260710171806490), [하민호](https://v.daum.net/v/b6SxIcqyGM), [Asian Championship 2026](https://v.daum.net/v/20260121075215905), [중국 전국체전](https://v.daum.net/v/20251123124148566), [샐러리캡](https://v.daum.net/v/20260701061704166), [-알못 and -잘알](https://v.daum.net/v/opMEjGH2Rf?f=p)
- 경향신문 and 스포츠경향: [승부던지기](https://www.khan.co.kr/article/200808061512255), [롱패스](https://www.khan.co.kr/article/201503201624561), [윤경신](https://www.khan.co.kr/article/200902101750445), [축잘알](https://sports.khan.co.kr/article/202512040916003)
- OSEN: [squad list with codes](https://osen.co.kr/article/G1110811039), [강재원](https://osen.co.kr/article/G1110567006), [승부던지기](https://osen.co.kr/article/G1109440693). 엑스포츠뉴스: [the seven positions](https://www.xportsnews.com/article/108432)
- 육아크루: [스잘알](https://www.yugacrew.com/yugawiki/%EC%8A%A4%EC%9E%98%EC%95%8C)
- Korean Wikipedia: [핸드볼](https://ko.wikipedia.org/wiki/핸드볼), [윤경신](https://ko.wikipedia.org/wiki/윤경신), [BM 시우다드 레알](https://ko.wikipedia.org/wiki/BM_시우다드_레알). Read through a tool that reports what is on the page: [올림픽 핸드볼](https://ko.wikipedia.org/wiki/올림픽_핸드볼) and [세계 남자 핸드볼 선수권 대회](https://ko.wikipedia.org/wiki/세계_남자_핸드볼_선수권_대회) (소련, 유고슬라비아, 동독, 서독)
- Wikidata: Korean labels and dates of birth of the 24 players

Seen only as text in search results: 카보베르데 (서울신문, football), 영구결번 and 명예의 전당 (뉴시스, baseball).

Not opened: yna.co.kr and mk.co.kr block the tools and were left alone, namu.wiki answered 403, the H League site and olympics.com in Korean could not be reached, handballkorea.com only showed its entrance page with links. KBS was not tried.

No page was found for: 핸잘알, EHF컵, 챌린지컵, 시티컵, 유러피언컵 (only the long form), 아프리카선수권, 스위스컵, 덴마크 리그, 최우수 with a position, EHF 명예의 전당, 세기의 선수, 알제리 in a handball text, 9m 라인, 가운데 수비.

## Added with the twelve new countries

**Names.** Japanese players stay in Latin letters like everybody but South Koreans: a source in Hangul turned up for only two of the 44.

| English | Korean | Remark |
|---|---|---|
| Nor.Ca. Championship | 북미·카리브해선수권 | North America and the Caribbean, as the federation is called. 북중미 would be North and Central America, which is the football confederation. I found no Korean handball page that uses it |
| South and Central American / "continental" championship | 중남미선수권 | both English forms mean the same event here |
| Pan American Championship / Games | 팬아메리칸선수권 / 팬아메리칸게임 | |
| 2. Bundesliga | 분데스리가 2부 | |
| European Cup 2021/22 | EHF 유러피언컵 | EHF added, so nobody takes it for the old champions' cup |
| Best Seven (Japan) | 베스트7 | |
| all-star / best (position) | 올스타팀 + position / 최우수 + position | |
| player of the match / tournament | 경기 MVP / 대회 MVP | |
| N caps, N internationals | 대표팀 N경기 | |
| top scorer of a team at a tournament | N골, 그리스 대표팀 내 최다 | 그리스 대표팀 최다 득점자 alone would be the record scorer |
| Nîmes | Nîmes | in Latin letters like the other clubs. 님 reads as the polite ending for people |
| Nexe, AEK | Latin | no Korean form found |

## For a native speaker to read first

1. `핸잘알`: does it read as fun, and does everybody get it? It is on the first screen.
2. `승-패` as the small word next to a very large `9-0`. The alternative is `전적`.
3. The tone of the notes on the result (`notes` in ko.ts, 60 sentences), above all `gk-short`, `gap`, `weakest` and `thin-spot`: teasing, or rude?
4. `퍼펙트 세븐` for "A perfect seven".
5. `북미·카리브해선수권` and `중남미선수권`.
6. `여러분` and `저희` on the privacy and support pages: friendly enough, correct enough?
