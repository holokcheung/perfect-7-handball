# French glossary and style sheet

For Handball Perfect 7, written for France. Checked on French handball sites on 25 December 2026 (list at the end). Where a note says **own choice**, no page settled it and a French fan should confirm it.

## Style

- Address the player as **tu**. Never vous. For us, write nous, not on.
- Buttons with a verb use the infinitive: Partager, Rejouer, Placer pivot. Sentences that speak to the player use the imperative: Prends-le, Garde des pièces.
- **Spaces.** A narrow no-break space (U+202F) before ? ! ; and a no-break space (U+00A0) before : and inside « ». The no-break space also goes between a number and mètres. Type them as real characters or as `\u202f` and `\u00a0`, never as a normal space.
- No exclamation marks. No full stop on buttons and labels.
- Accents on capitals too: Équipe, Égypte, À propos, Îles Féroé.
- Straight apostrophe ('), as in the English file. If the typeface work wants ’ later, change all of them at once.
- Sentence case: Tour principal, Meilleur buteur. Names of months, days, languages and nationalities have no capital: 13 janvier 2027, un joueur danois.
- Match scores take a hyphen: 31-28. **A win record does not**, see "The perfect record".
- Dates: vendredi 25 décembre, 1er janvier (only the first is an ordinal). Seasons: 2026/27 as on the cards. Decimal comma: 9,3 buts.
- Ordinals: 1er, 2e, 3e, 6e. Never 2ème.
- 0 and 1 are singular: 0 défaite, 1 nul, 2 nuls.
- Everybody in the first version is a man, so masculine forms are right. The seven is **le sept** (masculine): ton sept, dans ton sept.
- The name Handball Perfect 7 is never translated.

**Player names in a sentence.** Never put `{1}` after de, que, jusque or parce que. It breaks with a vowel: de Karabatic, but d'Omeyer. Use avec, par, pour, à, sur, chez, or make the name the subject: "{1} verrouille la défense".

## Positions

| English | Full name | "Place at" button | "Move to" button | Disc | After "au poste" |
|---|---|---|---|---|---|
| goalkeeper | Gardien | Placer dans les buts | Replacer dans les buts | GB | de gardien |
| left wing | Ailier gauche | Placer ailier gauche | Replacer ailier gauche | ALG | d'ailier gauche |
| left back | Arrière gauche | Placer arrière gauche | Replacer arrière gauche | ARG | d'arrière gauche |
| centre back | Demi-centre | Placer demi-centre | Replacer demi-centre | DC | de demi-centre |
| right back | Arrière droit | Placer arrière droit | Replacer arrière droit | ARD | d'arrière droit |
| right wing | Ailier droit | Placer ailier droit | Replacer ailier droit | ALD | d'ailier droit |
| pivot | Pivot | Placer pivot | Replacer pivot | PVT | de pivot |

- **Buttons.** On two lines they break after the verb, so the widest line is "dans les buts" or "arrière gauche". "Placer arrière gauche" without "comme" is how people talk about line-ups ("il joue arrière gauche"). The verbs Placer and Replacer are **own choice**.
- **Not Passer for moving a player.** Passer is the usual button for Skip, and we use it for that while the matches come in. In handball it is also to pass the ball. Replacer is what you do with a player who changes position.
- **If a sentence needs a position**, "{1} joue arrière gauche" works for all seven with the bare name. "au poste de" does not, because of d', so use the last column.
- **Discs.** GB, ALG, ARG, DC, ARD, ALD and PVT are the seven codes in the squad lists of the league's own media guide, with that legend. French Wikipedia has the same six and a single P for the pivot, and the regional league AURA uses PIV. PVT it is: three letters like its neighbours, and nobody has to guess. Use full names for screen readers.
- **Careful: ARG and ALG are also Argentina and Algeria.** Both can be drafted. A disc in `Spots.tsx` shows the position while it is empty and a rating once it is filled, never the team's `short`, so the two don't meet there. If a new screen puts both next to each other, change the team's `short` in French, not the position.
- Two-letter AG and AD don't work: they could be ailier or arrière.
- **Demi-centre**, not "arrière central". Full name for the keeper is gardien de but. Gardien is enough.
- Players as a group: les arrières, les ailiers, les pivots, les gardiens. The three backs together are **la base arrière**. In goal is dans les buts. On the wing is à l'aile droite.

## Ratings

| English | French | Table, at most 8 letters | Tighter still | Note |
|---|---|---|---|---|
| attack | Attaque | Attaque | Att. | |
| playmaking | Création | Création | Créa. | Organisation du jeu is the textbook word and too long. **Own choice** |
| defence | Défense | Défense | Déf. | |
| pace | Vitesse | Vitesse | Vit. | |
| saves | Arrêts | Arrêts | Arr. | The league's word. Parade is one fine save, for a sentence |
| outlet | Relance | Relance | Rel. | See below |
| overall rating | Note globale | Global | Note | |
| goalkeeping (team line) | Gardien | Gardien | GB | Not But, which is a goal. Not Arrêts, which is only half of it |
| rating, ratings | Note, Notes | Note | | |
| grade | Mention | Mention | | As at the baccalauréat: Mention A+. Grade is a military rank. **Own choice** |

**Outlet.** La relance is exactly the right word. Handnews writes about a keeper's "capacité de relance" and the federation about a keeper whose relance is blocked. Explain it once for newcomers: "La relance, c'est la longue passe qui lance la contre-attaque."

**So never use relance or relancer for a reroll**, although many games do. In this app it has one meaning.

## On the court

| English | French | Note |
|---|---|---|
| seven-metre throw | jet de 7 mètres | Federation and league both write the figure. In talk un 7 mètres. Tables: 7 m. Plural: jets de 7 mètres. `DESIGN.md` spells out sept, which is correct but rarer |
| fast break | contre-attaque | Plural contre-attaques. The second wave, when the whole team runs, is la montée de balle |
| six-metre line | ligne des 6 mètres | In talk la zone: il marche dans la zone. Rulebook: ligne de surface de but |
| nine-metre line | ligne des 9 mètres | A shot from there is un tir à 9 mètres, or de loin. Rulebook: ligne de jet franc |
| breakthrough | débordement | Going past a defender. Verb: déborder. Match reports also say en pénétration. Not passage en force, which is a foul |
| line shot | tir à 6 mètres | For the pivot also: il marque au poste de pivot. There is no French "tir de ligne" |
| wing shot | tir à l'aile | |
| shot from the back court | tir de loin | |
| block | contre | Verb: contrer. **Not bloc**, which is a pivot's screen. The league counts tirs adverses contrés |
| steal | interception | The league counts ballons récupérés. Tables: Interc. |
| centre block | secteur central | The federation writes secteur central défensif. In a sentence: au centre de la défense. Not charnière centrale, which is football |
| the bench | le banc | |
| extra time | prolongation | en prolongation, or après prolongation. After a score: a.p. |
| shoot-out | jets de 7 mètres | aux jets de 7 mètres. In full: séance de jets de 7 mètres. Many fans and papers say aux tirs au but, and results tables print t.a.b. |
| goal, goals | but, buts | |
| save, saves | arrêt, arrêts | |
| assist | passe décisive | |
| left-hander, right-hander | gaucher, droitier | |
| a run of 5-0 | un 5-0 | Five goals in a row without an answer |
| man-marked | pris en individuelle | One defender follows him and nobody else: "Si {1} est pris en individuelle, ton attaque s'arrête". Coaching pages write défense individuelle stricte. The set phrase is **own choice** |
| to step out to a shooter | sortir sur | Decathlon writes monter sur. **Own choice** |
| to lose shooting angle | perdre de l'angle | A right-hander on the right side: il perd de l'angle, l'angle est vite fermé |
| spell without a goal | passage à vide | connaître un passage à vide |
| getting back in defence | le repli | le repli est trop lent. In full: repli défensif |
| played together | porter le même maillot | "{1} et {2} ont porté le même maillot : {team}, années 2010". True even if they never shared a season, which the engine can't know. For today's squads they do play together: "{1} et {2} jouent déjà ensemble : {team}, saison 2026/27". **Own choice** |
| the weakest of the seven | maillon faible | "S'il y a un maillon faible, c'est {1}" |

## Competitions

| English | French | Note |
|---|---|---|
| World Championship 2027 | Mondial 2027 | The word fans use. In full: championnat du monde 2027. Leave out IHF, which the federation adds |
| draw (Auslosung) | tirage au sort | Always with au sort for the real one. Tirage alone is our spin |
| group stage | tour préliminaire | The federation's word. In talk les poules, la phase de groupes |
| group | groupe | Groupe A. Poule in talk |
| main round | tour principal | |
| quarter-final | quart de finale | A heading for all four: quarts de finale. In talk en quart. Narrow: Quart |
| semi-final | demi-finale | In talk en demie |
| bronze match | petite finale | Also match pour la 3e place |
| final | finale | |
| world champion | champion du monde | The team: champions du monde |
| silver | argent | Médaille d'argent. Person or team: vice-champion du monde |
| bronze | bronze | Médaille de bronze |
| fourth place | 4e place | |
| league | championnat | Not ligue: that word is for names such as Ligue des champions |
| league season | saison | |
| league champions | champions | |
| table | classement | |
| points | points | Tables: Pts |
| home, away | Domicile, Extérieur | Narrow: Dom., Ext. In a sentence: à domicile, à l'extérieur |
| win, wins | victoire, victoires | |
| draw (result) | nul, nuls | In full match nul. Never tirage |
| loss, losses | défaite, défaites | |
| goal difference | différence de buts | Tables: Diff. |
| Nor.Ca. Championship | championnat d'Amérique du Nord et des Caraïbes | The winner is champion d'Amérique du Nord et des Caraïbes. **Own choice** |

**Table heads:** J, V, N, D, Buts, Diff. (narrow: +/-), Pts. Some French tables print G and P (gagnés, perdus). We stay with V and D because they match victoires and défaites.

**The perfect record.** This is the easiest thing to get wrong. In French a bare 9-0 is a score, or a run of nine goals without an answer ("ils ont pris un 9-0"). Nobody reads wins into it. A perfect record is **un sans-faute**, and the figure for it is wins out of matches: Ouest-France wrote that the Bleus "réussissent le 3/3" after three wins in the preliminary round. So 9-0 is **9/9**, said neuf sur neuf.

| English | Big figure | In words |
|---|---|---|
| 9-0 | 9/9 | 9 victoires en 9 matchs |
| 34-0 | 34/34 | 34 victoires en 34 matchs |
| Can you go 9-0? | Sauras-tu faire 9/9 ? | |
| Can you go 34-0? | Sauras-tu faire 34/34 ? | |
| 6-2 | 6/8 | 6 victoires, 2 défaites (narrow: 6 V, 2 D) |
| 8-0 with 1 draw | 8/9 | 8 victoires, 1 nul (narrow: 8 V, 1 N) |
| perfect season | 34/34 | un sans-faute : 34 victoires en 34 matchs |

- **The big figure counts all matches.** `record({ w, d, l })` in `fr.ts` prints wins out of matches played: 9/9, 34/34, and 8/9 for eight wins and a draw. The question on the home screen is "Sauras-tu faire 9/9 ?".
- In running text write 9 sur 9: "va chercher le 34 sur 34".
- The word for a win record in general is **le bilan**: un bilan de 6 victoires et 2 défaites.
- The order is always V, N, D. Invaincu allows draws, so don't use it for a perfect record.

**How far you got:** Champions du monde. Médaille d'argent. Médaille de bronze. 4e place. Éliminé en quart de finale. Éliminé au tour principal. Éliminé au tour préliminaire (narrow, and what people say: Éliminé en poules). Champions. 6e du championnat.

"Éliminé" agrees with ton sept.

## The game

These are this game's own words, so no handball site can confirm them. Let a French player read them once.

| English | French | Note |
|---|---|---|
| decade, 2010s in full | les années 2010 | In a sentence: dans les années 2010. On the wheel and on cards: Danemark, années 2010. 1990s: années 1990, or années 90 in talk |
| decade, 2010s in short | 2010-19 | `era` in `en.ts` has room for 8 characters and années 2010 has 11, so this is the one for the small print. For the current decade 2020+, because 2020-29 looks like a prediction. Never 2010s. **Own choice** |
| decade | décennie | |
| legend, legends | légende, légendes | une légende, also for a man |
| legend spin | tirage légende | Above the list: "Tirage rare : {team}, les légendes d'avant 2000" |
| new team's legends (reroll) | Autres légendes | Those of another team |
| same team since 2000 (reroll) | L'équipe après 2000 | With a no-break space before 2000. **Own choice** |
| today's squads | Cette saison | The label next to Toutes époques. 12 characters, room 14. Effectifs actuels (17) is right in a sentence, too long on the button |
| all time | Toutes époques | 14 characters, exactly the room. In a sentence: de tous les temps. **Own choice** |
| national teams | Nations | In a sentence: équipes nationales, or sélections |
| clubs | Clubs | |
| daily draw | Draft du jour | Not Tirage du jour, which is the lottery or tarot cards. Button: Jouer la draft du jour |
| draft | draft | **la draft**, as in the NBA pages of the French press. Le draft exists but is rarer. Verb drafter in short rules, otherwise prendre, choisir, placer |
| start draft | Lancer la draft | Nouvelle draft, Reprendre la draft |
| spin (verb) | tirer au sort | Tire une équipe au sort. Never tirer alone, which is to shoot |
| spin (noun) | tirage | À chaque tirage. Les mêmes tirages pour tout le monde |
| round 3 of 7 | Tour 3 sur 7 | |
| coin, coins | pièce, pièces | 1 pièce, 70 pièces |
| new team (reroll) | Autre équipe | Shorter than Nouvelle équipe |
| new decade (reroll) | Autre décennie | 14 characters. If it doesn't fit: Autre époque |
| reroll in a sentence | changer d'équipe, changer de décennie | Never relancer, see above |
| skip (the matches) | Passer | See Positions: never for moving a player |
| your seven | ton sept | Sept majeur is what Handnews calls a best seven of the round. Good for a headline |
| already in your seven | Déjà dans ton sept | |
| no open position | Aucun poste libre | |
| costs too much | Trop cher | |
| keep 12 for the rest | garde 12 pour la suite | |
| result | Résultat | |
| share | Partager | |
| play again | Rejouer | |
| how to play | Comment jouer | |
| about | À propos | |
| support | Aide | |
| privacy | Confidentialité | |
| unofficial fan game | jeu de fans, non officiel | |
| licences in full (link and headline) | Texte complet des licences | |
| The licences didn't load. Check your connection and reload the page. | Impossible de charger les licences. Vérifie ta connexion et recharge la page. | The same second sentence stands behind a language or a text that didn't load |

### The three styles

| English | French | Line under it |
|---|---|---|
| Easy (first called Open) | Facile | Toutes les notes sont affichées |
| Real Baller (first called Memory, then Blind) | Boss | Only names and positions, in random order, the grade at the end |
| Budget | Budget | Tu as 70 pièces, et les stars coûtent cher |

- **Facile** and **Boss**, as in a game with levels: both short enough for the switch. Not Libre: in this game an empty position is libre (Aucun poste libre). **Own choice.**
- Never Memory. The German desk found that Ravensburger holds that word as a trademark in Germany. I did not check France.
- Not De tête: next to a ball that is a header.

## Honours

Pattern: title, then year, no comma. Start with a capital, the rest in lower case.

| English | French | Note |
|---|---|---|
| World Player of the Year 2016 | Meilleur joueur du monde 2016 | What Handnews writes. The award in full: Meilleur handballeur mondial de l'année |
| World Player of the Century | Joueur du siècle | Magnus Wislander. In full: élu joueur du XXe siècle |
| Olympic champion 2012 | Champion olympique 2012 | |
| Olympic silver, bronze | Vice-champion olympique 2020, Médaille de bronze aux JO 2016 | Narrow, or in a list: Argent aux JO 2020, Bronze aux JO 2016. Not JO 2021: the Games keep their name |
| World champion 2009 and 2011 | Champion du monde 2009 et 2011 | |
| World Championship silver, bronze | Vice-champion du monde 2019, Médaille de bronze au Mondial 2019 | Vice-champion is what the federation's player pages and every fan say. Narrow, or in a list: Argent au Mondial 2019, Bronze au Mondial 2019 |
| European champion 2016 | Champion d'Europe 2016 | National teams only, see below |
| Euro silver, bronze | Vice-champion d'Europe 2018, Médaille de bronze à l'Euro 2020 | Narrow, or in a list: Argent à l'Euro 2018, Bronze à l'Euro 2020 |
| African champion | Champion d'Afrique | |
| Champions League winner 2007 | Vainqueur de la Ligue des champions 2007 | Narrow: Ligue des champions 2007 |
| European Cup winner 1983 | Vainqueur de la Coupe des clubs champions 1983 | The competition's name until 1993. Narrow: Coupe des clubs champions 1983 |
| European champion with a club | Vainqueur de la Ligue des champions | French papers also say champion d'Europe for clubs. We don't, so nobody takes it for the Euro. If the count includes titles before 1994: titres européens |
| EHF Cup winner 2010 | Vainqueur de la Coupe de l'EHF 2010 | |
| Cup Winners' Cup winner 2001 | Vainqueur de la Coupe des coupes 2001 | In full: Coupe d'Europe des vainqueurs de coupe. The short form is **own choice** |
| German, Danish, French champion | Champion d'Allemagne, du Danemark, de France | French names the country, so each one needs its own preposition |
| German cup, French cup winner | Vainqueur de la Coupe d'Allemagne, de la Coupe de France | |
| Top scorer, 2003 World Championship | Meilleur buteur du Mondial 2003 | |
| Bundesliga top scorer 2010 | Meilleur buteur de la Bundesliga 2010 | |
| MVP of Euro 2012 | MVP de l'Euro 2012 | MVP is used as it is |
| All-star team, 2025 World Championship | Équipe type du Mondial 2025 | With the position: Ailier gauche de l'équipe type du Mondial 2011. All-Star Team is also printed |
| best defender | meilleur défenseur | |
| record scorer | meilleur buteur de l'histoire | Say of what: meilleur buteur de l'histoire des Bleus |
| most caps | recordman de sélections | |
| player of the season | meilleur joueur de la saison | The French league's award is called MVP de la saison |
| Danish player of the year | Meilleur joueur danois de l'année | |
| 150 caps, 576 goals | 150 sélections, 576 buts | Sélections only for a national team. For a club: matchs |
| 24 goals in 8 games for Norway | 24 buts en 8 matchs avec la Norvège | avec, not pour |
| captain of the world champions | capitaine des champions du monde | |

"Les Bleus" is France only. Use it for a French player or team, never as our own point of view.

## Team names in sentences

`data/i18n/fr/teams.json` has bare names. In a sentence nearly every country takes an article, and the article changes the word before it: contre la France, contre le Brésil, contre l'Espagne, contre les Pays-Bas, but contre Bahreïn.

| Kind | Names | contre | de | en, au, aux |
|---|---|---|---|---|
| feminine | France, Suède, Norvège, Hongrie, Pologne, Slovénie, Russie, Yougoslavie, Serbie, Roumanie, Macédoine du Nord, Tunisie, Corée du Sud, Suisse, Biélorussie, Croatie, Turquie, Grèce | la France | de la France | en France |
| starts with a vowel sound | Allemagne, Allemagne de l'Est, Espagne, Islande, URSS, Égypte, Argentine, Autriche, Italie, Arabie saoudite, Algérie, Uruguay, Angola | l'Espagne | de l'Espagne | en Espagne, also en Uruguay and en Angola |
| masculine | Danemark, Portugal, Brésil, Qatar, Cap-Vert, Chili, Koweït, Japon | le Danemark | du Danemark | au Danemark |
| plural | Pays-Bas, Îles Féroé, États-Unis | les Pays-Bas | des Pays-Bas | aux Pays-Bas |
| usually no article | Bahreïn | Bahreïn | de Bahreïn | à Bahreïn |

Clubs are just as mixed: le PSG, le THW Kiel, Kielce, Barcelone.

So never put a bare `{team}` after contre, de, avec, pour, à or en, and never make it the subject of a verb. `fr.ts` also gets `team.id`: if a sentence really needs the country, pick the article by id from this table. Otherwise build around the bare name. Forms that work for every name:

- `{team}, années 2010`
- `{team} - {opponent} 31-28`
- `Adversaire : {team}`
- `Éliminé en quart de finale. Adversaire : {team}, 27-28`
- `Prochain match : {team}`
- `Ton équipe : {team}`

Choices in the file:

- URSS is what everybody says, and Allemagne de l'Est is clearer to young players than RDA.
- Biélorussie, as Handnews writes it. Bélarus is the diplomatic form.
- Turquie, not Türkiye. Cap-Vert, Koweït and Bahreïn as in the French press.
- Only seven clubs change. Magdebourg, Hambourg, Copenhague and Bucarest (Dinamo and Steaua) have French city names. Barcelone goes without FC, as in our English list. Grasshopper Zurich: French has the club's name in the singular, and Zurich without the umlaut.
- French papers print Wisla Plock without the Polish letters. We keep Wisła Płock from `data/teams.json`, because our typeface can show it. Sporting CP and Portland San Antonio also stay.

## Tone

A friend on the sofa next to you who has watched handball all his life. Warm, quick, a bit cheeky, never mean. He says what happened and why. Short sentences, spoken French, no advertising words, no slang that will be old next year.

1. Devant, un régal. Derrière, portes ouvertes.
2. Ton gardien a fermé la boutique. Le match s'est joué là.
3. Jamais entendu parler de lui ? Élu joueur du siècle. Prends-le.
4. Un droitier à l'aile droite, ça passe, mais l'angle se ferme vite.
5. Éliminé en quart. Ça pique, mais ton sept avait de l'allure.

## Pages used

Stages, countries, match words:

- [ffhandball.fr: France's group for 2027](https://www.ffhandball.fr/actualite/equipe-de-france/edfm-mondial-ihf-2027-les-bleus-avec-largentine-le-bresil-et-le-koweit/) and [the 20 players called up](https://www.ffhandball.fr/actualite/equipe-de-france/edfm-mondial-ihf-2027-un-groupe-de-20-joueurs-pour-la-preparation/), for stages, positions, country and club names
- [ffhandball.fr: women's bronze in 2025](https://www.ffhandball.fr/actualite/equipe-de-france/edff-ihf-mondial-2025-bronzees-a-arrachee/) (petite finale, prolongations, a.p.), [quarter-final 2025](https://www.ffhandball.fr/actualite/equipe-de-france/edff-ihf-mondial-2025-direction-les-demies-et-plus-vite-que-ca/) (secteur central, interception, relance), [Euro final 2024](https://www.ffhandball.fr/actualite/equipe-de-france/edfm-resultat-france-danemark-28012024/)
- [handnews.fr: the 2027 draw](https://handnews.fr/2026/mondial-tirage-au-sort-mondial-2027-la-france-dans-un-groupe-abordable/), for country names
- [handnews.fr: which keeper is best](https://handnews.fr/2021/starligue-serie-data-7-10-qui-est-le-meilleur-gardien-selon-les-stats-avancees/) (arrêts, relance) and [best players by statistics](https://handnews.fr/2021/starligue-serie-data-quels-sont-les-meilleurs-joueurs-du-championnat-selon-les-stats-avancees/)
- [handnews.fr: team of Euro 2026](https://handnews.fr/2026/euro-andreas-wolff-gidsel-pedersen-lehf-devoile-lequipe-type-de-leuro/)
- [lnh.fr: player statistics](https://www.lnh.fr/daikin-starligue/stats/joueurs), a [match sheet](https://www.lnh.fr/daikin-starligue/calendriers/20262027/dsl/j13/saint-raphael/nimes?cid=12102&task=pdf) with its legend, and the [2026 teams of the season](https://www.lnh.fr/lnh/news/2026-06-02/trophees-lnh-2026-equipes-types-devoilees)
- [docs.lnh.fr: the league's media guide 2026/27](https://docs.lnh.fr/dp/102-103/) and [2022/23](https://docs.lnh.fr/mediaguide/97/), for the position codes
- [handnews.fr: Vincent Gérard's honours](https://handnews.fr/2023/edf-m-clap-de-fin-pour-vincent-gerard/) (Coupe de l'EHF, médaille d'argent, sélections)
- [eurosport.fr: France against Germany, 2024, live text](https://www.eurosport.fr/handball/paris-2024/2024/jeux-olympiques-paris-2024-quart-de-finale-france-allemagne-en-direct_sto10286147/story.shtml) (jet de 7 mètres, arrêt, parade, tir à l'aile)
- [Decathlon: handball lexicon](https://conseilsport.decathlon.fr/handball-decouvrez-tout-le-lexique-de-ce-sport-collectif) (contre and bloc, relance, montée de balle, interception, base arrière)
- [Decathlon: the back player](https://conseilsport.decathlon.fr/handball-le-poste-darriere) (monter sur a shooter), [Tendance Ouest: left-handers](https://www.tendanceouest.com/actualite-204587-euro-2016-damesles-gauchers-privilegies-du-handball.html) (angle fermé), [AB Argenteuil: man-marking](https://abargenteuil.fr/blog/defense-individuelle-handball/) (défense individuelle stricte) and [getting back](https://abargenteuil.fr/blog/repli-defensif-handball/) (repli défensif). Seen in search results, only the man-marking page was opened

French Wikipedia: [France at the 2019 World Championship](https://fr.wikipedia.org/wiki/%C3%89quipe_de_France_masculine_de_handball_au_Championnat_du_monde_2019) and [2021](https://fr.wikipedia.org/wiki/%C3%89quipe_de_France_masculine_de_handball_au_Championnat_du_monde_2021) (position codes and legend), [Champions League](https://fr.wikipedia.org/wiki/Ligue_des_champions_masculine_de_l'EHF) and [its Final Four](https://fr.wikipedia.org/wiki/Finale_%C3%A0_quatre_de_la_Ligue_des_champions_masculine_de_l%27EHF) (club names, older competition names), [Grasshopper Club Zurich](https://fr.wikipedia.org/wiki/Grasshopper_Club_Zurich_(handball)), [world player of the year](https://fr.wikipedia.org/wiki/Meilleur_handballeur_mondial_de_l%27ann%C3%A9e), [Handball](https://fr.wikipedia.org/wiki/Handball).

Seen only in search results, not opened: sans-faute (ouest-france.fr, handnews.fr, lnh.fr), le 3/3 (ouest-france.fr), PIV (aura-handball.fr), vice-champion du monde and vice-champion olympique (ffhandball.fr), débordement and en pénétration (ouest-france.fr), un 5-0 (ouest-france.fr, eurosport.fr), meilleur joueur du monde and recordman de sélections (handnews.fr), aux tirs au but (eurosport.fr, handnews.fr), sept majeur (handnews.fr), MVP de la saison (lnh.fr), joueur du siècle (ffhandball.fr), Biélorussie (handnews.fr), la draft (orange.fr, rtbf.be).
