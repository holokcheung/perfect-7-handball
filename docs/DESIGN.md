# Handball Perfect 7: design

The owner chose the name on 26 December 2026. On the home screen the app is called "Perfect 7". A handball draft game for the web and iPhone. Written 25 December 2026.

## What it is

You spin a team, pick one of its players, and place him on the court. Seven rounds, seven positions. Then your seven plays, and you find out how good it really is.

It takes the loop of the viral basketball game 82-0 and rebuilds it for handball. It does not copy that game's name, look, text or code.

**Why now:** the men's World Championship runs 13 to 31 January 2027 in Germany.

**Who it's for:** handball fans who get a link from a friend, on a phone. Second: anyone who likes the 82-0 type of game and knows a little handball.

**Success:** a new player finishes a first game in under three minutes, wants a second go, and shares the result.

**Failure, even if it works:** facts that make a handball fan laugh at us, results that feel random, or a site that feels like an advert.

## What the user asked for

- A handball version of better-82-0.com.
- National teams and clubs (PSG was the example).
- All-time players, and current squads too.
- Line up your best seven, then get the players and the team rated.
- A website and an iPhone app on the App Store.

**The owner's decisions, 25 December 2026.** These are settled.

1. All-time covers 2000 to today, because few people know older players. The great names from before 2000 stay in as rare legends.
2. Free, with no ads and nothing to buy.
3. Four languages in the first version: English, German, French and Danish. Chinese for Hong Kong came later, then Japanese, Korean and Simplified Chinese (26 December 2026), so there are eight.
4. The name is Handball Perfect 7.

**The owner's wishes, 26 December 2026,** for the World Championship: show the flags, let the results come in slower, and give it sound.

## Choices the player makes

| Choice | Options |
|---|---|
| Competition | **National teams** play the World Championship. **Clubs** play a league season. There are 44 nations, among them all 32 of the 2027 World Championship, and 50 clubs. |
| Players | **All time** (spin a team and a decade since 2000, with rare legends) or **Today's squads** (spin a team). 2,053 players on 4,170 cards, one card for each squad or decade. |
| Style | **Easy**: ratings shown. **Real Baller**: only names and positions, in random order, and the score comes at the end. **Budget**: every player has a price. |

In the code and in saves these three are still called `open`, `memory` and `budget`, so nobody loses a draft or a best result over a name.

**Daily draw:** one draft a day, the same spins for everyone, except that the wheel skips a team with nobody for the open positions, so the last spins can differ. National teams, all time, Easy. One result per day is kept as the daily result.

## The perfect record

- **National teams: 9-0.** The 2027 champion plays nine matches: three in the preliminary round, three in the main round, then quarter-final, semi-final and final.
- **Clubs: 34-0.** An 18-team league, home and away. It has been done once in the Bundesliga: THW Kiel, 2011/12, 34 wins from 34.

## Draft rules

1. Seven positions: goalkeeper (GK), left wing (LW), left back (LB), centre back (CB), right back (RB), right wing (RW), pivot (PV).
2. Each round spins a team, plus a decade in all-time mode. The pool is every player on that card. A country with a star, somebody rated 86 or better in the squads of the mode, has four tickets in the draw and every other country one. So all of them come up, the small ones less often. Hong Kong has four as well, without a star: the makers' home team comes up as often as the strong ones. It is the first spin in 3 of 100 all-time drafts and in 5 of 100 with today's squads. Clubs and legends are drawn evenly.
3. Pick one player and put him in an open position he can play. Players list one to three positions, main position first.
4. The same person can only be drafted once, whichever team or decade he comes from.
5. A spin is only allowed if at least one undrafted player fits an open position (and, in Budget, can be afforded).
6. **Rerolls per game.** All time: one for the team, one for the decade. Today's squads: two for the team. A reroll keeps the other wheel where it is, and must change the wheel it rerolls. If a wheel has nowhere else to go, its reroll is disabled.
7. **Budget:** 70 coins for seven players. Prices rise steeply with rating. At every pick the player must keep enough to fill the remaining positions at the lowest price in the game. Unaffordable players are shown but disabled.
8. A placed player can be moved to another open position he can play until the seventh pick. Placing the seventh player ends the draft.
9. The draft survives a reload.

## Legends

Players from before 2000 who changed the sport. Most people who play won't know them, so the game has to introduce them.

- In all-time drafts every spin has a seeded one in eight chance of being a **legend spin**. The wheel lands on "Legends" and a team, and offers three to eight of its greats. About six drafts in ten see at least one.
- **Every legend has a line that says why he was great**, such as "World Player of the Century". It stands under his name in the list in Easy and Budget, so nobody has to know the name already. Real Baller has no such line, because it would give the player away. There it comes with the ratings, on the result.
- This is the only place where the Soviet Union, Yugoslavia, East Germany and clubs whose great days were before 2000 appear.
- Rerolling the team on a legend spin gives another team's legends. Rerolling the decade leaves the legends for one of that team's decades since 2000, and has no button if the team has none. Rerolling the decade on a normal spin never gives legends.
- A player with a legend card and a card from the 2000s is one person and can only be drafted once.
- Legends look special, in the colours of their team: the strip and the tape lie between two goal posts in two-coloured blocks, and a piece of a post starts the line under each name. Nothing else in the list has it.
- Never in Today's squads.

## Languages

English, German, French, Danish, Japanese, Korean, Traditional Chinese for Hong Kong (`zh`) and Simplified Chinese (`cn`). They are listed once, in `src/i18n/app.ts`, in the order of the menu. The app starts in the device's language if it is one of the eight, otherwise in English. A choice on the home screen overrides that and is remembered.

- **Which Chinese:** the script decides before the region. Hant, zh-HK, zh-TW, zh-MO and yue get the Traditional one, Hans, zh-CN, zh-SG, zh-MY and a bare zh the Simplified one.
- **An update never changes a language somebody chose.** Without a choice the game follows the device, so a Japanese or Korean device now gets its own language. The one exception is Chinese: a player with a save and no chosen language whose device asks for Simplified Chinese keeps the Traditional he has had so far. Somebody new gets the Simplified, and it is written down at once.
- Each language is a file of texts, a file of names and facts, and for the last four a font. English is always there; of the others only the chosen one is downloaded, after the start-up script. The iPhone app has all of them inside.
- **When a file doesn't load:** a page that was open during an update asks for files that are gone. It then loads itself again once, and the language just chosen is kept (`src/ui/renew.ts`). Without a connection, or the second time within ten minutes, one sentence says what to do.
- The folder of a language on the website, like `/de/`, leads to the game in that language.

- Everything the player reads is translated: screens, notes on the result, player facts, country names, dates, shared text, privacy and support pages. The App Store listing exists in all eight, too: `docs/store`, and English in `docs/APP-STORE.md`.
- Written the way handball fans speak in that language, not word for word. German says Kreisläufer, Rückraum Mitte and Siebenmeter. Danish says streg, playmaker and straffekast. French says pivot, demi-centre and jet de sept mètres.
- German and French address the player informally (du, tu). Japanese is short です／ます, Korean 해요, Chinese 你.
- Japanese, Korean and both Chinese were written and read by AI, checked against pages in that language (`docs/i18n`). No native speaker has confirmed them yet.
- The engine returns ids and numbers, never sentences. All words live in `src/i18n`.
- Each language writes the record its own way: 9-0 in English, 9:0 Siege in German, 9-0 i sejre in Danish. French says 9/9, wins out of matches, because a French fan reads 9-0 as a score. Japanese and Korean say 9-0 with a small 勝敗 and 승-패 behind it.

## Ratings

Every player has 0 to 99 ratings.

- Outfield: **attack**, **playmaking**, **defence**, **pace**, and an overall.
- Goalkeeper: **saves**, **outlet** (long passes that start fast breaks), and an overall.

Ratings are our opinion. The app says so.

### Team rating

- The overall is a weighted average by position. Goalkeeper 20%, centre back 17%, left back 15%, right back 15%, pivot 13%, wings 10% each.
- Playing outside your main position costs 2 points on that player's overall.
- Five team lines are shown: goalkeeping, defence, attack, playmaking, pace.
- **Defence** is built from the best defenders in the middle (backs and pivot), because that is where matches are won.
- **Weak spots cost you.** Any team line under its threshold pulls the overall down, and it hurts more the further under it is. Seven scorers who can't defend lose to a balanced side.
- **Played together:** two players from the same team and decade add a small bonus, capped.
- **Left hand on the right side:** a left-handed right back or right wing is normal and adds nothing. A right-hander there costs a little. Unknown hand costs nothing.

### Grade

S, A+, A, B+, B, C+, C, D from the overall.

### Notes on the result

- Up to three on what was good and three on what wasn't, the most telling first.
- A player out of position is only named when he is weak there, under 84. A 94 who loses two points is no reason for a defeat.
- Many players of small teams are amateurs. When the result finds fault with somebody rated 72 or less, it names his position and not him: "This seven is thinnest on the right wing."
- When all that can be said against the seven is general (the weakest man, someone out of position), a note on the match itself comes first, if there was a close one: lost by one or two goals, in extra time or in the shoot-out, or only drawn. Out in a group, it only names a match in which a win would have been enough for the next round. After a club season it is there when one match was the only one not won, or when a win in it would have made you champion. It is always true for that run (`matchNote.ts`).

### Match simulation

- Each match compares your overall with the opponent's. The expected goal difference grows with the rating gap, and there is a random part, so the better team usually wins but not always.
- Scores look like handball: about 25 to 38 goals a side. Group and league matches can be drawn. Knockout matches go to extra time and then a seven-metre shoot-out.
- Everything is seeded. The same seed and the same seven always give the same result, on every device.

### World Championship run

- Uses the real 2027 draw. You take the place of the weakest team in a random group.
- Top three of each group go through to the main round, with points against the other two qualifiers carried over, then three matches against the qualifiers from the paired group (A with B, C with D, E with F, G with H).
- Top two of each main-round group reach the quarter-finals: I1 v III2, III1 v I2, II1 v IV2, IV1 v II2. Then semi-finals and final.
- All other matches are simulated too, so tables are complete.
- If you go out, the run ends there. "6-2, out in the quarter-final" is a real result.
- The two semi-final losers play for bronze.

### Club season

- 34 matches, home and away, against 17 clubs from the current-squad club list, using their current strength. Small home advantage.
- Final table with your team in it.

### Balance targets

Measured over at least 5,000 games with `npm run balance`, last on 26 December 2026 with all 32 countries of the World Championship. All time, Easy:

| Drafter | 9-0, target | 9-0, measured | Typical result | 34-0, target | 34-0, measured | Typical result |
|---|---|---|---|---|---|---|
| Random legal picks | under 1% | 0.5% | out in the main round | 0% | 0% | mid-table, 20 wins |
| Highest overall that fits | 8 to 15% | 11% | quarter-final or fourth | 1 to 3% | 2% | 29 wins |
| Smart (balance, saves spots) | 18 to 30% | 19% | third or fourth, the title in 34% | 3 to 8% | 4% | 31 wins |

The last twelve countries and Hong Kong's four tickets bring fewer great players into a draft. With them a smart drafter went 9-0 in only 15% of games, so on 26 December the nations' hidden points (`EDGE` in `src/engine/tuning.ts`) went from 1.9 to 2.5. They count in matches only: no spin and no daily draw changed.

Budget and today's squads can be harder than this, never easier by more than a few points. With today's squads a smart drafter goes 9-0 in about 12% of games and 34-0 in 2%.

In Budget a smart drafter goes 9-0 in about 1% of games, and 34-0 is next to impossible. The coins have to hurt: someone who always buys the best player finds him too expensive in about four of ten spins in all-time drafts. With today's squads it is two of ten with countries and almost four of ten with clubs. A 98 costs 36 of the 70 coins, a 90 costs 16, an 85 costs 9 and an 80 costs 5, so one star costs as much as four good starters.

## Screens

1. **Home.** The court, the question "Can you go 9-0?" (it changes to 34-0 with clubs), the choices, one big start button, the daily draw, best results. An example spin runs once along the 9-metre line, and again when the competition or the players change. It never loops: motion that doesn't stop pulls the eye off the choices. The big button always plays what the choices say. Seven whose matches haven't been watched to the end stay a secret here: no record and no best, only the way to their matches, after the daily draw too. A half-done draft is offered next to it and only thrown away after a question.
2. **Draft.** Court with seven positions, the spin, the player list. On a phone the court is on top and the list is below, both visible without scrolling the page. On a wide screen they sit side by side.
   - **Real Baller gives no hint of who is good.** No ratings, no throwing hand, no facts, no word about a legend or his decade, no points lost out of position, and none of it for a screen reader either. The order says nothing: it is drawn from the seed for every spin, rerolls included, so it is the same after a reload, in every language and with every filter, and no spin or match depends on it. There is a filter by position, but nothing to sort by.
3. **The run.** First the line-up: your seven walk out one by one (2.6 seconds), and you start the tournament or the season yourself. Then the matches come in one by one with scores. In the World Championship the whole way to the final is there from the start, and what isn't played is only outlined. The later the round, the higher the row, and a row keeps its height when its match begins, unless a long name needs a second line. After a lost semi-final the last one is the bronze match, from the moment the defeat is there. Each match is a small moment: opponent and flag, the score goes up, a close one hangs with its last goal missing, the result lands, a breath. A knockout match that is level after 60 minutes stops there, with 60:00 on the clock, and goes on through extra time and, if need be, 70:00 and the shoot-out goal by goal. It gets slower towards the final: between 5 and 6 seconds for a team that goes out in its group, about 20 to the end of the final, 28 at most. Only the very first match takes half a second longer than the others in its group, because there you learn how it goes. The time a match takes depends on the round, the margin and extra time, never on who wins or on whether it is the last one, so the wait gives nothing away. A season has no climbing scores and takes 10 to 12 seconds, slower at the end. A tap on the matches, Enter or Space hurries on, and Skip is always there. On a small screen the list follows the newest match. When it is over the page goes back up to the record, in the World Championship only as far as the last score stays above the button. The times of the matches are in `src/ui/matchTempo.ts`. The result is saved before the first match and counts as a secret until the result page has opened: whoever closes the game in the middle finds it again, untold, and watches the matches from the start. The back button and an address lead to the line-up until then, never to the result.
4. **Result.** Record, how far you got, grade, your seven with every player's ratings, team lines, what won it and what cost you, and share. Then play again. After a Real Baller draft this is the reward: the ratings turn over here one by one in just under five seconds, the worst first, a pause before the best one, and the grade last. Until then nothing on the page gives them away, not even to a screen reader. A tap, Enter, Space or Escape shows them all and does nothing else, but not the second tap of a double tap, not a finger that scrolls, and not Tab, which leads to the buttons. Who won the title didn't pay for his weak spot, so a champion never reads "What cost you": it says where it was close, or, after a perfect run, what a very picky fan would say.
5. **How to play** and **About** (ratings are our opinion, unofficial, data sources, privacy).

Sharing gives an image of the court with the seven names and record, and a dare for whoever gets it, plus text. On iPhone it uses the system share sheet.

## Look

The idea: **the screen is a sports hall floor seen from above.** Indoor handball is played on coloured vinyl floors where the goal area is a different colour from the court. That is our whole visual world. The court is not an illustration inside a card. It is the page.

| Name | Hex | Use |
|---|---|---|
| Floor | `#8FD3C1` | mint court floor, the page background |
| Goal area | `#F2643D` | the 6-metre zone, primary buttons |
| Ink | `#2A1036` | deep aubergine, all text and court numbers |
| Line | `#FFFFFF` | court lines, sheets |
| Tape | `#FFD447` | selection, highlights, the tape while names run past. Never a team |
| Bench | `#E9F6F1` | quiet surface behind lists |

- **Type:** *Anybody* (variable width) for display. Its width axis is the signature: the record is set ultra wide, player names go narrower as they get longer. **80% is the narrowest cut.** Below that the letters clot, so a longer name takes a second line or gets smaller. A single long surname gets a hyphen and a second line before its letters are too small to read. The name of a team and its decade stand below each other, so neither takes room from the other. *Familjen Grotesk* for everything else. Both are bundled, both cover Nordic and Balkan letters. The licence of every font goes out with the game (`public/licences.txt`).
- **Chinese, Japanese and Korean type:** neither font has these letters, so a *Noto Sans* stands behind them, from Medium to Black in one file: JP, KR, HK or SC. The same code can have another shape in each, so each is a family of its own ('Seven JP' and so on) and only the one of the language on the page is named and loaded. `scripts/make-font.py` cuts them down to the letters the game uses. Run it again after a change to one of these texts; a test fails when a letter is missing. The menu shows the names of the languages in the device's own fonts and loads none for that. Figures and Latin names stay in our own fonts. In Simplified Chinese a curly quote is as wide as a letter, so there it comes from the Noto Sans, too. These fonts have no width axis: a word opens up with space between its letters, then gets smaller, and is never stretched or squeezed. Nothing is smaller than 12 px, and there is no gap between these letters and figures.
- **Where a line may break:** Korean between words only. Chinese and Japanese at marks where they can, never in front of a mark or a small kana, inside a player's name, a team's name or a short katakana word, or between a figure and what it counts. A long katakana name that is made of two words may break between them. Short Japanese lines break between phrases where the browser knows them (`word-break: auto-phrase`). `src/ui/whole.ts` and the last block of `styles.css` do it.
- **Court lines are the structure.** The solid 6-metre arc and the dashed 9-metre arc are drawn to real proportions (court 20 m wide, goal 3 m, arcs 6 m and 9 m from the posts). Sheets and dividers borrow the same line weight. Nothing else is decorated.
- **One memorable moment:** the spin. Tape lies on the 9-metre line, team names run along it, slow down, and the last one lands in the middle. It is yellow until then, and turns into the colours of the team that lands. On a legend spin its edges turn into goal posts.
  - **It takes its time, so there is something to hope for.** It starts with the team you just had. The new one lands with nothing but its name, then one wrong decade clicks in, then the right one, and after a short look at it comes the list. Only decades the team really has are shown. For legends the wheel stays on the wrong decade a little longer, and then the goal posts come up.
  - The first spin of a draft takes 3.4 seconds, one after a pick 2.6, a new team 2.0, a new decade 1.1, legends up to 4.3. All of it is in `src/ui/tempo.ts`, with the ratings that turn over.
  - Who runs past is drawn from the draft and the round, never from the team it stops at, and nobody comes twice in two spins in a row.
  - A tap or a key ends it and does nothing else. Only the second tap of a double tap doesn't count, otherwise a nervous thumb on "Place" would lose the spin. Whoever taps on and on may end up with a player selected, but never with one placed.
  - While it runs the old list is only a shadow, and nothing on the page says what is coming. A screen reader hears at once that the player is placed, and the new team when the wheel stops.
  - On the iPhone every click of the wheel can be felt: light for the team and its decades, stronger when the goal posts come up.
  - It can be heard, too: a soft tick for every name that runs past, a click when the team stands and for the wrong decade, and one sound when it lands, another one for legends. Cut short, only the landing is left. The name that never arrives has no tick. The example on Home is silent.
- **The lines tell how it went.** They are white while you play. A title turns them yellow. A perfect run turns the whole floor yellow and the lines ink. Going out before the medals switches the hall lights off: ink floor, dark goal area. The shared picture keeps the light on after a defeat.
- Corners are square or fully round like court markings, never an in-between card radius. No drop shadows, no gradients, no glass.
- Sentence case everywhere. No small all-caps labels, no dots between metadata, no arrows in button text.
- Position markers are discs in the team's two colours with the player's name under them. The disc shows his rating, or his position while ratings are hidden. On the court and in the notes he goes by his surname, or by his whole name if two of the seven share one. What counts as a surname is settled in `src/engine/names.ts`: Toft Hansen, Pérez de Vargas and Ben Salah stay together, Yoon Kyung-shin stays whole because the family name comes first, and so does any name that can't be shortened safely. The shared picture and the lists have the full name. A name never runs across the goal-area line. The wings stand 3.4 m from the goal line, where the floor beside the goal area is wide enough for their names. No crests, no photos, no kit designs.
- **Team colours** come from one place, `src/ui/kit.ts`: the shirt is the ground, the second colour is the edge. Letters take the second colour if it reads at 4.5:1, otherwise white or ink, whichever reads better. Only if neither does, the shirt gets darker, just as far as needed. Where the two colours are close (red on blue), a white line runs between them. The strip, the tape, the discs, the badges, the legends' lines and the shared picture all use it. Yellow stays for what you select.
- **The strip above the list** is a small hall floor: the badge stands in the goal area, in the second colour, behind a white line. It runs from edge to edge, so nobody takes it for a button.
- **Badges** are our own, in `src/ui/badges.ts`: one shape for every club (the goal area), its two colours, its letters and one of a few plain patterns, so that no two clubs look the same. They are never traced from a crest: no half circles, which look like a mouth, no animals, stars, crowns, city arms, years, mottos or interlaced letters. A club never gets the pattern of its real shirt, such as stripes for Barcelona or hoops for Sporting. They stay inside the game, not in the app icon, the store pictures or anything for sale, and are never called official. In lines of text and in tables the badge is small and has no letters. Screen readers skip it, because the name stands next to it.
- **The icon** is the owner's own picture since 27 December 2026: a player with a yellow ball above the goal area, in the game's colours. The original is `scripts/icon.png`, and `scripts/make-icons.py` makes every size from it. Android cuts icons into circles, so it gets a smaller picture (`icon-maskable-512.png`). The launch screen of the iPhone app shows the same player on the plain floor, without the goal area.
- **Flags** stand where a club has its badge: on the strip above the list, small next to each of your seven and in the tables of the World Championship, and in front of every opponent there, larger next to the final. All 3:2, flat, and always next to the name, which says the same. The line around them lies outside, in the colour of the text, or on the strip in white or ink, whichever is seen better. Today's flag for every decade. The Soviet Union, Yugoslavia and East Germany have none, but their letters, the ones of the name next to them where that is only letters itself (DDR, URSS), and in small a disc like those on the court, never two stripes: red over white is somebody else's flag. There are no flags on the tape, on the court, on Home and in the shared picture. They are drawn in the page (`src/ui/flags`), because its policy allows no pictures from anywhere else.
  - **The flag of Hong Kong is protected by law,** so the rule goes for all of them: nothing on a flag, no fading, no darkening, no other shape, never cut off, not even for a moment while something opens up or after a defeat. A test watches the styles of the flags and of everything they stand in.
- A match won is white, a draw a light floor green (`#C9E8DF`), a defeat ink.
- Reduced motion: no spin, no counting, results appear at once. Only what lands can be heard then: the spin, a player, the outcome, the grade.
- On the iPhone, whatever is written to be read follows the text size set there. The court, the player list, the matches and the buttons don't, because the game has to fit on the screen.

## Sound

What a handball hall sounds like from the stands: a ball on the floor, a whistle, the net, a crowd, the horn at the end. All of it is made by the page itself (`src/ui/sound.ts`), so there are no files and no requests.

- On from the start, with a button in the top right corner of the draft, the line-up, the matches and the result. It is remembered. On Home and in the texts nothing sounds.
- Nothing before the first tap, nothing in a tab nobody looks at, never loud and never shrill. If sound can't play, the game goes on without a word.
- Until a score lands both sides sound the same. Only a goal that decides can be heard, and nobody cheers a draw.
- In Real Baller no sound depends on a rating until the grade is there. The notes of the reveal go up with the order, not with the points.
- Skip plays the sound of the outcome once. A result that is opened again is silent.
- Nothing is ever louder than 9 dB under full scale, whatever plays at once. Peaks against that, in dB: `cup` and `perfect` 0, `legend` -4, `cheer` -10 to -4 and `groan` -11 to -5 by round, `horn` and `grade` -5, `goal` -6, `land` -7, `turn` -8, `place` and `bounce` -10, `click` -11, `pick` -12, `whistle` and `tick` -14.
- It follows the silent switch of the iPhone, and somebody's own music goes on.
- After ten seconds without a sound the loudspeaker is let go, so the phone doesn't work for silence. The next tap or the next sound has it back.
- Which moment has which sound: `src/ui/matchSounds.ts` for the matches, `cue(...)` in the other screens.

## Tech

- Vite, React and TypeScript. No backend, no accounts, no analytics, no ads, no network requests at runtime.
- Capacitor wraps the same build into the iPhone app, with haptics, the share sheet and safe areas.
- `src/engine`: pure TypeScript rules, no text. `src/data`: generated from `data/`. `src/i18n`: all words. `src/ui`: screens.
- Saves in local storage under one versioned key.

### Ways considered

1. **One web app wrapped with Capacitor (chosen).** One codebase, both places, updated together. The risk is Apple seeing it as a wrapped website, so the game is fully bundled, works offline and uses native features.
2. **Native SwiftUI app plus a separate website.** Best iPhone feel, but everything is built and fixed twice.
3. **React Native for both.** One codebase, but the web version is weaker, and the web link is how this game spreads.

## Not in the first version

Women's handball, live multiplayer, online leaderboards, accounts, more than eight languages, Android. The data format does not block any of them.

## Legal position

Real names are used as facts. No crests, logos, tournament emblems, photos or kits. The badges are our own drawings and follow the rules under Look. The app says it is unofficial. Using real players' names in a commercial app still carries some risk, more so if the app is paid, so the release notes say so plainly. Pictures for the App Store and for posts never show the flag of Hong Kong, because Hong Kong law bans it in advertisements. Nothing is ever called official or licensed.
