# Handball Perfect 7

A handball draft game you play in the browser. Spin a team, take one of its players, fill all seven positions, then send your seven to the 2027 World Championship or through a club season. **Can you go 9-0?**

**[▶ Play it now: handball.win](https://handball.win/)**. Free, no ads, no account, nothing to install.

![Handball Perfect 7](public/preview.png)

## How it works

1. **Spin.** The wheel stops on a country or a club, and in all-time drafts on a decade since 2000. About once in eight spins it stops on legends from before 2000.
2. **Pick.** Take one player and put him in an open position. Seven rounds, seven positions.
3. **Play.** Your seven plays nine matches at the World Championship, or 34 in a club season, one result after the other, with sound if you like. Then you see your grade, what won it and what cost you.

| Choice | Options |
| --- | --- |
| Teams | 44 countries (all 32 of the 2027 World Championship, and Hong Kong too) or 50 clubs |
| Players | All time, or today's squads |
| Style | Easy: ratings shown. Real Baller: only names and positions in random order, and your score at the end. Budget: seven players for 70 coins |

There is also one daily draw a day, with the same spins for everyone. The game speaks eight languages: English, German, French, Danish, Japanese (日本語), Korean (한국어), Traditional Chinese (繁體中文, written for Hong Kong) and Simplified Chinese (简体中文). The translations were made with the help of AI. If a sentence sounds wrong in your language, please [open an issue](https://github.com/holokcheung/perfect-7-handball/issues).

## The players and their ratings

2,053 real players on 4,170 cards. The ratings were made with the help of AI from titles, awards and goals, and they are opinions, not official numbers. Found a mistake, or miss somebody? [Open an issue](https://github.com/holokcheung/perfect-7-handball/issues) with a link to a source.

If you are a player and don't want to be in the game, write to the address on the [support page](https://handball.win/support.html).

## Your data

The game collects nothing. Drafts and results stay in your browser. See the [privacy page](https://handball.win/privacy.html).

## Run it yourself

Needs [Node.js](https://nodejs.org) 20 or newer.

```bash
npm install
```

```bash
npm run dev
```

Then open `http://127.0.0.1:5177`.

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the game with live reload |
| `npm test` | Run the tests |
| `npm run build` | Build the website into `dist/` |
| `npm run balance` | Play thousands of games by computer to see how hard each mode is |
| `npm run ios:sync` | Build the game into the iPhone app in `ios/` (needs a Mac with Xcode) |

Built with React, TypeScript, Vite and Capacitor. Fonts: Anybody, Familjen Grotesk and Noto Sans (HK, JP, KR and SC), all under the SIL Open Font License. The flags use drawings from country-flag-icons and flag-icons (MIT License). The full licence texts are in [public/licences.txt](public/licences.txt). How the game is designed is in [docs/DESIGN.md](docs/DESIGN.md), and how the player data works is in [docs/DATA.md](docs/DATA.md).

## Not official

This is a fan game. It isn't connected to any federation, league, club or player. Names are used as facts about the sport. The badges were drawn for this game and are not the clubs' real logos. The idea of drafting an all-time team comes from the 82-0 basketball games.
