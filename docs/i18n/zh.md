# Chinese glossary and style sheet

For Handball Perfect 7, written for Hong Kong. Checked on Hong Kong sports pages and in the handball association's rulebook on 25 and 26 December 2026 (list at the end). Where a note says **own choice**, no page settled it and a Hong Kong fan should confirm it.

Sources in the tables: **A** the association's rulebook 2025, **C** the handball handout of the Chinese University of Hong Kong, **H** HK01, **M** Ming Pao or Ming Pao Weekly, **R** RTHK, **N** Now Sports, **O** on.cc, **S** Sing Tao. No letter: an everyday word.

## Style

- Traditional Chinese for Hong Kong, shown as 繁體中文. Language id `zh`, html lang `zh-Hant-HK`, locale `zh-HK`.
- Written Chinese (書面語) with the words of Hong Kong sports pages. No Cantonese spelling (係, 唔, 嘅, 咗), and nothing from Taiwan or the mainland where Hong Kong has its own word: 球會 not 俱樂部, 球季 not 賽季, 歐聯 not 歐冠, 門將 in a team and 守門員 in the rules, 米 not 公尺.
- Address the player as **你**. Never 您.
- National teams are **代表隊**, never 國家隊. Hong Kong is 香港, its team 港隊 or 香港隊. Nothing political anywhere.
- No exclamation marks. No full stop on buttons, labels and facts.
- **Spelling where Hong Kong has two:** 裏 (not 裡), 着 for the particle (看着, not 看著), 衛, 線, 台, 啟, 群. The opened pages agree on these, except that some write 隨著 and some 隨着. We stay with 着.
- **Punctuation:** full width in sentences: ，。：、？（）「」. 、 stands between items of a list and between years. The colon of a match score and the slash of a season stay half width.
- **No space** between Chinese and digits or Latin letters, on either side, anywhere: 入59球, 效力Melsungen, 2007年世界冠軍. HK01 writes like that; the rulebook puts spaces in. Names keep the spaces they have inside: Nikola Karabatic和Daniel Narcisse. The stylesheet has `text-autospace: no-autospace`, so no device adds a gap.
- **Digits:** every count is an Arabic digit, also where English writes a word: 7人, 8強, 第3輪, 3次. Chinese numerals stay only where nothing is counted: 一球定勝負, 一流, 第一時間.
- Four digits take a comma, as in English: 1,015球.
- **Dates:** 12月25日星期五, 2027年1月13日. Seasons: 2026/27球季. Spans: 2010至2015年. Lists: 2019、2021、2023年 (年 only once, at the end).
- **Match scores take a colon: 28:29.** Every score in the opened reports has one, half or full width. We use the half-width one. A hyphen is for the record only, see below.
- **Names of people:** 30 Hong Kong players, 17 Koreans and 44 Japanese are in Chinese, see "Player names". Everybody else keeps the Latin spelling. Never invent a Chinese form for a European player.
- The game's name stays Handball Perfect 7. The sport is 手球.
- **Room.** The limits in `en.ts` count Latin letters. A Chinese character is as wide as two, so halve them.

## Positions

| English | Full name | "Place at" button | "Move to" button | Disc | In a sentence | Source |
|---|---|---|---|---|---|---|
| goalkeeper | 門將 | 出任門將 | 改任門將 | 門將 | 把關, 鎮守龍門 | H, M |
| left wing | 左翼 | 出任左翼 | 改任左翼 | 左翼 | 打左翼 | H, C |
| left back | 左輔 | 出任左輔 | 改任左輔 | 左輔 | 打左輔 | H, C |
| centre back | 控球後衛 | 出任控球後衛 | 改任控球後衛 | 控球 | 打控球 | H, C |
| right back | 右輔 | 出任右輔 | 改任右輔 | 右輔 | 打右輔 | H, C |
| right wing | 右翼 | 出任右翼 | 改任右翼 | 右翼 | 打右翼 | H, C |
| pivot | 中鋒 | 出任中鋒 | 改任中鋒 | 中鋒 | 打中鋒 | H, C |

- The buttons with 出任 and 改任 are **own choice**. Give the full 控球後衛 to screen readers.
- **守門員** is the word of the rulebook and just as right. Use 門將 wherever the position is named, so that it matches the court.
- **Never use 後衛 alone.** The handout calls the left and right back 左/右後衛 又名左/右輔, but anybody who knows football reads 後衛 as a defender. The three backs together are 外圍球員 (**own choice**). Both wings: 翼鋒 (A, H).
- What a player can do: 可打左輔、控球後衛或中鋒. A keeper: 可任門將.
- A left-hander is 左手球員, a right-hander 右手球員. Label: 左手, 右手.

## Ratings

| English | Chinese | Table | Source, note |
|---|---|---|---|
| attack | 進攻 | 進攻 | H, C |
| playmaking | 組織 | 組織 | **Own choice** as a label. The handout describes the centre back as 策劃指揮. 助攻 is the assist only |
| defence | 防守 | 防守 | H, A |
| pace | 速度 | 速度 | **Own choice** as a label |
| saves | 撲救 | 撲救 | H. A single one: 救出1球 |
| outlet | 長傳 | 長傳 | **Own choice.** Explain it once: 門將長傳發動快攻 |
| overall rating | 總評 | 總評 | **Own choice** |
| goalkeeping (team line) | 守門 | 守門 | **Own choice** |
| rating, ratings | 評分 | 評分 | **Own choice** |
| grade | 評級 | 評級 | **Own choice.** S, A+, A stay as they are |

## On the court

| English | Chinese | Source, note |
|---|---|---|
| goal (the frame) | 龍門 | C, H |
| goal, goals | 入球 | A. With a number: 入7球. For variety in match talk: 射入, 轟入, 建功, 得手 (H) |
| assist | 助攻 | H, M. 助攻12次 |
| shot | 射門 | A. The wing's quick one: 快射 (H) |
| save, saved | 撲救, 救出, 撲出 | H. 屢救險球 for a keeper on fire |
| block | 封阻 | A, H |
| steal | 搶斷 | H. The rulebook says 攔截 |
| seven-metre throw | 7米球 | A writes 七米球 and 擲七米球. HK01 has 7公尺罰球. We take the rulebook's word with a digit |
| shoot-out | 7米球決勝 | A: 擲七米球決勝. Never 十二碼 or 互射十二碼, that is football |
| extra time | 加時 | A, C |
| fast break | 快攻 | A, C, H |
| alone with the keeper | 單刀 | H |
| breakthrough | 突破 | A, C, H |
| shot from distance | 遠射 | C, H |
| through the middle | 中路強打 | H |
| six-metre line | 6米線 | A calls it 禁區線, C 6公尺線（禁區線）. Say 禁區 for the area |
| nine-metre line | 9米線 | A: 自由球線, C: 9公尺線（自由球線） |
| two minutes | 罰離場2分鐘 | H. A: 退場2分鐘 |
| one man more | 打多一人 | H |
| free throw | 自由球 | A |
| passive play | 消極比賽 | A |
| starting player | 正選 | H, M |
| bench, substitute | 後備 | H. A: 替補 |
| captain, vice-captain | 隊長, 副隊長 | H, M |
| coach | 主教練 | H, M |
| win, beat | 擊敗, 力克, 險勝 | H. 險勝 only for one or two goals |
| lose to | 不敵, 負 | H, M |
| draw | 打和, 賽和 | H. M: 迫和. A: 和局 |
| wide open defence | 中門大開 | **Own choice**, football talk |

## Competitions

| English | Chinese | Source, note |
|---|---|---|
| World Championship 2027 | 2027年世錦賽 | H, M. 男子手球世錦賽 when the sport isn't clear |
| Euro 2026 | 2026年歐錦賽 | **Own choice**, built like 世錦賽 and 亞錦賽. Not 歐國盃, that is football |
| Olympic Games | 奧運 | H, R. 2024年奧運 |
| African Championship | 非洲錦標賽 | **Own choice** |
| Asian Championship | 亞錦賽 | H, M |
| Asian Games | 亞運會 | H, M |
| National Games | 全運會 | H, M |
| Junior World Championship | 青年世錦賽 | **Own choice** |
| South and Central American Championship | 中南美洲錦標賽 | **Own choice** |
| Nor.Ca. Championship | 北美及加勒比海錦標賽 | North America and the Caribbean. **Own choice** |
| Champions League | 歐聯 | H, about handball: Paris 「曾一度打入歐聯四強」 |
| European Cup (until 1993) | 歐冠盃 | O explains the football one as 歐冠盃（歐聯前身）. Keep the two apart as English does |
| Cup Winners' Cup | 歐洲盃賽冠軍盃 | O, football |
| EHF Cup | 歐洲手協盃 | **Own choice**, from 國際手協 (A) for the IHF. Not 歐霸 |
| European League (since 2020) | 歐洲手球聯賽 | **Own choice** |
| City Cup, Challenge Cup | 歐洲城市盃, 歐洲挑戰盃 | **Own choice** |
| Final Four | 4強賽 | 歐聯4強賽, 德國盃4強賽. **Own choice** |
| Bundesliga | 德甲 | The usual short form for the football one (H, N). Clear in a handball game |
| French, Spanish league | 法國聯賽, 西班牙聯賽 | |
| German, French, Spanish, Swiss cup | 德國盃, 法國盃, 西班牙盃, 瑞士盃 | 德國盃 is the football word |
| EHF, IHF | 歐洲手協, 國際手協 | A for the second. HK01 writes 國際手球聯會 |

### Stages and tables

| English | Chinese | Source, note |
|---|---|---|
| group stage | 分組賽 | H. M: 小組賽 |
| group G | G組 | |
| main round | 第二階段 | M: 第二階段小組賽, about the Asian Championship. In full where there is room: 第二階段分組賽 |
| quarter-final | 8強 | H, M |
| semi-final | 4強 | H, M |
| bronze match | 銅牌戰 | H, M. 季軍戰 is just as good |
| final | 決賽 | H, M |
| world champion | 世界冠軍 | |
| silver, bronze | 銀牌, 銅牌 | 世錦賽銀牌 |
| fourth place | 殿軍 | M, H: 全運會殿軍 |
| league, season | 聯賽, 球季 | H |
| league champions | 聯賽冠軍 | |
| table | 積分榜 | H |
| home, away | 主場, 作客 | H. Short: 主, 客 |

**Table heads:** 賽, 勝, 和, 負, +/-, 分. Always in this order, 勝 before 和 before 負.

**How far you got:** 世界冠軍. 世錦賽銀牌. 世錦賽銅牌. 世錦賽殿軍. 世錦賽止步8強. 世錦賽止步第二階段. 世錦賽止步分組賽. 聯賽冠軍. 聯賽第6名. The 世錦賽 has to be there because this line is also shared as text. 止步 is in HK01's reports.

### The perfect record

**Would a Hong Kong reader take a bare 9-0 for a match score?** Yes, probably, as a football one. Hong Kong writes a record as 1勝3負 (H: 「港隊錄得1勝3負」), and no opened report uses a hyphen for it. Two things keep it clear:

1. Match scores in the game take a colon (28:29), the record a hyphen (9-0). So the two never look alike.
2. The word **戰績** stands next to the big figure (`recordWord`), and sentences say 全勝.

| English | Chinese |
|---|---|
| 9-0, set large | 9-0 with 戰績 beside it |
| 34-0, set large | 34-0 with 戰績 beside it |
| Can you go 9-0? (home screen) | 9-0全勝，你做得到嗎？ |
| Can you go 34-0? (home screen) | 34-0全勝，你做得到嗎？ |
| The same without the record | 你能9戰全勝嗎？ 你能34戰全勝嗎？ |
| 9-0 in a sentence | 9戰全勝 |
| 34-0 in a sentence | 34戰全勝 |
| 6-2 | 6勝2負 |
| 8-0 with 1 draw | 8勝1和 |
| 26-5 with 3 draws | 26勝3和5負 |
| read aloud | 8勝1和1負 |

戰績 and 全勝 are in HK01 (「史上最佳戰績」, 「締造全勝佳績」). 9-0全勝戰績 as one phrase is **own choice**. 不敗 allows draws, so don't use it for 9-0.

## The game

These are this game's own words, so no page can confirm them all. Let a Hong Kong player read them once.

| English | Chinese | Note |
|---|---|---|
| decade, 2010s | 2010年代 | On labels and in sentences. It fits the 8 letters of a label |
| decade, short | 10年代, 90年代 | Only where 2010年代 doesn't fit. 80年代 and 90年代 are everyday words, 00年代 and 10年代 are not |
| legend, legends | 名宿 | S uses it for retired stars of a football club: 曼城名宿. Explain it once: 2000年以前的球星 |
| a player's legends squad | 名宿 | 瑞典名宿 |
| today's squads | 現役陣容 | |
| all time | 歷代球員 | |
| national teams | 代表隊 | |
| clubs | 球會 | O |
| draft (noun and verb) | 組隊 | **Own choice.** 選秀 is the NBA draft in Hong Kong, where clubs pick rookies |
| start, continue, new | 開始組隊, 繼續組隊, 重新組隊 | |
| daily draw | 每日挑戰 | **Own choice.** Not 每日一抽 or 抽籤: that sounds like a lucky draw |
| the daily for everybody | 今天人人抽到相同的球隊 | |
| spin (verb) | 抽 | 每輪抽1隊 |
| spin (noun) | avoid it | 你抽到的球隊 |
| reroll | 重抽 | |
| new team (reroll) | 換球隊 | |
| new decade (reroll) | 換年代 | |
| new team's legends (reroll) | 換另一隊名宿 | |
| same team since 2000 (reroll) | 同隊，2000年起 | |
| a rare spin | 難得一遇 | |
| 1 left | 剩1次 | |
| round 3 of 7 | 第3輪，共7輪 | Short, on the draft: 第3/7輪. A screen reader hears the long one |
| coins | 金幣 | 70金幣 |
| your seven | 你的7人 | In full: 你的7人陣容 |
| already in your seven | 已在陣中 | |
| no open position | 沒有空缺位置 | |
| nobody here fits | 這隊沒有人能打左翼 | |
| costs too much | 金幣不足 | |
| result | 賽果 | H |
| share, play again | 分享, 再玩一次 | |
| how to play, about | 玩法說明, 關於遊戲 | Two letters are too small to tap |
| sound (the button) | 音效 | **Own choice.** The effects of a game, not 聲音 |
| skip (the matches) | 略過 | |
| flags | 旗幟 | A single one: 旗, 區旗 for Hong Kong's |
| unofficial fan game | 非官方球迷遊戲 | |
| licences in full (link and headline) | 授權條款全文 | |
| The licences didn't load. Check your connection and reload the page. | 未能載入授權條款。請檢查網絡連線，然後重新載入頁面。 | The same second sentence stands behind a language or a text that didn't load |

### The three styles

| English | Chinese | Line under it |
|---|---|---|
| Easy (first called Open) | 輕鬆 | 選人時看到所有評分 |
| Real Baller (first called Blind) | 真．高手 | 只有名字和位置，次序隨機，最後才公布評分 |
| Budget | 預算 | 你有70金幣，球星不便宜 |

All three are **own choice**.

## Facts

1,225 facts. Room: 75 Latin letters, that is 37 Chinese characters. Most should stay under 20.

The years and numbers in the tables only show the pattern. They are not checked facts, so always copy them from the fact you are translating.

**Rules**

1. Year first, then the event, then the honour, then the numbers: 2021年世錦賽神射手，入59球.
2. Two facts are joined with ，. No full stop.
3. Number words become digits: seven German titles, 7奪德國聯賽冠軍. (M: 「執教生涯5奪歐霸」)
4. Never add what English doesn't say. "Finalist" is 打入決賽, not 亞軍. "Picked for" is 入選名單, not 出戰. "More than 100" is 超過100, not 逾百. "Brother" is 兄弟, because we don't know who is older.
5. "Best player" and "Player of the Year" are two things: 最佳球員 at a tournament, 手球先生 for a year.
6. A club has the same name in a fact as on its card. See the list under the tables.

### World and Olympic honours

| English | Chinese |
|---|---|
| World champion 2007 | 2007年世界冠軍 |
| World champion 2019, 2021 and 2023 | 2019、2021、2023年世界冠軍 |
| Olympic champion 2016 | 2016年奧運冠軍 |
| European champion 2012 | 2012年歐錦賽冠軍 |
| African champion 2010 | 2010年非洲錦標賽冠軍 |
| Four-time European champion | 4屆歐錦賽冠軍 |
| World Championship silver 2011 | 2011年世錦賽銀牌 |
| Olympic bronze 2016 | 2016年奧運銅牌 |
| Euro bronze 2022 | 2022年歐錦賽銅牌 |
| Fourth at Euro 2010 | 2010年歐錦賽殿軍 |
| Eighth at Euro 2014 | 2014年歐錦賽第8名 |
| World champion 2007 and Olympic champion 2012 | 2007年世界冠軍，2012年奧運冠軍 |
| Olympic champion 1984 as a player and 2008 as a coach | 1984年以球員身份、2008年以教練身份奪奧運冠軍 |
| First to win the world title as a player and as a coach | 先後以球員和教練身份奪世界冠軍，歷來首位 |
| Olympic champion 2008 and 2012, the second time aged 38 | 2008、2012年奧運冠軍，第2次奪冠時38歲 |
| Olympic champion 1980 and the tournament's top scorer | 1980年奧運冠軍兼賽事神射手 |
| World champion 2007 and the tournament's best player | 2007年世界冠軍兼賽事最佳球員 |
| World champion for Yugoslavia, Olympic champion for Croatia | 代表南斯拉夫奪世界冠軍，代表克羅地亞奪奧運冠軍 |

### Awards

| English | Chinese | Note |
|---|---|---|
| World Player of the Year 2016 | 2016年世界手球先生 | **Own choice**, like 世界足球先生 (H). With World champion the most frequent fact of all |
| German Player of the Year 1996 | 1996年德國手球先生 | Like 德國足球先生 (H). Same for 瑞典, 匈牙利, 丹麥, 克羅地亞, 奧地利, 東德 |
| EHF Player of the Year 2023 | 2023年歐洲手球先生 | |
| Icelandic Athlete of the Year 2002 | 2002年冰島最佳運動員 | Any sport, not only handball |
| World Player of the Century | 世紀最佳球員 | |
| German, French Player of the Century | 德國世紀最佳球員, 法國世紀最佳球員 | |
| World Team of the Century | 世紀最佳陣容 | |
| Second in the vote for World Player of the Year 1995 | 1995年世界手球先生選舉第2名 | |
| Best player at the 2015 World Championship | 2015年世錦賽最佳球員 | |
| Best right wing at Euro 2008 | 2008年歐錦賽最佳右翼 | With the position names above. Goalkeeper: 最佳門將 (R) |
| Best defender at Euro 2016 | 2016年歐錦賽最佳防守球員 | Not 最佳後衛 |
| All-star team at the 2015 World Championship | 入選2015年世錦賽最佳陣容 | 最佳陣容: H |
| Hong Kong's MVP in ... | 港隊最有價值球員 | H, M. MVP only where it is tight |
| EHF Hall of Fame since 2023 | 2023年入選歐洲手協名人堂 | |
| Voted France's best pivot of all time in 2010 | 2010年獲選法國史上最佳中鋒 | |
| Named greatest of all time by the world federation in 2010 | 2010年獲國際手協選為史上最佳球員 | |
| Seen as the world's best player | 公認的世界最佳球員 | Only where English says "seen as" |

### Goals and games

| English | Chinese | Note |
|---|---|---|
| Top scorer at the 2021 World Championship | 2021年世錦賽神射手 | 神射手: H |
| Top scorer with 59 goals at Euro 2016 | 2016年歐錦賽神射手，入59球 | |
| Bundesliga top scorer 2016 with 229 goals | 2016年德甲神射手，入229球 | |
| French, Spanish league top scorer 2018 | 2018年法國聯賽神射手, 西班牙聯賽神射手 | |
| 40 goals at Euro 2024 | 2024年歐錦賽入40球 | |
| 230 goals in the 2023/24 season | 2023/24球季入230球 | |
| 500 goals in 150 games for Norway | 代表挪威上陣150場，入500球 | Games first. National team: 代表 and 上陣 (H) |
| 150 games for Iceland | 代表冰島上陣150場 | |
| 700 goals for Tunisia | 代表突尼西亞入700球 | |
| 900 goals for Ivry | 為Ivry入900球 | Club: 為, not 代表 |
| 1,532 goals for the club | 為球會入1,532球 | |
| More than 500 goals for Norway | 代表挪威入超過500球 | |
| More than 200 games for Sweden | 代表瑞典上陣超過200場 | |
| 20 goals for Switzerland at Euro 2020 | 2020年歐錦賽代表瑞士入20球 | |
| 100 goals in his first 20 games for the Faroes | 代表法羅群島首20場入100球 | |
| 800 league goals for Barcelona | 聯賽為巴塞隆拿入800球 | 聯賽 comes first, 為…在聯賽入 sounds translated |
| 700 goals for Tunisia by January 2025 | 截至2025年1月，代表突尼西亞入700球 | |
| Record 58 goals at the 1999 World Championship | 1999年世錦賽入58球，歷來最多 | |
| Norway's record scorer | 挪威史上入球最多 | |
| Portugal's record scorer with 900 goals | 葡萄牙史上入球最多，共900球 | |
| World record scorer until 2020 | 世界入球紀錄保持至2020年 | 2020年前 can also mean that he never lost it to anybody |
| Record 250 games for Spain | 代表西班牙上陣250場，歷來最多 | |
| Top-two scorer at the 1993 World Championship | 1993年世錦賽入球榜頭2名 | |
| Only two Danes have more | 只有2名丹麥球員入球更多 | |
| 23 goals from 30 shots | 30射23中 | **Own choice** |
| Saved 60 shots at ... | 救出60球 | |
| Saved 5 of 9 shots | 面對9次射門救出5球 | |
| saved five penalties in the 1982 final | 1982年決賽救出5個7米球 | |
| last-second goal, last-second save | 完場前一刻入球, 完場前一刻救出射門 | Don't write 最後1秒: English doesn't say how many |
| 12 assists in five matches | 5場助攻12次 | |

### Clubs and titles

| English | Chinese | Note |
|---|---|---|
| Champions League winner 2007 | 2007年歐聯冠軍 | |
| Champions League winner 2012 with Kiel | 2012年隨基爾贏得歐聯 | |
| European Cup winner 1983 | 1983年歐冠盃冠軍 | |
| Six European Cups with Barcelona | 隨巴塞隆拿6奪歐洲球會冠軍 | A count may span both cups, so it names neither. 歐冠盃 only for a single title up to 1993, 歐聯 from 1994 |
| EHF Cup winner 2009 | 2009年歐洲手協盃冠軍 | |
| EHF Cup finalist 2010 | 2010年打入歐洲手協盃決賽 | |
| Reached the 2012 Champions League Final Four | 2012年打入歐聯4強 | |
| German, Danish, Swiss champion 2017 | 2017年德國聯賽冠軍, 丹麥聯賽冠軍, 瑞士聯賽冠軍 | Never 德國冠軍 alone |
| Seven German titles with Kiel | 隨基爾7奪德國聯賽冠軍 | |
| Won seven Champions Leagues, six of them with Barcelona | 7奪歐聯冠軍，其中6次隨巴塞隆拿 | |
| Five more seasons at Schaffhausen, 2010 to 2015 | 2010至2015年再為Schaffhausen上陣5季 | |
| Four world titles as coach | 以教練身份4奪世界冠軍 | |
| five years in a row, 2008 to 2012 | 2008至2012年5連冠 | |
| German Cup winner 2018 | 2018年德國盃冠軍 | |
| At Melsungen from 2010 to 2015 | 2010至2015年效力Melsungen | 效力: H |
| At Lemgo since 2019 | 2019年起效力Lemgo | |
| Joined Schaffhausen in 2021 | 2021年加盟Schaffhausen | 加盟: H |
| Joined Lemgo from Magdeburg in 2003 | 2003年由馬格德堡轉投Lemgo | 轉投: H |
| Moved to Kiel in 1990 | 1990年轉投基爾 | |
| Returned to the Löwen in 2021 | 2021年重返Löwen | |
| Back at Celje after 12 years away | 離隊12年後重返Celje | |
| 12 years at Celje | 在Celje效力12年 | Don't put a number right behind a Latin name |
| More than ten years with one club | 效力同一球會超過10年 | |
| In Berlin's goal from 2010 to 2015 | 2010至2015年為柏林把關 | |
| Berlin's right wing from 2010 to 2015 | 2010至2015年為柏林打右翼 | |
| Played for Schaffhausen before joining Kiel | 加盟基爾前效力Schaffhausen | |
| while at Santander | 當時效力桑坦德 | |
| Came through Hannover's youth teams | 漢諾威青訓出身 | |
| Five years in Melsungen's goal | 為Melsungen把關5年 | |
| his only club | 職業生涯只效力過這家球會 | 一生 belongs in an obituary |
| Barcelona retired his number 5 | 巴塞隆拿為他封存5號球衣 | |
| Contract with Berlin until 2028 | 與柏林簽約至2028年 | |

### Captains, first games, people

| English | Chinese | Note |
|---|---|---|
| Captain of Norway | 挪威代表隊隊長 | A club: Melsungen隊長 |
| Captain at Euro 2012 | 2012年歐錦賽擔任隊長 | |
| Captain of the 1988 Olympic champions | 1988年奧運冠軍隊長 | |
| Vice-captain at the 2025 National Games | 2025年全運會副隊長 | |
| Played at Euro 2020 | 出戰2020年歐錦賽 | |
| Played at three Euros in a row | 連續3屆出戰歐錦賽 | |
| Picked for the 2014 and 2018 Asian Games | 入選2014、2018年亞運會名單 | |
| First game for Austria in 2011 | 2011年首次代表奧地利上陣 | |
| Dutch international | 荷蘭代表隊成員 | |
| Swiss wing, Latvian right back | 瑞士翼鋒, 拉脫維亞右輔 | |
| 2.07 m tall | 身高2.07米 | |
| Born in 2001 | 2001年出生 | |
| home Euro 2020 | 以東道主身份出戰2020年歐錦賽 | Not 本土: in Hong Kong that word is political |
| later Germany's coach | 後來擔任德國代表隊主教練 | |
| Twin brother Michael played right back | 孿生兄弟Michael打右輔 | |
| Son of Talant, brother of Alex Dujshebaev | Talant之子，Alex Dujshebaev的兄弟 | |
| The Sorcerer | 「魔法師」 | **Own choice** for his nickname |
| the Šabac Aliens | 「Šabac外星人」 | **Own choice** |

### Hong Kong

| English | Chinese |
|---|---|
| 26 goals at the 2025 National Games, most in the team | 2025年全運會入26球，全隊最多 |
| Captain of the 2025 team, fourth at the National Games | 2025年港隊隊長，全運會奪殿軍 |
| Coached Hong Kong to fourth at the 2025 National Games | 率領港隊奪2025年全運會殿軍 |
| Hong Kong's MVP in the 2025 National Games semi-final | 2025年全運會4強港隊最有價值球員 |
| Hong Kong's MVP in the 21-20 win over Shanghai in 2025 | 2025年以21:20擊敗上海，港隊最有價值球員 |
| MVP of the 30-30 draw with Oman in January 2026 | 2026年1月對阿曼30:30賽和，全場最有價值球員 |
| Six goals against China at the 2026 Asian Games | 2026年亞運會對中國入6球 |

Hong Kong came **fourth** at the 2025 National Games. No text may say bronze or medal.

### Clubs in facts

- In Chinese: Kiel 基爾, Magdeburg 馬格德堡, Berlin 柏林, Hannover 漢諾威, Hamburg 漢堡, Barcelona 巴塞隆拿, Santander 桑坦德, Valladolid 華拉度列, Paris 巴黎聖日耳門, Montpellier 蒙彼利埃, Nantes 南特, Zagreb 薩格勒布, Sporting 士砵亭, Porto 波圖, Benfica 賓菲加, Dinamo 布加勒斯特戴拿模, Steaua 布加勒斯特星隊.
- In Latin letters, in the short form English uses: Löwen, Melsungen, Lemgo, Gummersbach, Essen, Schaffhausen, Zürich, Celje, Veszprém, Ivry, Vitrolles, Kolstad, Drott, Redbergslid, Bidasoa, León, Minsk, Metaloplastika, and every other club.

### Other places in facts

阿曼, 伊朗, 印度, 約旦, 中國, 上海, 廣東, 新西蘭, 斯洛伐克, 馬其頓 (where English has Macedonia), 捷克, 拉脫維亞, 古巴, 西德, 維也納 (Vienna), 雷克雅未克 (Reykjavík). Not seen on an opened page, but the usual Hong Kong forms: 馬其頓, 拉脫維亞, 古巴, 西德, 維也納, 雷克雅未克.

## Team names in sentences

`data/i18n/zh/teams.json` has bare names, all 44 nations and the 18 clubs that differ from the Latin name. Chinese has no endings, so most sentences work with any name:

- {team}以31:28勝出
- 對{team}, 擊敗{team}, 不敵{team}
- 2010年代{team} (decade first) or {team}，2010年代 on a label
- 止步8強，27:28不敵{team}

Three traps:

- **隊.** Don't add it to a name: 哥本哈根隊 is fine, 布加勒斯特星隊隊 is not.
- **代表.** 代表{team}上陣 is for nations. For clubs: 為{team}上陣 or 效力{team}.
- **他們.** Don't point back at a team with 他們. Repeat the name or say 對手.

**Countries** as Hong Kong papers write them. Opened: 法羅群島, 北馬其頓, 斯洛文尼亞, 塞爾維亞, 羅馬尼亞, 匈牙利, 意大利, 葡萄牙, 瑞士 (H 823546), 沙特阿拉伯, 突尼西亞, 佛得角, 卡塔爾, 阿爾及利亞, 克羅地亞, 烏拉圭 (H 60358558), 白俄羅斯 (H 41715), 埃及, 科威特, 巴林 (M). The big ones (法國, 美國, 巴西) need no source. 南韓: HK01 also writes 韓國, 南韓 was seen in search results only. Historic teams: 蘇聯, 南斯拉夫, 東德.

**Clubs.** Where the city or the football club has a settled Hong Kong form, we use it, although the handball club is another one.

| Club | Chinese | Where it was seen |
|---|---|---|
| Kiel, Hamburg | 基爾, 漢堡 | H 60239841, football |
| Magdeburg | 馬格德堡 | N 39030059052 |
| Hannover-Burgdorf | 漢諾威 | headline, S |
| Füchse Berlin | 柏林 | the city. **Own choice** without Füchse |
| Barcelona, Paris Saint-Germain | 巴塞隆拿, 巴黎聖日耳門 | headlines, H |
| Teka Santander | 桑坦德 | headlines, M, N, O, football |
| Valladolid | 華拉度列 | headlines, H |
| Montpellier, Nantes | 蒙彼利埃, 南特 | headlines, M, N, R, H |
| Zagreb | 薩格勒布 | headlines, N, S |
| København | 哥本哈根 | headlines, H, R |
| Sporting, Porto, Benfica | 士砵亭, 波圖, 賓菲加 | H 770805 |
| Steaua | 布加勒斯特星隊 | headline, N |
| Dinamo București | 布加勒斯特戴拿模 | **Own choice**, like 基輔戴拿模 (H, M) |

Without an entry, so in Latin letters: everybody else. For Partizan, Essen, SKA Minsk, Vardar Skopje and Aalborg we found no Hong Kong form. The search tool said on.cc writes 草蜢 and 蘇黎世 for the Zürich clubs, but the opened page showed neither, and to most readers 草蜢 is the pop group.

## Player names

`data/i18n/zh/names.json`, 91 people. All ids are person ids in `data/rosters`.

- **Hong Kong (30):** from the checked list `names-zh.json` of the Hong Kong research, unchanged. The whole Hong Kong squad.
- **Kang Jae-won, 姜在源 (Q562756):** the magazine of the Japan Handball Association, November 1988, and Xinhua and sport.gov.cn, all three under his name (addresses in `ja.md` and `cn.md`). The three characters are the same in every script.
- **Korea (16):** from the handbooks the Korean Olympic Committee printed for its own teams. The pages are pictures and were read by eye, and the birth dates printed there match Wikidata for each of them.
- **Japan (44):** the characters of the Japanese names, see `ja.md`. 38 are the same as there, the others are in the form Hong Kong uses: 宮崎 for 宮﨑, 豐田 for 豊田. No Hong Kong page is noted for any of them.

| Id | Latin | Chinese characters | Beijing 2008 | Guangzhou 2010 |
|---|---|---|---|---|
| Q495197 | Yoon Kyung-shin | 尹京信 | yes | yes |
| Q6362187 | Kang Il-koo | 姜一求 | yes | yes |
| Q5646636 | Han Kyung-tai | 韓景泰 | yes | |
| Q7137847 | Park Jung-geu | 朴重奎 | yes | yes |
| Q7137676 | Park Chan-yong | 朴贊龍 | yes | |
| Q6515259 | Lee Tea-young | 李駄榮 | yes | yes |
| Q6409501 | Kim Tea-wan | 金泰完 | yes | yes |
| Q6180301 | Jeong Yi-kyeong | 鄭義京 | yes | yes |
| Q6424152 | Ko Kyung-soo | 高經水 | yes | |
| Q7124072 | Paek Won-chul | 白元喆 | yes | yes |
| Q8055198 | Yoon Kyung-min | 尹京敏 | yes | |
| Q11522461 | Lee Jae-woo | 李才佑 | yes | yes |
| Q1075512 | Cho Chi-hyo | 趙治效 | yes | |
| Q7137673 | Park Chan-young | 朴贊煐 | | yes |
| Q6513239 | Lee Chang-woo | 李彰佑 | | yes |
| Q8059906 | Yu Dong-geun | 柳東根 | | yes |

**These Koreans stay in Latin letters, so the squad is mixed:**

- Ji Seung-hyun: 池承炫 is only on Korean Wikipedia. A search for a second source found none.
- Jung Su-young: both handbooks print 政秀泳, but 政 is hardly a surname and looks like a misprint.
- Park Min-chul, Lim Duk-jun, Jeong Han, Na Seung-do, Eom Hyo-won: no page found.

Kim Ekdahl Du Rietz is 魏德甘 in one HK01 article. He keeps the Latin spelling, like all Europeans.

## Tone

A friend on the sofa who has watched handball all his life. Warm, quick, dry, a bit teasing, never mean. He says what happened and why. No shouting and no advertising words.

1. 進攻夠快，防守卻中門大開。
2. 門將屢救險球，贏就贏在這裏。
3. 沒聽過他？世紀最佳球員，選了再說。
4. 右手球員打右翼不是不行，只是要賠上幾球。
5. 止步8強，可惜。這隊底子不差，再來一次。

## Pages used

Opened and read as text:

- Handball association: [2025手球規則](http://www.handball.org.hk/6_Referee/2025-2026/IHF手球球例2025_20250905.pdf), first edition of the translation, linked from [the referees' page](http://www.handball.org.hk/referee.htm)
- Chinese University of Hong Kong: [handball handout](https://cuhk.edu.hk/peu/Intranet/subjectmaterials/handouts/2024/NHB.pdf)
- HK01 on handball, each under `https://www.hk01.com/article/` and its number: 60292590, 60292951, 60293216, 60294311, 60335721, 60386104, 60397701, 60400822, 60402018, 60403420, 60404120, 60405951, 60405992, 60417008 (Paris, 歐聯四強)
- HK01 on other sports: 16379 (戰績), 41715, 60284718, 60358558, 60364324, 823546 (countries), 60239841, 770805 (clubs, 神射手), 60372740 (最佳陣容), 635673 (old European cups), 60383053 (德國足球先生)
- Ming Pao Weekly on the Hong Kong team: [259467](https://www.mpweekly.com/culture/%E7%A4%BE%E6%9C%83/%E5%85%A8%E9%81%8B%E6%9C%83-%E6%89%8B%E7%90%83-%E7%94%B7%E5%AD%90%E6%89%8B%E7%90%83-259467), [260150](https://www.mpweekly.com/culture/%E7%A4%BE%E6%9C%83/%E5%85%A8%E9%81%8B%E6%9C%83-%E6%89%8B%E7%90%83-%E7%94%B7%E5%AD%90%E6%89%8B%E7%90%83-260150), [260281](https://www.mpweekly.com/culture/%E7%A4%BE%E6%9C%83/%E5%85%A8%E9%81%8B%E6%9C%83-%E6%89%8B%E7%90%83-%E7%94%B7%E5%AD%90%E6%89%8B%E7%90%83-260281), [263259](https://www.mpweekly.com/culture/%E7%A4%BE%E6%9C%83/%E6%89%8B%E7%90%83-%E9%A6%99%E6%B8%AF%E9%9A%8A-%E9%81%8B%E5%8B%95-263259), [263858](https://www.mpweekly.com/culture/%E7%A4%BE%E6%9C%83/%E4%BA%9E%E9%8C%A6-%E5%85%A8%E9%81%8B%E6%9C%83-%E6%89%8B%E7%90%83-263858)
- RTHK: [最佳門將](https://news.rthk.hk/rthk/ch/component/k2/1862852-20260720.htm). Now Sports: [馬格德堡](https://sports.now.com/home/news/details?id=39030059052). Sing Tao: [名宿](https://www.stheadline.com/football-news/3564317/). on.cc: three football pages on the old European cups
- Korean names: [handbook Beijing 2008](http://www.sports.or.kr/download/nat_game/2008kor.pdf), PDF page 17, and [handbook Guangzhou 2010](http://www.sports.or.kr/download/nat_game/2010_gz_ag_pr.pdf), PDF pages 71 to 73, both in the copy of the Wayback Machine

Seen only as headlines or search result text, not opened: 漢諾威, 巴塞隆拿, 巴黎聖日耳門, 桑坦德, 華拉度列, 蒙彼利埃, 南特, 薩格勒布, 哥本哈根, 布加勒斯特星隊, 基輔戴拿模, 南韓, 世界足球先生, 「5奪歐霸」, 全勝佳績.

Could not be opened: sportsroad.hk (blocks tools), three RTHK pages (1826933, 1728363 and the Paris 2024 video page), the match tables of on.cc. Not looked at: sportsoho.com, lcsd.gov.hk.

No Hong Kong page was found for: 世界手球先生, 歐錦賽 for handball, 歐洲手協盃, 非洲錦標賽, 長傳 for the keeper's pass, 組隊 for a draft, 9-0 as a record.

## For a native speaker to read first

1. 名宿 for the legends. Does everybody know the word outside football?
2. 組隊 for the draft.
3. 真．高手 as the name of the mode without ratings.
4. 授權條款全文 for "Licences in full".
5. 戰績 as the small word next to a very large `9-0`.
6. 北美及加勒比海錦標賽 and 中南美洲錦標賽.
7. 預留6金幣 in the bar of a Budget draft: the coins the game keeps for the open positions.
