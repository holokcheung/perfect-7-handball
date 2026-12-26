# Japanese glossary and style sheet

For Handball Perfect 7, written for Japan (日本語, ja-JP). Checked on Japanese handball and sports pages on 25 and 26 December 2026 (list at the end). Where a note says **own choice**, no page settled it and a Japanese fan should confirm it. Sources in short: **JHA** is the national federation (reports, squad lists, rulebook, magazine), **League H** the national league, **press** the sports papers and portals, **Wikipedia** the Japanese one, which was the only source for most European clubs.

Written by an AI. No native speaker has confirmed any of it. Where the texts in `src/i18n/ja.ts` and this page differ, the texts are the newer ones.

## Style

- Labels and buttons are plain nouns: 結果, シェア, ドラフト開始. Sentences are friendly です／ます. The hints under the choices count as sentences.
- **あなた** only where the sentence breaks without it. Usually nothing is needed, or この7人, このチーム.
- Player facts are noun phrases without です and without a full stop: 2016年世界最優秀選手.
- Full-width punctuation: 、 。 「」 （） ： ？ ・. Digits and Latin letters are half-width: 7mスロー, 2.03m, GK.
- No exclamation marks, neither ! nor ！. No 。 on buttons, labels and facts. No 。 on the one-sentence notes on the result either, as in English.
- No space between Japanese and digits or Latin names: 1,503得点, Karabaticがいれば. One half-width space only between a team and its decade: デンマーク 2010年代.
- Scores with a half-width hyphen: 31-28 (JHA reports). Never 31対28, never full-width digits.
- Numbers keep the comma: 1,503得点. Dates: 2027年1月13日（水）, 1月13日（水） (JHA). Seasons: 2026-27, in a sentence 2026-27シーズン (League H). English 2025/26 becomes 2025-26.
- Periods: 2015〜2020年, with 〜 (U+301C) and one 年 at the end. Several single years take ・ and a 年 each: 2008年・2012年.
- "More than 1,000" is 1,000得点超 or 1,000試合超. Not 以上, which includes the number itself.
- **Foreign players stay in Latin letters, also in sentences,** without さん and without 選手: Wolff, Karabatic. After a Latin name write the particle directly: Wolffが.
- The game's name stays Handball Perfect 7. The sport is ハンドボール.
- **For the engineers:** set `lang="ja"` on the page. The same character code looks different in Japanese and Chinese fonts, and there are Hong Kong names in every language. Japanese has no spaces, so lines may break anywhere except before 、。）」ー and small kana (`line-break: strict`).
- **Width:** one full-width character takes about as much room as two Latin letters. "Room 14" is seven characters. All widths below are counted that way.

## Positions

| English | Full name (room 14) | "Place at" button (room 21) | "Move to" button | Disc | In a sentence |
|---|---|---|---|---|---|
| goalkeeper | ゴールキーパー | ゴールに置く | ゴールへ移す | GK | ゴールで, GKで |
| left wing | 左サイド | 左サイドに置く | 左サイドへ移す | LW | 左サイドで |
| left back | 左バック | 左バックに置く | 左バックへ移す | LB | 左バックで |
| centre back | センター | センターに置く | センターへ移す | CB | センターで |
| right back | 右バック | 右バックに置く | 右バックへ移す | RB | 右バックで |
| right wing | 右サイド | 右サイドに置く | 右サイドへ移す | RW | 右サイドで |
| pivot | ポスト | ポストに置く | ポストへ移す | PV | ポストで |

- **Discs:** GK, LW, LB, CB, RB, RW, PV are the codes League H prints next to every player, and JHA's squad for the 2027 World Championship uses GK, LW, RW, PV as well. So the letters stay as in English.
- **サイド:** JHA reports write 右サイドから決めた and サイドシュート. The federation's squad list says レフトウィング, which is the official name of the code, not what people say. Don't mix the two.
- **左バック, 右バック:** in the referee handbook 2021 (LB－左バック, RB－右バック). Elsewhere 左右のバック (SPAIA) and レフトバック (Wikipedia, JHA report, once). バックプレーヤー is all three together. Coaches also say 左45°.
- **センター:** JHA reports (センターに入れて). センターバック is the long form (SPAIA). In a sentence about what he does: 司令塔 (press, very common).
- **ポスト or ピヴォット?** Both are right, and nothing else is as split. ポスト fits サイド and センター, and gives ポストシュート and ポストプレー (JHA). ピヴォット is JHA's official word, and the press about today's national team writes ピボット. The how-to text should say it once: ポスト（ピヴォット、PV）. After that only ポスト. A Japanese fan should confirm it.
- What a player can do: 左バックとセンターができます. Three positions: 左バック、センター、ポスト.
- Out of position: 本職ではないポジション. "Plays right back here instead of left back": 本職は左バック、ここでは右バック.
- All players except the goalkeeper: コートプレーヤー (rulebook).

## Ratings

| English | Japanese | Table (room 6) | Note |
|---|---|---|---|
| attack | 攻撃 | 攻撃 | JHA reports. オフェンス is just as common in talk |
| playmaking | 組み立て | 組立 | From 攻撃の組み立て, **own choice**. One word in both places, so that nobody looks for two values. JHA magazine also has ゲームメイク |
| defence | 守備 | 守備 | ディフェンス is more frequent in JHA reports but too wide for the table |
| pace | 速さ | 速さ | |
| saves | セーブ | セーブ | JHA: 好セーブ |
| outlet | 速攻のパス | 球出し | **Own choice.** Explain it once: GKのロングパスで速攻が始まります |
| overall rating | 総合力 | 総合 | |
| goalkeeping (team line, room 13) | GK | GK | |
| team lines | GK, 守備, 攻撃, 組み立て, 速さ | | 組み立て is 8 wide, the longest |
| rating, ratings | 能力値 | 能力 | The word from Japanese sports games, **own choice**. レーティング is understood but colder |
| grade | 評価 | 評価 | S, A+, A, B+ ... stay. 評価A+ |

If a table has room for only one character: 守 (GK is always GK), 攻, 組, 速.

## On the court

| English | Japanese | Note |
|---|---|---|
| save | セーブ | 好セーブ is praise |
| seven-metre throw | 7mスロー | Rulebook, JHA. Never ペナルティ. Say 7mスロー, not PT |
| fast break | 速攻 | 33 times in 26 JHA reports |
| six-metre line | 6mライン | League H, SPAIA. Rulebook: ゴールエリアライン |
| nine-metre line | 9mライン | Rulebook: フリースローライン（9mライン） |
| breakthrough | カットイン | JHA reports. Not 突破 |
| line shot | ポストシュート | JHA magazine, Wikipedia |
| wing shot | サイドシュート | JHA reports |
| shot from the back court | ミドルシュート, ロングシュート | JHA reports. From nine metres and further: ロングシュート. ディスタンスシュート also turns up |
| block | シュートブロック | Wikipedia on ハンドボール has it as a term of its own |
| steal | インターセプト | Rulebook, JHA report and magazine. パスカット is common too (referee handbook) |
| shooting angle | シュートの角度 | 角度がない is the phrase for a tight angle. **Own choice** |
| set a team-mate free | ノーマークにする | The word ノーマーク: referee handbook, Wikipedia. The phrase is **own choice** |
| step out to a shooter | 前に出て止める | **Own choice** |
| gone on a fast break | 速攻に飛び出している | Wikipedia on the wings: 素早い飛び出しから速攻時の得点源. The phrase is **own choice** |
| middle of the defence, centre block | 中央の守備 | **Own choice.** Players count from the outside and call these men 3枚目, too much insider talk for us |
| squad player | 控え選手 | **Own choice** |
| the bench | ベンチ | Rulebook: 交代ベンチ |
| two-minute suspension | 退場 | JHA reports. 2分間退場 |
| extra time | 延長戦 | Rulebook. After a score: 延長 (31-30、延長) |
| shoot-out | 7mスローコンテスト | Rulebook, 18 wide. After a score, where it is small print: 7mコンテスト (**own short form**). Not PK戦 |
| goal, goals | 得点 | 9得点. ゴール is the net, or one particular goal: 決勝点 for the winner |
| assist | アシスト | |
| playmaker (as praise) | 司令塔 | Press |
| star | エース | JHA magazine. In general スター |
| left-hander, right-hander | 左利き, 右利き | JHA magazine 1988 has 左利き and サウスポー |
| played together | 一緒にプレー | Same team, not surely together: 2人とも{team}でプレー |

## Competitions

| English | Japanese | Note |
|---|---|---|
| World Championship 2027 | 2027年世界選手権 | JHA: 世界選手権. With the sport: ハンドボール世界選手権. Never W杯 or ワールドカップ |
| European Championship, Euro | 欧州選手権 | Press and Wikipedia. EURO alone reads as football |
| Asian Championship | アジア選手権 | JHA |
| Asian Games | アジア大会 | Press. JHA's formal name: アジア競技大会 |
| Olympic Games | 五輪 | The press word, and short. オリンピック in the how-to text. Don't add the city |
| African Championship | アフリカ選手権 | Wikipedia: アフリカ男子ハンドボール選手権 |
| South and Central American Championship | 南・中央アメリカ選手権 | No page found, **own choice** |
| Junior World Championship | ジュニア世界選手権 | |
| National Games (China) | 中国全国運動会 | Wikipedia: 中華人民共和国全国運動会. Keep 中国, Japan has national games of its own |
| Champions League | チャンピオンズリーグ | Press: 欧州CL when it is tight |
| European Cup (until 1993) | 欧州チャンピオンズカップ | **Own choice**, no page names the old handball cup. 欧州カップ alone could be any of four cups |
| "European Cups" as a count with Champions League wins in it | 欧州制覇N回 | **Own choice.** Masip (6), Barrufet (7) and Yakimovich (5) won some of theirs after 1993, when the cup had its new name. 欧州制覇 covers both. For a country player add クラブで, or it reads like a European Championship |
| EHF Cup | EHFカップ | Wikipedia |
| Cup Winners' Cup | カップウィナーズカップ | Wikipedia: EHFカップウィナーズカップ |
| City Cup, Challenge Cup | シティカップ, チャレンジカップ | No page found, **own choice** |
| European League | ヨーロピアンリーグ | Wikipedia: EHFヨーロピアンリーグ. Not ヨーロッパリーグ, which is football |
| Final Four | ファイナル4 | Press: FINAL4 |
| Bundesliga | ブンデスリーガ | |
| German, Danish, French, Spanish ... league | ドイツリーグ, デンマークリーグ, フランスリーグ, スペインリーグ | "German champion" is ドイツリーグ優勝, because the Bundesliga only began in 1966 |
| German, Swiss, Spanish cup | ドイツカップ, スイスカップ, スペインカップ | |
| All-Star team | ベストセブン | League H (ベストセブン賞), Wikipedia. Exactly our seven |
| MVP, best player | MVP | League H: 最高殊勲選手賞. MVP is understood everywhere and short |
| best defender | 最優秀ディフェンダー | League H has ベストディフェンダー賞 |
| top scorer | 得点王 | League H, press |
| World Player of the Year | 世界最優秀選手 | Wikipedia on 尹京信: IHF世界最優秀選手賞. On Karabatic: 年間最優秀選手 |
| World Player of the Century | 20世紀の世界最優秀選手 | **Own choice** |
| Hall of Fame | 殿堂 | 殿堂入り |
| draw (for the groups) | 組み合わせ抽選 | Never for the daily draw |
| group stage | 予選ラウンド | JHA, December 2026 |
| group | グループ | グループH (JHA) |
| main round | メインラウンド, in the narrow list of matches メイン and ラウンド may stand on two lines | Press and JHA, with 2次リーグ as an explanation |
| quarter-final, semi-final, final | 準々決勝, 準決勝, 決勝 | JHA |
| bronze match | 3位決定戦 | |
| world champion | 世界選手権優勝 | As a person or team in a sentence: 世界王者 |
| second, third, fourth | 準優勝, 3位, 4位 | League H and JHA. Medals (金, 銀, 銅メダル) only for the Olympics |
| league, league season | リーグ戦, シーズン | |
| league champions | リーグ優勝 | |
| table | 順位表 | |
| points | 勝点 | Digits in the column alone |
| home, away | ホーム, アウェイ | Short: H, A |
| win, draw, loss | 勝, 分, 敗 | In a sentence 勝ち, 引き分け, 負け |
| 5 wins in a row, 3 titles in a row | 5連勝, 3連覇 | |

**Table heads,** after JHA's tables, cut to one character: 順, チーム, 試, 勝, 分, 敗, 差, 点. Long forms for screen readers: 順位, チーム, 試合数, 勝ち, 引き分け, 負け, 得失点差, 勝点. Order 勝, 分, 敗, the same as in English.

**The record.** 9-0 alone looks like the score of a match. In running text the Japanese form is always 勝, 分, 敗, in this order.

| English | Japanese |
|---|---|
| 9-0, big number | 9-0, with 勝敗 as the small word next to it (room 7, 4 wide, **own choice**) |
| 9-0 in a sentence | 9勝0敗, or 9戦全勝 |
| 34-0 in a sentence | 34勝0敗, or 34戦全勝 |
| 6-2 | 6勝2敗 |
| 8-0 with 1 draw | 8勝1分0敗. Without draws 分 is left out |
| Can you go 9-0? | 9-0 全勝できますか？ (**own choice**). What stands behind the record goes to a line of its own, and no line can begin with の |
| Can you go 34-0? | 34-0 全勝できますか？ |
| the same without the record | 全部勝てますか？ |
| perfect seven | パーフェクトな7人 |
| perfect season | 全勝シーズン |

The home question has the record exactly once and nothing before it, so the number stands first and huge. The rival is 目指せ、{record}の全勝: catchier, but it is a slogan and no longer a question. 無敗 allows draws, so never use it for 9-0.

**How far you got** (room 26): 世界選手権優勝, 世界選手権準優勝, 世界選手権3位, 世界選手権4位, 世界選手権ベスト8, メインラウンド敗退, 予選ラウンド敗退, リーグ優勝, リーグ6位. The line is shared as text alone, so it names the competition wherever there is room. 世界選手権メインラウンド敗退 is 28 wide, two too many. ベスト8 is how Japan says "out in the quarter-final", and it is exact.

## The game

These are this game's own words, so no handball page can confirm them all. Let a Japanese player read them once.

| English | Japanese | Note |
|---|---|---|
| 1970s, 1980s, 1990s | 1970年代, 1980年代, 1990年代 | 8 wide, so the long form fits the label |
| 2000s, 2010s, 2020s | 2000年代, 2010年代, 2020年代 | Short, only if it gets tighter: 70年代, 80年代, 90年代, 00年代, 10年代, 20年代 |
| this season (label) | 2026-27 | 7 wide |
| decade | 年代 | |
| legend, legends | レジェンド | 10 wide. The label next to a team has room for 8: test it, and if it breaks use 伝説 |
| the greats of {team} | {team}のレジェンドたち | |
| today's squads | 今季メンバー | 12 wide. In a line with others: 今季 |
| all time | 歴代 | 歴代最多, 歴代ベストセブン |
| national teams | 代表 | In full 代表チーム, 10 wide |
| clubs | クラブ | |
| daily draw | 今日のドラフト | 14 wide, exactly the room. Not 抽選, not くじ |
| draft | ドラフト | Known from baseball |
| start draft, continue draft | ドラフト開始, ドラフト再開 | 12 wide |
| new draft | 新しいドラフト | |
| spin (verb) | ルーレットを回す | Button: 回す |
| spin (noun) | ルーレット | **Own choice.** Never ガチャ: that means paid loot boxes, and this game is free |
| a rare spin | レジェンド登場。 | Only on a legend spin. |
| round 3 of 7 | 7人中3人目 | 10 wide. ラウンド3/7 is the literal form |
| coin, coins | コイン | 70コイン |
| keep 12 for the rest | 残り枠に12コイン | 16 wide. With the word, because 12 alone could be players. Three lines in the bar at 320 px |
| reroll (noun, verb) | 引き直し, 引き直す | |
| new team (reroll) | 別チーム | 8 wide |
| new decade (reroll) | 別年代 | 6 wide |
| new team's legends (reroll) | 別チームのレジェンド | 20 wide, exactly the room |
| same team since 2000 (reroll) | 同チームの2000年以降 | 20 wide. **Own choice** |
| 2 left (after a reroll) | あと2回 | |
| your seven | スタメン | Starting seven, in JHA reports. In sentences この7人 |
| already in your seven | 選択済み | |
| no open position | 空きなし | 空きポジションなし is 18 wide and doesn't fit under a name on a small phone |
| nobody here fits left wing | このチームに、今選べる左サイドの選手はいません | |
| costs too much | コイン不足 | |
| result, matches | 結果, 試合 | |
| share, copy text, save image | シェア, テキストをコピー, 画像を保存 | |
| play again | もう一度 | |
| skip | スキップ | |
| new best | 自己ベスト | |
| how to play, about | 遊び方, このゲームについて | |
| unofficial fan game | 非公式ファンゲーム | |
| licences in full (link and headline) | ライセンス全文 | |
| The licences didn't load. Check your connection and reload the page. | ライセンスを読み込めませんでした。通信状況を確認して、ページを再読み込みしてください。 | The same second sentence stands behind a language or a text that didn't load |

### The three styles

Three labels stand in a row, room 9 each. App ids: `open`, `memory`, `budget`.

| English | Japanese | Hint under it (room 48) |
|---|---|---|
| Easy | イージー (8) | 選手の能力値を見ながら選べます (30) |
| Real Baller | ガチ勢 (6) | 名前とポジションだけ、順番はランダム。評価は最後に |
| Budget | 予算制 (6) | 予算は{coins}コイン、スター選手は高額です (about 38) |

**Easy,** three candidates: **イージー (choice)**, the word on the difficulty menu of Japanese games. かんたん, warmer but for children. エンジョイ勢, the true opposite of ガチ勢 and funny, but 12 wide and it tells nobody that the ratings are shown.

**Real Baller,** three candidates:

1. **ガチ勢 (choice).** Those who play for real. Young fans say it about games and sport alike, it has the pride and the wink of "real baller", and it is three characters. ガチ is in the federation's own magazine: ガチンコ勝負. The meaning was confirmed only in search results, on a slang dictionary and a games magazine.
2. **玄人.** The connoisseur, read くろうと. Cool and dry, but it sounds older, and some young players will stumble over the reading.
3. **目利き.** One who knows quality at a glance. It fits the task best, picking players without numbers, but it comes from antiques and fish markets and has no swagger.

In a sentence: ガチ勢モード. "Now do it in Real Baller": 次はガチ勢モードで. A literal リアルボーラー is not a word people know.

**Budget: own choice.** 予算制 says there is a limit. バジェット is 10 wide and unclear. やりくり is charming, but it sounds like housekeeping.

## Team names in sentences

`teams.json` has bare names. Japanese nouns don't bend, so `{team}に`, `{team}の`, `{team}と`, `{team}で`, `{team}戦` and `{team}に31-28で勝利` work with every value.

- **代表 only after a country.** {team}代表 is wrong for a club. Where a text can get both, write {team} alone.
- **Lost to, beat:** {team}に27-28で敗戦, {team}に31-28で勝利. The number of our seven comes first.
- **Hong Kong is 香港,** the same in every language. JHA writes 香港 as well.
- **South Korea is 韓国,** the United States アメリカ, the Netherlands オランダ, the Faroes フェロー諸島, the Soviet Union ソ連 (JHA magazine 1988), East Germany 東ドイツ, North Macedonia 北マケドニア.
- **Clubs follow Japanese Wikipedia** unless a note says otherwise. Joints are written as there: ＝ inside a double place name, ・ between words.
- **Left in Latin letters,** Ademar León, OM Vitrolles and Kolstad because no Japanese form was found, GOG because Japanese pages write GOG too.

| Club | In the file | Why |
|---|---|---|
| SG Flensburg-Handewitt | フレンスブルク | The full name is 34 wide. The short one stands in Wikipedia's Champions League table |
| TSV Hannover-Burgdorf | ハノーファー＝ブルクドルフ | Without TSV, to save room |
| Rhein-Neckar Löwen | ライン＝ネッカー・レーヴェン | 28 wide, one of the two longest. In facts and where it breaks: レーヴェン |
| Portland San Antonio | SDCサン・アントニオ | The club's name on Wikipedia. ポートランド was the sponsor and takes 30 |
| Teka Santander | TEKAサンタンデール | |
| Kadetten Schaffhausen | カデッテン・シャフハウゼン | **Own choice.** Wikipedia has カデッテンSH and the town シャフハウゼン |
| Grasshoppers Zürich | グラスホッパー・チューリッヒ | 28 wide. Wikipedia's name of the whole club without クラブ |
| Partizan Belgrade | パルチザン・ベオグラード | Name of the sports club, seen for football |
| FC Porto, Benfica, Wisła Płock | FCポルト, ベンフィカ, ヴィスワ・プウォツク | Names of the football sections. The handball clubs belong to the same clubs |
| Aalborg, Chambéry, Ivry | オールボー, シャンベリ, イヴリー | Only the names of the towns were found |
| KIF Kolding | コリングIF | As in Wikipedia's Champions League table |
| Vardar Skopje | RKヴァルダル | Yahoo Sports 2024 and Wikipedia. Daily Sports writes RKバルダル |

**Places in facts:** キール, レムゴー, ベルリン, メルズンゲン, マクデブルク, ハノーファー, グンマースバッハ, エッセン, レーヴェン, ザグレブ, ツェリェ, シャフハウゼン, チューリッヒ, バルセロナ, サンタンデール, ビダソア, ステアウア, ミンスク, ポルト, スポルティング, ドロット, レドベルグスリッド, ヴェスプレーム, モンペリエ, イヴリー, パリ, ウィーン, シャバツ, レイキャビク, 上海, 広東, 北京. サン＝ラファエル for Saint-Raphaël. Pays d'Aix, León, Vitrolles and Kolstad stay in Latin letters.

## Player names

Rule: Korea and Hong Kong in the form Japanese media use, and only where a page shows it for exactly that person. Everybody else keeps the Latin spelling. The 44 Japanese players are spelled as in the lists of the Japan Handball Association, see "Added with the twelve new countries". Nobody from mainland China is in the rosters. The ids are in `names.json`.

The names have no space, so where the app cuts out a surname it must show the whole name: 尹京信が, not 信が.

### Korea, used (8)

Checked again by the second reader. "Same birth date" means the page has the birth date that Wikidata has for the player in our data.

| English | Japanese | Proof |
|---|---|---|
| Yoon Kyung-shin | 尹京信 | Own Japanese Wikipedia page, same birth date. Number 2008. Also in the [handbook of the Korean Olympic Committee for Beijing 2008](https://www.sports.or.kr/download/nat_game/2008kor.pdf), p. 31, same birth date |
| Kang Jae-won | 姜在源 | JHA magazine, November 1988, p. 7: サウスポーの姜在源. Korean Wikipedia: 姜在源, same birth date, later at Daido Steel. Japanese Wikipedia on 大同特殊鋼 has him too |
| Paek Won-chul | 白元喆 | Own Japanese Wikipedia page, same birth date. Handbook 2008, same birth date |
| Lee Jae-woo | 李才佑 | Own Japanese Wikipedia page, same birth date. Handbook 2008, same birth date |
| Park Jung-geu | 朴重奎 | Own Japanese Wikipedia page, same birth date. Handbook 2008, same birth date |
| Ko Kyung-soo | 高景洙 | The Japanese league's own [team page of 大同特殊鋼, 2012-13](http://web.archive.org/web/20150402151640/http://www.jhl.handball.jp/jhl37/teams/men/daido.html): 高景洙, コ キョンス, Ko Kyung Soo, same birth date. The Korean handbook of 2008 prints other characters, 高經水. For Japan the league's form counts |
| Jeong Yi-kyeong | チョン・ウィギョン | Japanese Wikipedia on the ジャパンカップ (MVP) and the 2018 medal list. **Two forms in the press:** [Sportiva 2017](https://sportiva.shueisha.co.jp/clm/otherballgame/other/2017/07/31/___split_2/?page=4) writes ジョン・イギョン. His characters are 鄭義京 (handbook 2008, same birth date), not seen on a Japanese page |
| Lee Chang-woo | 李彰佑 | 2018 medal list on Japanese Wikipedia, and the [handbook for Guangzhou 2010](https://www.sports.or.kr/download/nat_game/2010_gz_ag_pr.pdf), p. 139: characters, photo and the same birth date |

### Korea, not used (16)

These stay in Latin letters. Taken out by the second reader: Na Seung-do. ナ・スンド stands only in the 2018 medal list on Wikipedia, with no page about him and no second page.

The other 15 have only a machine-like kana form on Wikidata, and no Japanese page about them was found: Cho Chi-hyo (チョ・チヒョ), Han Kyung-tai (ハン・ギョンテ), Kang Il-koo (カン・イルグ), Lee Tea-young (イ・テヨン), Kim Tea-wan (キム・テワン), Ji Seung-hyun (チ・スンヒョン), Yoon Kyung-min (ユン・ギョンミン), Jung Su-young (チョン・スヨン), Park Chan-yong and Park Chan-young (both パク・チャンヨン), Park Min-chul (パク・ミンチョル), Lim Duk-jun (イム・ドクジュン), Jeong Han (チョン・ハン), Yu Dong-geun (ユ・ドングン), Eom Hyo-won (オム・ヒョウォン).

So one Korean list shows both scripts. If that looks wrong on the screen there is a way out: the two Korean handbooks print the characters of ten of them with the birth date, for example 姜一求, 韓景泰, 尹京敏. Those are the players' real names, but no Japanese page with them was found, except 政秀泳 (Jung Su-young) in the 2018 medal list. A Japanese fan should decide it.

### Hong Kong (30)

The names are those of `data/i18n/zh/names.json`. The second reader found all 30 again in seven official lists of the Hong Kong federation and government (2013 to 2026). Four stand only in lists without Latin letters: 蕭智庭, 何偉傑, 黃嘉愉, 李鑫豪. Japanese media print Hong Kong names in characters, in the Japanese character forms. Nine names change that way. No Japanese page about the players themselves was found, so this is a **rule applied, not a spelling seen**. To go back, use the left column.

| Chinese | In the file | | Chinese | In the file |
|---|---|---|---|---|
| 黃靈聰 | 黄霊聡 | | 黃勝業 | 黄勝業 |
| 李少聰 | 李少聡 | | 黃嘉愉 | 黄嘉愉 |
| 黃健 | 黄健 | | 袁晞彥 | 袁晞彦 |
| 葉滋權 | 葉滋権 | | 黃澤橋 | 黄沢橋 |
| 黃俊灝 | 黄俊灝 | | | |

The other 21 are the same in both.

## Facts: the patterns

For the 911 facts in `data/i18n/facts.en.json`. 683 facts fit one pattern, 54 are two patterns joined by a comma, and the other 174 are translated in full further down. Counted by script. `facts.json` is the final text; a few facts there are smoother than their pattern.

**Placeholders.** Y is a year with 年 (2016年). YY is one or more years: "2008 and 2012" is 2008年・2012年. In Y〜Y年 the first year has no 年 (2015〜2020年). N is a number, always in digits, also where English spells it out (seven titles is 7回). T is a tournament, NAT a country, CLUB a club, POS a position, ADJ a nationality.

**Tournaments (T):** Y年世界選手権, Y年欧州選手権, Y年五輪, Y年アジア大会, Y年アジア選手権, Y年アフリカ選手権, Y年ジュニア世界選手権, Y年中国全国運動会, Y年チャンピオンズリーグ・ファイナル4, Y年ドイツカップ・ファイナル4.

**Leagues and cups:** German ドイツリーグ, Danish デンマークリーグ, French フランスリーグ, Swedish スウェーデンリーグ, Swiss スイスリーグ, Polish ポーランドリーグ, Spanish スペインリーグ, Hungarian ハンガリーリーグ, Yugoslav ユーゴスラビアリーグ, East German 東ドイツリーグ, Soviet ソ連リーグ, Romanian ルーマニアリーグ. Cups: ドイツカップ, スイスカップ, スペインカップ.

**Positions (POS):** GK, 左サイド, 左バック, センター, 右バック, 右サイド, ポスト. "Wing" without a side is サイド.

**Two facts in one line** are joined with 、 in the English order: "Olympic champion 1996, German Cup winner 1997" is 1996年五輪金メダル、1997年ドイツカップ優勝.

**Five rules**

1. The year comes first, then the event, then the result: 2016年欧州選手権得点王.
2. World and European Championship: 優勝, 準優勝, 3位. Olympics: 金メダル, 銀メダル, 銅メダル. Never the other way round.
3. A club stands with で (won there), 在籍 (was there) or 所属 (is there). 在籍 is over, 所属 is today.
4. For a country always 代表: ノルウェー代表で. For a club never.
5. Nothing gets bigger. 歴代最多 only where English says record. Hong Kong was fourth at the 2025 National Games: 4位, never a medal.

### Patterns

| English | Japanese |
|---|---|
| World champion YY | YY世界選手権優勝 |
| World Championship silver YY | YY世界選手権準優勝 |
| World Championship bronze YY | YY世界選手権3位 |
| Olympic champion YY | YY五輪金メダル |
| Olympic silver YY | YY五輪銀メダル |
| Olympic bronze YY | YY五輪銅メダル |
| European champion YY | YY欧州選手権優勝 |
| Euro silver YY | YY欧州選手権準優勝 |
| Euro bronze YY | YY欧州選手権3位 |
| African champion YY | YYアフリカ選手権優勝 |
| Fourth at T | T4位 |
| Eighth at T | T8位 |
| Champions League winner YY | YYチャンピオンズリーグ優勝 |
| Champions League winner Y with CLUB | Y年CLUBでチャンピオンズリーグ優勝 |
| European Cup winner YY | YY欧州チャンピオンズカップ優勝 |
| European Cup winner YY with CLUB | YY CLUBで欧州チャンピオンズカップ優勝 |
| EHF Cup winner YY | YYEHFカップ優勝 |
| EHF Cup finalist Y | Y年EHFカップ決勝進出 |
| Cup Winners' Cup winner YY | YYカップウィナーズカップ優勝 |
| City Cup winner Y | Y年シティカップ優勝 |
| Challenge Cup winner Y | Y年チャレンジカップ優勝 |
| European League winner Y | Y年ヨーロピアンリーグ優勝 |
| ADJ champion YY | YYLEAGUE優勝 |
| ADJ Cup winner YY | YYCUP優勝 |
| ADJ champion and ADJ Cup winner YY | YYLEAGUEとCUPで優勝 |
| ADJ champion and Champions League winner Y | Y年LEAGUEとチャンピオンズリーグで優勝 |
| N ADJ titles | LEAGUE優勝N回 |
| N ADJ titles with CLUB | CLUBでLEAGUE優勝N回 |
| N Champions League titles with CLUB | CLUBでチャンピオンズリーグ優勝N回 |
| N European Cups with CLUB | CLUBで欧州チャンピオンズカップ優勝N回. If the count includes a year after 1993: CLUBで欧州制覇N回 |
| World Player of the Year YY | YY世界最優秀選手 |
| World Player of the Year YY while at CLUB | YY世界最優秀選手（当時CLUB） |
| World Player of the Century | 20世紀の世界最優秀選手 |
| EHF Player of the Year Y | Y年EHF年間最優秀選手 |
| EHF Hall of Fame since Y | Y年EHF殿堂入り |
| ADJ Player of the Year YY | YYADJ年間最優秀選手 |
| ADJ Player of the Year YY while at CLUB | YYADJ年間最優秀選手（当時CLUB） |
| Best player at T | TのMVP |
| Best player in LEAGUE YY | YYLEAGUEのMVP |
| Best POS at T | Tの最優秀POS |
| Best POS at T and T | TとTの最優秀POS |
| Best POS at T, aged N | N歳でTの最優秀POS |
| Best POS in LEAGUE YY | YYLEAGUEの最優秀POS |
| Best defender at T | Tの最優秀ディフェンダー |
| Best defender in LEAGUE YY | YYLEAGUEの最優秀ディフェンダー |
| All-star team at T | Tベストセブン |
| All-star team at T and T | TとTのベストセブン |
| Top scorer at T | T得点王 |
| Top scorer with N goals at T | T得点王（N得点） |
| Bundesliga top scorer YY | YYブンデスリーガ得点王 |
| Bundesliga top scorer YY with N goals | YYブンデスリーガ得点王（N得点） |
| LEAGUE top scorer YY | YYLEAGUE得点王 |
| LEAGUE top scorer YY with N goals | YYLEAGUE得点王（N得点） |
| NAT's top scorer at T | TでNAT代表のチーム最多得点 |
| NAT's record scorer | NAT代表の歴代最多得点者 |
| NAT's record scorer with N goals | NAT代表の歴代最多得点者（N得点） |
| CLUB's record scorer with N goals | CLUBの歴代最多得点者（N得点） |
| N goals in N games for NAT | NAT代表でN試合N得点 |
| N goals in his first N games for NAT | NAT代表の最初のN試合でN得点 |
| N games for NAT | NAT代表でN試合出場 |
| N games for CLUB | CLUBでN試合出場 |
| N goals for NAT | NAT代表でN得点 |
| N goals for NAT by January Y | NAT代表でN得点（Y年1月時点） |
| N goals for NAT at T | TでNAT代表としてN得点 |
| N goals for CLUB | CLUBでN得点 |
| N goals at T | TでN得点 |
| N goals at the home Euro Y | 自国開催のY年欧州選手権でN得点 |
| N goals at T, most in the team | TでN得点、チーム最多 |
| N goals in the Y season | YシーズンにN得点 |
| N Bundesliga goals in the Y season | YシーズンのブンデスリーガでN得点 |
| N goals in LEAGUE | LEAGUEでN得点 |
| N league goals for CLUB | CLUBでリーグ戦N得点 |
| More than N goals for NAT | NAT代表でN得点超 |
| More than N games for NAT | NAT代表でN試合超に出場 |
| More than N league goals for CLUB | CLUBでリーグ戦N得点超 |
| Record N games for NAT | NAT代表で歴代最多のN試合出場 |
| Record N goals at T | Tで歴代最多のN得点 |
| At CLUB from Y to Y | Y〜Y年CLUB在籍 |
| At A from Y to Y, then B | Y〜Y年A在籍、その後Bへ |
| At CLUB from Y to Y, his only club | Y〜Y年CLUB一筋 |
| At CLUB since Y | Y年からCLUB所属 |
| N years at CLUB | CLUBにN年在籍 |
| N seasons with CLUB | CLUBでNシーズン |
| N years in CLUB's goal | CLUBのGKをN年 |
| In CLUB's goal from Y to Y | Y〜Y年CLUBのGK |
| CLUB's POS from Y to Y | Y〜Y年CLUBのPOS |
| In CLUB's first team since Y | Y年からCLUBのトップチーム所属 |
| Came through CLUB's youth teams | CLUBの下部組織出身 |
| Joined CLUB in Y | Y年CLUB加入 |
| Joined CLUB as a junior in Y | Y年CLUBの下部組織に加入 |
| Joined A from B in Y | Y年BからAへ移籍 |
| Moved to CLUB in Y | Y年CLUBへ移籍 |
| Moved from A to B in Y | Y年AからBへ移籍 |
| Returned to CLUB in Y | Y年CLUB復帰 |
| Returned to A from B in Y | Y年BからAへ復帰 |
| Back at CLUB after N years away | N年ぶりにCLUB復帰 |
| Contract with CLUB until Y | CLUBとY年まで契約 |
| First game for NAT in Y | Y年NAT代表デビュー |
| Captain of NAT | NAT代表のキャプテン |
| Captain of CLUB | CLUBのキャプテン |
| Captain at T | Tでキャプテン |
| Vice-captain at T | Tで副キャプテン |
| Captain of NAT at T | TでNAT代表のキャプテン |
| Captain of the Y Olympic champions | Y年五輪金メダルチームのキャプテン |
| Captain of the Y world champions | Y年世界選手権優勝チームのキャプテン |
| Played at T | T出場 |
| Played at T and T | TとT出場 |
| Played at N World Championships | 世界選手権にN回出場 |
| Played at N Euros | 欧州選手権にN回出場 |
| Played at N Euros in a row | 欧州選手権にN大会連続出場 |
| Played for NAT at T | NAT代表としてT出場 |
| Picked for the YY Asian Games | YYアジア大会代表に選出 |
| Born in Y | Y年生まれ |
| N m tall | 身長Nm |
| ADJ international | NAT代表 |
| ADJ POS | NATのPOS |
| Goalkeeper for NAT | NAT代表のGK |
| Right wing for NAT | NAT代表の右サイド |

Examples, all from the file:

- Best right wing at the 2016 Olympics: 2016年五輪の最優秀右サイド
- At Melsungen from 2015 to 2020: 2015〜2020年メルズンゲン在籍
- Danish champion 2011 and 2012: 2011年・2012年デンマークリーグ優勝
- Hungarian Player of the Year 2013, 2015 and 2016: 2013年・2015年・2016年ハンガリー年間最優秀選手
- World Player of the Year 1994 and 1996 while at Santander: 1994年・1996年世界最優秀選手（当時サンタンデール）
- 80 goals in his first 22 games for Norway: ノルウェー代表の最初の22試合で80得点
- Joined Schaffhausen from Berlin in 2014: 2014年ベルリンからシャフハウゼンへ移籍
- Returned to the Löwen from Paris in 2019: 2019年パリからレーヴェンへ復帰
- Back at Celje after 12 years away: 12年ぶりにツェリェ復帰
- Contract with Berlin until 2030: ベルリンと2030年まで契約
- Romania's record scorer with 1,414 goals: ルーマニア代表の歴代最多得点者（1,414得点）
- World Championship bronze 1999, EHF Hall of Fame since 2024: 1999年世界選手権3位、2024年EHF殿堂入り
- Best defender at Euro 2010 and 2018: 2010年・2018年欧州選手権の最優秀ディフェンダー
- 12 years at Steaua, Romania's record scorer: ステアウアに12年在籍、ルーマニア代表の歴代最多得点者

### One-offs, translated in full

These 174 facts fit no pattern. The table is the same as `facts.json` after the second reading, line by line.

| English | Japanese |
|---|---|
| 1,015 goals for Denmark, only two Danes have more | デンマーク代表で1,015得点、上回るのは2人だけ |
| 1,026 goals for Sweden as a pivot, world champion 1990 | スウェーデン代表のポストとして1,026得点、1990年世界選手権優勝 |
| 1,123 goals for Iceland, only two Icelanders have more | アイスランド代表で1,123得点、上回るのは2人だけ |
| 1,412 international goals, more than any other German | 代表通算1,412得点、ドイツ人選手で最多 |
| 1,532 goals for the club, European Cup winner 1979 and 1980 | クラブ通算1,532得点、1979年・1980年欧州チャンピオンズカップ優勝 |
| 12 Romanian titles and the 1977 European Cup with Steaua | ステアウアでルーマニアリーグ12回、1977年欧州チャンピオンズカップ優勝 |
| 12 assists in five matches at the 2014 Asian Games | 2014年アジア大会で5試合12アシスト |
| 143 games for Austria, played at the home Euro 2010 | オーストリア代表で143試合、自国開催の2010年欧州選手権に出場 |
| 15 goals in one match, four world titles in a row as coach | 1試合15得点、監督として世界選手権4連覇 |
| 157 games for Austria, captain of the national team | オーストリア代表で157試合出場、代表キャプテン |
| 19 goals for Norway in one match at Euro 2006 | 2006年欧州選手権の1試合でノルウェー代表として19得点 |
| 2.02 m tall, played at Euro 2002, 2004 and 2006 | 身長2.02m、2002年・2004年・2006年欧州選手権出場 |
| 2.05 m tall, son of Martin Rubin | 身長2.05m、Martin Rubinの息子 |
| 23 goals from 30 shots at the 2026 Asian Championship | 2026年アジア選手権でシュート30本、23得点 |
| 36 goals at the 2026 Asian Championship, 13 against India | 2026年アジア選手権で36得点、うちインド戦13得点 |
| 42 goals in six games at the 1988 Olympics | 1988年五輪で6試合42得点 |
| 46 goals at Euro 2020, where Austria came eighth | 2020年欧州選手権で46得点、オーストリアは8位 |
| 57 goals in Sporting's 2010 Challenge Cup win | スポルティングが優勝した2010年チャレンジカップで57得点 |
| 763 goals for Poland, coached them to the 2007 world final | ポーランド代表で763得点、監督として2007年世界選手権決勝に導く |
| All-star team at Euro 2024, aged 38 | 38歳で2024年欧州選手権ベストセブン |
| All-star team: Euro 2016 and 2018, World Championship 2017 | ベストセブン：2016年・2018年欧州選手権、2017年世界選手権 |
| Best goalkeeper at Euro 1998 while at Redbergslid | 1998年欧州選手権の最優秀GK（当時レドベルグスリッド） |
| Best pivot at Euro 1998, won seven Champions Leagues | 1998年欧州選手権の最優秀ポスト、チャンピオンズリーグ優勝7回 |
| Best pivot at the 1993 World Championship and 1996 Olympics | 1993年世界選手権と1996年五輪の最優秀ポスト |
| Best pivot at the 1995 World Championship, held in Iceland | アイスランド開催の1995年世界選手権の最優秀ポスト |
| Best player at the 1993 World Championship and Euro 1994 | 1993年世界選手権と1994年欧州選手権のMVP |
| Best player at the EHF Excellence Awards 2024 and 2026 | 2024年・2026年EHFエクセレンス・アワード最優秀選手 |
| Best player in the Bundesliga every year from 2014 to 2018 | 2014年から2018年まで毎年ブンデスリーガMVP |
| Best right back at Euro 1994, the first Euro ever played | 1994年の第1回欧州選手権の最優秀右バック |
| Best right back at the 1992 Olympics with 45 goals | 1992年五輪の最優秀右バック、45得点 |
| Best right wing at Euro 1994, five major titles with Sweden | 1994年欧州選手権の最優秀右サイド、スウェーデン代表で主要大会優勝5回 |
| Born in Reykjavík in 2005 | 2005年レイキャビク生まれ |
| Bundesliga top scorer and German Player of the Year 1996 | 1996年ブンデスリーガ得点王、ドイツ年間最優秀選手 |
| Captain and playmaker of the 1980 Olympic champions | 1980年五輪金メダルチームのキャプテン兼司令塔 |
| Captain of Berlin after Paul Drux | Paul Druxの後を継いだベルリンのキャプテン |
| Captain of East Germany, banned before the 1980 Olympic gold | 東ドイツ代表のキャプテン、1980年五輪の金メダルを前に出場禁止処分 |
| Captain of Spain, won six European Cups | スペイン代表のキャプテン、クラブで欧州制覇6回 |
| Captain of the 2025 team, fourth at the National Games | 2025年中国全国運動会で4位に入ったチームのキャプテン |
| Champions League top scorer 1999 and 2000 | 1999年・2000年チャンピオンズリーグ得点王 |
| Champions League top scorer 2017 | 2017年チャンピオンズリーグ得点王 |
| Champions League winner 1994, one of his five European Cups | 1994年チャンピオンズリーグ優勝を含む欧州制覇5回 |
| Champions League winner 1995 and 2002 with two clubs | 1995年・2002年に別々のクラブでチャンピオンズリーグ優勝 |
| Champions League winner 1995 as Bidasoa's goalkeeper | 1995年ビダソアのGKとしてチャンピオンズリーグ優勝 |
| Champions League winner 1995, 14 goals in the two-leg final | 1995年チャンピオンズリーグ優勝、決勝2試合で14得点 |
| Champions League winner five years in a row, 1996 to 2000 | 1996年から2000年までチャンピオンズリーグ5連覇 |
| Champions League winner with Barcelona as player and coach | バルセロナで選手としても監督としてもチャンピオンズリーグ優勝 |
| Champions League winner with three clubs | 3つのクラブでチャンピオンズリーグ優勝 |
| Coached Hong Kong to fourth at the 2025 National Games | 監督として2025年中国全国運動会で香港を4位に導く |
| Cup Winners' Cup winner 1993, a first for any French club | 1993年カップウィナーズカップ優勝、フランスのクラブとして初 |
| Cup Winners' Cup winner three years in a row, 1984 to 1986 | 1984年から1986年までカップウィナーズカップ3連覇 |
| Eight German titles and three German Cups with Kiel | キールでドイツリーグ優勝8回、ドイツカップ優勝3回 |
| European Cup winner 1968, later named greatest of all time | 1968年欧州チャンピオンズカップ優勝、後に史上最高の選手に選出 |
| First Frenchman to score 1,000 goals for his country | フランス代表で初めて1,000得点を達成 |
| First World Player of the Year, European Cup winner 1991 | 初代の世界最優秀選手、1991年欧州チャンピオンズカップ優勝 |
| First to win the world title as a player and as a coach | 選手と監督の両方で世界選手権優勝、史上初 |
| Five fast breaks, five goals at the 2026 Asian Championship | 2026年アジア選手権で速攻5本、5得点 |
| Five more seasons at Schaffhausen, 2010 to 2015 | 2010〜2015年シャフハウゼンでさらに5シーズン |
| Four Swedish titles, later World Player of the Century | スウェーデンリーグ優勝4回、後に20世紀の世界最優秀選手に選出 |
| Four seasons in Berlin before Lemgo | レムゴー加入前にベルリンで4シーズン |
| Four-time European champion | 欧州選手権優勝4回 |
| French champion five years in a row, 2008 to 2012 | 2008年から2012年までフランスリーグ5連覇 |
| German Cup winner 2020, final played in June 2021 | 2020年ドイツカップ優勝、決勝は2021年6月に開催 |
| German Player of the Century, chosen in 1999 | 20世紀のドイツ最優秀選手（1999年選出） |
| German Player of the Year 1979, won two European Cups | 1979年ドイツ年間最優秀選手、欧州チャンピオンズカップ優勝2回 |
| German Player of the Year 1992, the first foreign winner | 1992年ドイツ年間最優秀選手、外国人初の受賞 |
| German champion 1988, scorer of 1,123 goals for Iceland | 1988年ドイツリーグ優勝、アイスランド代表で1,123得点 |
| German champion, European Cup winner and top scorer in 1983 | 1983年ドイツリーグ優勝、欧州チャンピオンズカップ優勝、得点王 |
| Goalkeeper in the World Team of the Century, chosen in 2000 | 20世紀の世界ベストチームのGK（2000年選出） |
| Goalkeeper of the Šabac Aliens, twice European Cup winners | 「シャバツの宇宙人」と呼ばれたチームのGK、欧州チャンピオンズカップ優勝2回 |
| Grew up in Šabac, European Cup winner 1985 and 1986 | シャバツ育ち、1985年・1986年欧州チャンピオンズカップ優勝 |
| His last-second save took West Germany to the 1976 Olympics | 終了間際のセーブで西ドイツを1976年五輪に導く |
| Hong Kong's MVP in the 2025 National Games semi-final | 2025年中国全国運動会準決勝で香港のMVP |
| Hong Kong's MVP in the 21-20 win over Shanghai in 2025 | 2025年、上海に21-20で勝った試合で香港のMVP |
| Hong Kong's top scorer at the 2026 Asian Games, 16 goals | 2026年アジア大会で16得点、香港のチーム最多 |
| Icelandic Athlete of the Year 1989, later Germany's coach | 1989年アイスランド年間最優秀スポーツ選手、後にドイツ代表監督 |
| In Germany's squad that won the 2007 World Championship | 2007年世界選手権優勝のドイツ代表メンバー |
| In goal as Magdeburg went 107 home games without defeat | マクデブルクのホーム107試合無敗を支えたGK |
| Joined at seven, won six German titles with his home club | 7歳で入った地元クラブでドイツリーグ優勝6回 |
| Last-second goal beat Norway at the 2009 World Championship | 2009年世界選手権のノルウェー戦、終了間際に決勝点 |
| Later Switzerland's coach | 後にスイス代表監督 |
| MVP of the 30-30 draw with Oman in January 2026 | 2026年1月、オマーンと30-30で引き分けた試合のMVP |
| More than ten years with one club | 同じクラブで10年超プレー |
| Moved to Kiel at 19 | 19歳でキールへ移籍 |
| Named greatest of all time by the world federation in 1992 | 1992年に国際ハンドボール連盟が史上最高の選手に選出 |
| Nine goals from 12 shots at the 2026 Asian Championship | 2026年アジア選手権でシュート12本、9得点 |
| Olympic and world champion, 734 goals for Yugoslavia | 五輪金メダルと世界選手権優勝、ユーゴスラビア代表で734得点 |
| Olympic bronze for Yugoslavia, Olympic champion for Croatia | ユーゴスラビア代表で五輪銅メダル、クロアチア代表で五輪金メダル |
| Olympic champion 1972 as a player and 1984 as a coach | 1972年に選手として、1984年に監督として五輪金メダル |
| Olympic champion 1972, carried Yugoslavia's flag in 1976 | 1972年五輪金メダル、1976年はユーゴスラビア選手団の旗手 |
| Olympic champion 1972, voted the tournament's best player | 1972年五輪金メダル、大会MVP |
| Olympic champion 1976 as a player and 2000 as a coach | 1976年に選手として、2000年に監督として五輪金メダル |
| Olympic champion 1980, saved the last shot of the final | 1980年五輪金メダル、決勝の最後のシュートをセーブ |
| Olympic champion 1988 and 1992, best goalkeeper both times | 1988年・1992年五輪金メダル、両大会で最優秀GK |
| Olympic champion 1988 and 2000, the second time aged 36 | 1988年・2000年五輪金メダル、2度目は36歳 |
| Olympic champion 1988, 1992 and 2000 for three teams | 1988年・1992年・2000年、3つの異なる代表で五輪金メダル |
| Olympic champion 1988, 1992 and 2000, at Ivry in between | 1988年・1992年・2000年五輪金メダル、その間にイヴリー在籍 |
| Olympic champion 1992 and the tournament's top scorer | 1992年五輪金メダル、大会得点王 |
| Olympic champion 1992, five European Cups with three clubs | 1992年五輪金メダル、3つのクラブで欧州制覇5回 |
| Olympic champion 1996 and 2004, eight years apart | 1996年と、8年後の2004年に五輪金メダル |
| Olympic champion 1996 and the tournament's best right wing | 1996年五輪金メダル、大会最優秀右サイド |
| Olympic champion 1996 and the tournament's top scorer | 1996年五輪金メダル、大会得点王 |
| Olympic champion 1996, an Olympian for three countries | 1996年五輪金メダル、3つの国の代表で五輪出場 |
| One of the first players in the Spanish league Hall of Fame | スペインリーグで最初に殿堂入りした選手の1人 |
| Played at eight major tournaments | 主要大会に8回出場 |
| Played for Schaffhausen before joining Kiel | キール加入前はシャフハウゼンでプレー |
| Played for Zürich before his Olympic golds with France | フランス代表で五輪金メダルを獲得する前にチューリッヒでプレー |
| Played his first Euro in 2006 | 2006年に欧州選手権初出場 |
| Porto retired his number 1 | 背番号1はポルトの永久欠番 |
| Reached the 2012 Champions League Final Four | 2012年チャンピオンズリーグ・ファイナル4進出 |
| Record 102 goals at Champions League Final Fours | チャンピオンズリーグ・ファイナル4で通算最多の102得点 |
| Record 19 goals in one French league match | フランスリーグ1試合最多の19得点 |
| Record 338 games and 1,503 goals for Denmark | デンマーク代表で歴代最多の338試合出場と1,503得点 |
| Returned in 2021/22, helped Redbergslid avoid relegation | 2021-22シーズンに復帰、レドベルグスリッドの残留に貢献 |
| Right back, 2.03 m tall | 右バック、身長2.03m |
| Saved 17 of 41 shots in the 2024 win over New Zealand | 2024年、ニュージーランドに勝った試合でシュート41本中17本をセーブ |
| Saved 60 shots at the 2022 Asian Championship | 2022年アジア選手権で60セーブ |
| Scored against Qatar and Japan at the 2026 Asian Games | 2026年アジア大会のカタール戦と日本戦で得点 |
| Scored four in the 30-30 draw with Oman in January 2026 | 2026年1月、オマーンと30-30で引き分けた試合で4得点 |
| Scored seven against Iran at the 2018 Asian Games | 2018年アジア大会のイラン戦で7得点 |
| Scored six against Bahrain at the 2018 Asian Games | 2018年アジア大会のバーレーン戦で6得点 |
| Scored the goal that sealed the 2025 win over Guangdong | 2025年の広東戦で勝利を決定づけるゴール |
| Scored the winner against Shanghai in 2025, 21-20 | 2025年、上海に21-20で勝った試合の決勝点 |
| Scored the winning goal of the 2013 Swedish final | 2013年スウェーデンリーグ決勝で優勝を決めるゴール |
| Scored twice against Bahrain at the 2026 Asian Games | 2026年アジア大会のバーレーン戦で2得点 |
| Second in the vote for World Player of the Century | 20世紀の世界最優秀選手の投票で2位 |
| Second in the vote for World Player of the Year 1999 | 1999年世界最優秀選手の投票で2位 |
| Seen as the world's best player until an accident in 1979 | 1979年の事故まで世界最高の選手と評された |
| Seven East German titles, his son later coached Magdeburg | 東ドイツリーグ優勝7回、息子は後にマクデブルクの監督 |
| Seven German titles with Kiel, which retired his number 2 | キールでドイツリーグ優勝7回、背番号2は永久欠番 |
| Seven German titles, Bundesliga top scorer 1967 to 1971 | ドイツリーグ優勝7回、1967年から1971年までブンデスリーガ得点王 |
| Seven Yugoslav titles in a row and two European Cups | ユーゴスラビアリーグ7連覇、欧州チャンピオンズカップ優勝2回 |
| Six goals against China at the 2026 Asian Games | 2026年アジア大会の中国戦で6得点 |
| Son of Talant, brother of Alex Dujshebaev | Talant Dujshebaevの息子、Alexの弟 |
| South and Central American Championship top scorer 2026 | 2026年南・中央アメリカ選手権得点王 |
| Spanish Cup winner 1991 with Bidasoa, later Poland's coach | 1991年ビダソアでスペインカップ優勝、後にポーランド代表監督 |
| Started handball at 17, won three European Cups with Minsk | 17歳でハンドボールを始め、ミンスクで欧州チャンピオンズカップ優勝3回 |
| The Sorcerer, German Player of the Year seven times | 異名は「魔術師」、ドイツ年間最優秀選手に7回選出 |
| The Sorcerer, five German titles in Gummersbach's goal | 異名は「魔術師」、グンマースバッハのGKとしてドイツリーグ優勝5回 |
| Three European Cups and six Soviet titles with Minsk | ミンスクで欧州チャンピオンズカップ優勝3回、ソ連リーグ優勝6回 |
| Three German titles with Kiel, four world titles as coach | キールでドイツリーグ優勝3回、監督として世界選手権優勝4回 |
| Three seasons at Ivry, later Olympic champion 1996 | イヴリーで3シーズン、後に1996年五輪金メダル |
| Three-time European champion | 欧州選手権優勝3回 |
| Top scorer at the 1999 World Championship while at Ivry | 1999年世界選手権得点王（当時イヴリー） |
| Top-two scorer at the 1993 and 1997 World Championships | 1993年・1997年世界選手権で得点ランキング2位以内 |
| Twin brother Michael played right back | 双子の兄弟Michaelは右バック |
| Twin brother Philipp played left back | 双子の兄弟Philippは左バック |
| Twin brother of left back Alexander | 左バックAlexanderの双子の兄弟 |
| Two German titles with Essen, six more as Kiel's coach | エッセンでドイツリーグ優勝2回、キールの監督としてさらに6回 |
| Two shots, two goals against Iran at the 2014 Asian Games | 2014年アジア大会のイラン戦でシュート2本、2得点 |
| Voted France's best left back of all time in 2002 | 2002年にフランス歴代最高の左バックに選出 |
| Voted France's best pivot of all time in 2002 | 2002年にフランス歴代最高のポストに選出 |
| Won five European Cups, three of them with Minsk | クラブで欧州制覇5回、うち3回はミンスク |
| Won seven Champions Leagues, six of them with Barcelona | チャンピオンズリーグ優勝7回、うち6回はバルセロナ |
| Won six European Cups, Barcelona retired his number 5 | クラブで欧州制覇6回、背番号5はバルセロナの永久欠番 |
| World Championship bronze with Yugoslavia | ユーゴスラビア代表で世界選手権3位 |
| World Championship silver with Norway | ノルウェー代表で世界選手権準優勝 |
| World Player of the Year 1988, the first ever to win it | 1988年世界最優秀選手、史上初の受賞者 |
| World Player of the Year 1995, French Player of the Century | 1995年世界最優秀選手、20世紀のフランス最優秀選手 |
| World Player of the Year 1998, the first German to win it | 1998年世界最優秀選手、ドイツ人初の受賞 |
| World and Olympic champion, three European Cups with Minsk | 世界選手権と五輪で優勝、ミンスクで欧州チャンピオンズカップ優勝3回 |
| World champion 1970 and 1974, voted most skilful in 1974 | 1970年・1974年世界選手権優勝、1974年は最も技術の高い選手に選出 |
| World champion 1974 and the tournament's top scorer | 1974年世界選手権優勝、大会得点王 |
| World champion 1978, seen as the best player of his time | 1978年世界選手権優勝、当時最高の選手と評された |
| World champion 1982 and Olympic champion 1988 as a left wing | 左サイドとして1982年世界選手権優勝、1988年五輪金メダル |
| World champion 1982 and the tournament's best player | 1982年世界選手権優勝、大会MVP |
| World champion 1986, saved five penalties in the 1982 final | 1986年世界選手権優勝、1982年の決勝で7mスローを5本セーブ |
| World champion 1993 and 1997, best left wing both times | 1993年・1997年世界選手権優勝、両大会で最優秀左サイド |
| World champion 1995 and 2001 as France's goalkeeper | フランス代表のGKとして1995年・2001年世界選手権優勝 |
| World champion 1997, best left back that year and in 1999 | 1997年世界選手権優勝、同年と1999年の最優秀左バック |
| World champion 1999 and the tournament's best player | 1999年世界選手権優勝、大会MVP |
| World champion 2007, then joined the Löwen | 2007年世界選手権優勝、その後レーヴェン加入 |
| World champion for Yugoslavia, Olympic champion for Croatia | ユーゴスラビア代表で世界選手権優勝、クロアチア代表で五輪金メダル |
| World record scorer until 2018 with 1,797 goals for Hungary | ハンガリー代表で1,797得点、2018年まで世界最多 |
| World record scorer until 2018, German champion 1990 | 2018年まで世界最多得点記録を保持、1990年ドイツリーグ優勝 |

Notes on these:

- **The Sorcerer** is Andreas Thiel's nickname, in German der Hexer. 「魔術師」 is **own choice**, no Japanese page about him was found.
- **The Šabac Aliens** was the nickname of the Metaloplastika team. 「シャバツの宇宙人」 is **own choice**.
- **"Banned before the 1980 Olympic gold"** is 出場禁止, as open as the English. It doesn't say why.
- **"of the Century"** is 20世紀の, because 世紀の alone means "once in a century", like 世紀の一戦.
- **"Only two Danes have more"** is 上にいるのは2人だけ. 歴代3位 is shorter, but it is only true as long as nobody passes him.

## Tone

A friend on the sofa who has watched handball all his life. Warm, dry, a bit teasing, never mean. In Japanese that means short です／ます sentences, no slang except ガチ勢, no よ and ね in every line, no advertising words.

1. 攻撃は速いです。ただ、守備はすき間だらけです。
2. GKが止めまくりました。勝負を分けたのはそこです。
3. 初めて聞く名前ですか？ 20世紀の世界最優秀選手です。取りましょう。
4. 右利きの右サイドもありですが、角度がなくなり、何点か損をします。
5. ベスト8で敗退。惜しかったです。いいチームなので、もう一度どうぞ。

## Pages used

Opened and read. Web pages were fetched as text. The magazine has no text layer, so its pages were read as pictures.

- JHA, the federation: [squad for the 2027 World Championship, 22 December 2026](https://www.handball.or.jp/system/prog/content.php?sd=g&c=1&sc=1&article_idno=1888), 26 match reports in the same system, event pages for the 2027 World Championship and the 2026 Asian Championship (country names), final ranking of the 27th World Championship
- JHA magazine: [November 1988](https://www.handball.or.jp/organpaper/doc/280-1988-11.pdf) p. 6 and 7, [May 2006](https://www.handball.or.jp/organpaper/doc/470-2006-05.pdf) p. 3, [October 2007](https://www.handball.or.jp/organpaper/doc/484-2007-10.pdf) p. 5, [March 2008](https://www.handball.or.jp/organpaper/doc/488-2008-03.pdf) p. 4, [December 2011](https://www.handball.or.jp/organpaper/doc/524-2011-12.pdf) p. 11
- [Rulebook 2021](https://kanagawa-handball.org/contents/referee/pdf_doc/kisoku/2021competition_rule.pdf), on the site of the Kanagawa association
- [Referee handbook 2021](https://kanagawa-handball.org/contents/referee/pdf_doc/kisoku/referee_handbook2021.pdf), same site: 左バック, 右バック, ノーマーク, パスカット (second reader)
- [League H](https://leagueh.jp): position codes, awards, table heads
- Press: [SPAIA on the positions](https://spaia.jp/column/handball/1174), [Daily Sports 2023](https://www.daily.co.jp/general/2023/10/30/0016972691.shtml), [Yahoo Sports 2024](https://sports.yahoo.co.jp/column/detail/2024070100005-spnavi), [RealSports 2024](https://www.excite.co.jp/news/article/RealSports_202405311/), [Number 2008](https://number.bunshun.jp/articles/-/12062), [SPREAD, first report](https://spread-sports.jp/archives/61094), [second report](https://spread-sports.jp/archives/62312), Sportiva 2017 on Ikehara in Denmark
- Japanese Wikipedia, 35 pages, among them ハンドボール, ハンドボール・ブンデスリーガ, EHFチャンピオンズリーグ, EHFカップ, 欧州男子ハンドボール選手権, アフリカ男子ハンドボール選手権, 中華人民共和国全国運動会, 尹京信, 白元喆, 李才佑, 朴重奎, ニコラ・カラバティッチ, イヴァノ・バリッチ, 大同特殊鋼 Phenix TOKAI, ハンドボール ジャパンカップ, 第37回日本ハンドボールリーグ, 2018年アジア競技大会のメダリスト一覧, and the pages of the clubs that have one. For towns only the page title was checked
- Olympedia, for the birth dates and clubs of the Korean players

Seen only as text in search results, not opened: ガチ勢 (dic.nicovideo.jp, 電ファミニコゲーマー).

Could not be opened: two theses at Waseda (403), a paper at Tsukuba, one at twcpe.repo.nii.ac.jp, one at Nanzan (404), the club site www.daido-phenix.com (no answer).

No page was found for: シティカップ, チャレンジカップ, 欧州チャンピオンズカップ in handball, 南・中央アメリカ選手権, a Japanese draft game like this one, Japanese names for Ademar León, OM Vitrolles and Kolstad. GOG was seen once with letters, as GOGグドメ, the old name with its town.

## Added with the twelve new countries

- Noun phrases, no full stop. "By January 2019" is（2019年1月時点）.
- "2026 continental championship" (Chile, Uruguay) is 南・中央アメリカ選手権. "The 2026 qualifier" of Uruguay is the same tournament in Asunción and has the same name: 2026年南・中央アメリカ選手権のパラグアイ戦で18セーブ.
- All-star team is ベストセブン with the position in brackets, "playmaker" there is センター. Best player of a tournament or of a match is MVP, as in the 911: 日本に27-25で勝った試合のMVP. The club at the time stands in brackets: （当時ネクセ）.
- Own choices: 北米・カリブ海選手権 (Nor.Ca.), EHFヨーロピアンカップ, バイエルン州リーグ, ウルグアイ育ち for "home-trained", 金メダル for the Asian Games but 優勝 for championships.
- Clubs that aren't in `teams.json`: ミンデン, デュッセルドルフ, シュトゥットガルト, ナバ, ネクセ, ベシクタシュ, ニーム, ベルギッシャーHC, AEK.

**Names.** All 44 are spelled as in the lists of the Japan Handball Association. One choice: 宮﨑大輔 with 﨑 (U+FA11), as in its lists of 2004 to 2007 and on Wikipedia. Its lists of 2001, 2002 and the World Championship 2005 have 崎.

## For a native speaker to read first

1. `9-0 全勝できますか？` and the small 勝敗 behind the record. Would 9勝0敗 in large type be better?
2. ガチ勢 as the name of a mode in a game that is also for handball people over 50.
3. レジェンド登場。 for a legend spin, シュートが枠を外れました on the error screen, 大黒柱は … for "led by" on the shared text.
4. 残り枠に12コイン under the coins, コイン不足, 空きなし.
5. ポスト for the pivot (the rules say once that it is the ピヴォット, PV. The press about today's national team often writes ピボット), 左バック／右バック for the backs, 司令塔 for playmaker.
6. The notes about a match: 中央を封じます, 壁は誰も破れません, 攻めあぐねたら, 光るのは.
7. 北米・カリブ海選手権, EHFヨーロピアンカップ and the clubs named above.
8. Whether a name in kanji should be only the family name in the notes: 安平 instead of 安平光佑. Today it is the whole name.
