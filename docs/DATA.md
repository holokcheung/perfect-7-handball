# Player data

## Where things are

| Path | What it is | Edit by hand? |
|---|---|---|
| `data/teams.json` | Teams, colours, name aliases. Written by `scripts/make-teams.mjs`. | No, edit the script |
| `data/candidates/<teamId>.json` | Everyone Wikipedia or Wikidata says played for the team, with years, positions, caps, goals and medals. Written by `scripts/wiki-candidates.py`. The public copy on GitHub doesn't have these files, so there `npm run data` can't tell whether a player without a `src` played for his team, and says so. | No |
| `data/candidates/now/<teamId>.txt` | Squad section of the team's Wikipedia page, December 2026. `_wc27`, `_euro26` and `_wc25` are tournament squad pages. | No |
| `data/rosters/<teamId>.json` | **The rosters we ship.** Written by the scouts. | Yes |
| `data/retired.json` | Players who were in a published version and have left that squad since, with `team` and `era`. Nobody draws them, but drafts and results on people's phones still have them. **Whoever takes a player out of a roster puts his line in here.** | Yes |
| `data/wc.json`, `data/league.json` | 2027 World Championship draw and the club league, with opponent strength. | Yes |
| `data/i18n/<lang>/teams.json` | Team names in German, French and Danish: `{"DEN": "Dänemark"}`. Every nation, and clubs only when the name differs. | Yes |
| `data/i18n/<lang>/facts.json` | Player facts: `{"<English fact>": "<translation>"}`, at most 75 characters. | Yes |
| `data/i18n/<lang>/names.json` | Players that language spells its own way: `{"Q123": "Andrej Lawrow"}`. | Yes |
| `data/i18n/facts.en.json` | All English facts that are shipped, for the translators. Written by `npm run data`. | No |
| `src/data/game.json`, `src/data/<lang>.json` | What the app loads. Written by `npm run data`. | No |

`npm run data` checks every rule below and fails on errors. `npm run data -- psg FRA` checks only those teams. `npm run check` also fails when a translation is missing.

## Roster format

```json
{
  "team": "psg",
  "eras": {
    "2010s": [
      { "qid": "Q313057", "name": "Example Name", "pos": ["CB", "LB"], "hand": "R",
        "ovr": 94, "att": 94, "ply": 95, "def": 92, "spd": 82, "fact": "World Player of the Year 2016" },
      { "qid": "Q000000", "name": "Example Keeper", "pos": ["GK"], "hand": null,
        "ovr": 95, "sav": 96, "out": 88 }
    ],
    "now": []
  }
}
```

- `qid`: the Wikidata id from the candidates file. If the player has none, use `"x-first-last"` and add `"src"` with a URL you opened that proves he played for the team in that era. Use the same id for him everywhere.
- `src`: also needed when the player has a qid but isn't a candidate for this team, or his candidate years don't touch the era.
- `name`: the name fans use, with correct accents (Karabatić, Stefánsson, Ólafur). No nicknames.
- `pos`: one to three of GK, LW, LB, CB, RB, RW, PV, main position first. Only list a second position he really played.
- `hand`: throwing hand, `"L"`, `"R"` or `null` if you don't know. Right backs and right wings are mostly left-handed, but not all: leave `null` rather than assume.
- `fact`: optional, at most 60 characters, checked. Things like `World Player of the Year 2007`, `Olympic champion 2008`, `Top scorer at the 2003 World Championship`. No opinions.
- Eras: `1970s` to `2020s`, plus `now` for the 2026/27 squad (nations: the squad or preliminary squad for January 2027, or the latest one played).

- `legend`: `true` on a card from before 2000 marks a legend. See below.

## Legends

The app doesn't show whole squads from before 2000. It shows only the cards marked `"legend": true` in the `1970s`, `1980s` and `1990s` lists. The rest of those lists stay in the file as research and are not shipped.

- Three to eight legends per team, or none. Overall 88 or more, and really a big name: World Player of the Year, record scorer, leader of a side that won major titles.
- One card per person per team: his best decade there.
- They cover at least three positions, so there is a real choice.
- A list from before 2000 may hold nothing but legends. Then the rules for a good roster below don't apply to it.
- `fact` is required. It has to tell someone who has never heard of him why he matters. "World Player of the Century" does. "102 caps" doesn't.

## What a good roster has

- 9 to 14 players per era. Fewer than 7 is not allowed: drop the era instead.
- At least 5 of the 7 positions, always with a goalkeeper and at least one wing. Aim for all 7.
- He must have been there for a real part of the era, not one summer. Two seasons or more, unless he was a star.
- A mix. Include the stars and the solid regulars fans remember. The draft is only interesting if some choices are hard.
- `now` squads need 11 to 16 players and must cover all 7 positions.

## Rating scale

Rate the player **in that team and era**, against all of handball history.

| Overall | Meaning | Roughly |
|---|---|---|
| 97 to 99 | Best ever in his position, at his peak | 10 to 12 cards in the whole game |
| 94 to 96 | World Player of the Year level | a few per great team |
| 90 to 93 | World class, all-star team at major tournaments | |
| 86 to 89 | Key starter for a team winning medals or the Champions League | |
| 81 to 85 | Good international starter | |
| 75 to 80 | Regular at this level, or a star of a small nation | |
| 68 to 74 | Squad player | |

**Anchors.** Fit everyone else around these.

| Player | Team and era | Overall |
|---|---|---|
| Mikkel Hansen | Denmark 2010s | 98 |
| Nikola Karabatić | France 2010s | 98 |
| Mathias Gidsel | Denmark 2020s | 98 |
| Thierry Omeyer | France 2000s | 98 |
| Ivano Balić | Croatia 2000s | 98 |
| Magnus Wislander | Sweden 1990s | 97 |
| Niklas Landin | Denmark 2010s | 97 |
| Veselin Vujović | Yugoslavia 1980s | 97 |
| Talant Dujshebaev | Spain 1990s | 96 |
| Ólafur Stefánsson | Iceland 2000s | 96 |
| Jackson Richardson | France 1990s | 95 |
| Andrey Lavrov | Russia 1990s | 96 |
| Daniel Narcisse | France 2000s | 94 |
| Luc Abalo | France 2010s | 94 |
| Stefan Kretzschmar | Germany 1990s | 92 |
| Uwe Gensheimer | Germany 2010s | 93 |
| Bertrand Gille | France 2000s | 94 |
| Andreas Wolff | Germany 2020s | 91 |

**The four outfield numbers** should show what kind of player he was.

- `att` scoring: shooting power, finishing, seven-metre throws.
- `ply` playmaking: passing, reading the game, making others better. Wings are usually 55 to 75, pivots 50 to 72.
- `def` defence. Many great scorers did not defend. Give defence specialists a high number here even if their overall is modest.
- `spd` pace: fast breaks and running. Wings high, big pivots low.

The overall should sit close to what matters for his position: centre backs by playmaking and attack, backs by attack, wings by attack and pace, pivots by attack and defence. It should be within 7 of the position-weighted average that `npm run data` prints.

**Goalkeepers:** `sav` for saves, `out` for outlet passes. The overall is within 4 of `sav`.

The same player gets a lower number when he was young, old or a squad player, and a similar number for his club and country in the same decade.
