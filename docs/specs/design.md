# Design specification

> First the words of the terminal (milestone 1), then the web page (milestone 2, last part).
> Tone: a French wrestling commentator. Short, present tense, no jargon left unexplained, no insult.

## Commands

| Typed | Does |
| --- | --- |
| `0` | From the list: plays the commented example |
| `1`, `2`, `3` | From the list: picks a contract |
| `1`, `2`… | While building: places the card with that number |
| `m frappe`, `h tombé` | Same, in words: `m` for the villain, `h` for the hero, then the move |
| `r`, `r 4` (or `retirer`) | Takes back the last card, or every card from beat 4 |
| `lancer` | Plays the whole match again, beat by beat |
| `a` (or `aide`) | Shows the introduction; while building, the moves of the hand too; then the commands |
| `c` (or `contrats`) | Goes back to the list; the script in progress is lost |
| `q` (or `quitter`) | Leaves the game |

Capital letters and accents are optional: `H TOMBE` works like `h tombé`. An empty line is ignored.
The game never names a command that does not exist yet; the words of « Commandes : … » are free.

## Introduction (REQ-49)

```text
SIMPLEMENT DEUX

TON RÔLE
  Tu écris un match de catch truqué. Le vainqueur est décidé d'avance.
  À chaque temps, tu choisis ce qui se passe, pour le héros comme pour le méchant.

TON BUT
  1. Finir le match comme le contrat le demande, au dernier temps exactement.
  2. Rendre le public fou : c'est la FERVEUR, ton score.

CE QU'IL FAUT SAVOIR
  SOUFFLE   L'énergie d'un catcheur. À 0, un tombé le bat. Sinon, il se dégage.
  TENSION   Monte quand le méchant domine. Le héros qui gagne ajoute ce qu'il en reste.
  COMEBACK  Il transforme toute la tension en ferveur, multipliée par 2.
  FERVEUR   Monte aussi quand le héros attaque, et aux deux premiers tombés manqués.
```

## Screens

List of contracts (REQ-01), after the introduction:

```text
CHOISIS UN MATCH
  0. Voir un exemple commenté (à regarder en premier)
  1. Premier soir — le héros doit gagner en 7 temps — objectif 13
  2. Le comeback — le héros doit gagner en 9 temps — objectif 20
  3. La loi du plus fort — le méchant doit gagner en 9 temps — objectif 13
```

Contract (REQ-02, REQ-50):

```text
PREMIER SOIR
Le héros doit gagner par tombé, exactement au temps 7. Objectif : 13 de ferveur.
Cartes du héros : frappe 3, projection 3, provocation 2, finisher 1, tombé 3
Cartes du méchant : frappe 2, provocation 1
Conseil : Le finisher et le faux tombé font hurler la salle. Garde assez de temps pour finir.
```

Then, and after each card placed or taken back, the ring (REQ-44, REQ-45) and the choices (REQ-51):

```text
  Héros    █████░  souffle 5  sonné
  Méchant  ██████  souffle 6  debout
  Tension  █░░░░░  1
  FERVEUR  0  (objectif 13)

TEMPS 2 SUR 7 — que se passe-t-il ?
   1. méchant : provocation → le héros se relève, tension +2 [reste 1]
   2. héros : frappe → le méchant sonné, souffle −1, ferveur +1 [reste 3]
```

- Effects, in this order, unchanged ones left out: condition of the opponent, `souffle`, `tension`,
  `ferveur`. Nothing changes: `aucun effet`. Comeback: `toute la tension explose` in place of the
  tension. Near fall: `le méchant se dégage à deux` in place of the condition. Three count:
  `compte de trois, FIN DU MATCH, ferveur +{f}`.
- A defeated wrestler reads `battu`.
- Last beat: the question is followed by `Dernier temps : le match doit finir maintenant !`
- Nothing can be placed (REQ-55): `Aucune action possible. Retire des cartes.`
- Match over or every beat filled: no choices.

## Hints (REQ-50)

| Contract | Copy |
| --- | --- |
| Premier soir | Le finisher et le faux tombé font hurler la salle. Garde assez de temps pour finir. |
| Le comeback | Laisse le méchant dominer, puis lâche le comeback au bon moment. |
| La loi du plus fort | Le méchant gagne, mais ce sont les faux espoirs du héros qui font vibrer. |

## Commentary, one sentence after each card (REQ-53)

{W} is the wrestler who acts, {O} the opponent.

| Move | Copy |
| --- | --- |
| Strike | {W} frappe ! {O} est sonné. |
| Slam | {W} projette {O} au sol ! |
| Taunt | {W} provoque la foule, {O} a le temps de se relever. |
| Finisher | FINISHER {du héros / du méchant} ! {O} s'écroule. The second one of the same wrestler adds: Déjà vu : la ferveur ne monte pas. |
| Comeback | COMEBACK DU HÉROS ! {t} de tension explosent d'un coup. Ferveur +{f} ! |
| Pin, near fall | {W} tente le tombé. Un… deux… SIMPLEMENT DEUX ! {O} se dégage. |
| Pin, three count | {W} tente le tombé. Un… deux… TROIS ! C'est fini, {W} gagne ! |

Then what the crowd does, when it changes, except after a comeback: `Le public gronde : tension {t}.`,
`Ferveur +{f}.`, or `Le public n'y croit plus : ferveur −3.`

## Example (REQ-54)

`EXEMPLE : le héros doit gagner en 8 temps`, then for each beat its commentary and the reason:

| Beat | Card | Reason |
| --- | --- | --- |
| 1 | V: strike | On commence par faire souffrir le héros. |
| 2 | V: taunt | Le méchant nargue le public : l'envie de revanche monte. |
| 3 | H: comeback | C'est le moment ! La tension se transforme en ferveur. |
| 4 | H: slam | On enchaîne tant que le méchant est sonné. |
| 5 | H: pin | Il lui reste du souffle : il se dégage. Le public y a cru, ça rapporte. |
| 6 | H: strike | On repart à l'attaque. |
| 7 | H: slam | Plus de souffle : le méchant est à 0. |
| 8 | H: pin | Cette fois, il ne peut plus se dégager. |

`Résultat : le héros gagne au temps 8, ferveur 18. À toi !`, then the list of contracts.

## Moves, one sentence each (REQ-46)

| Move | Copy |
| --- | --- |
| Strike | Frappe : si l'autre est debout, il est sonné et perd 1 souffle. |
| Slam | Projection : si l'autre est sonné, il tombe au sol et perd 2 souffles. |
| Taunt | Provocation : si l'autre est sonné ou au sol, il se relève, et le public réagit. |
| Finisher | Finisher : si l'autre est sonné, il tombe au sol et perd 3 souffles. Le public n'explose qu'au premier de chaque catcheur. |
| Comeback | Comeback : réservé au héros. Avec 3 de tension et le méchant debout, il le sonne, et toute la tension explose. |
| Pin | Tombé : si l'autre est au sol. À 0 souffle, c'est fini. Sinon il se dégage et reprend 1 souffle. |

One blank line separates the goal, the hands, the moves and each new screen.

After the moves: `La tension monte quand le méchant domine. Un catcheur sonné ne peut que frapper ou faire un comeback.`

## Refusals

| Reason | Copy |
| --- | --- |
| Match over (REQ-09) | Le match est déjà fini. |
| Every beat filled (REQ-10) | Tous les temps sont remplis. Lance le match, ou retire une carte. |
| Wrestler down (REQ-06) | {Le héros / Le méchant} est au sol : il ne peut rien faire. |
| Wrestler dazed (REQ-07) | {Le héros / Le méchant} est sonné : il ne peut que frapper ou faire un comeback. |
| None left (REQ-08) | Il ne reste plus de carte « {action} » pour {le héros / le méchant}. |
| Move condition (REQ-05) | Impossible : {l'autre} doit être {debout / sonné / au sol}. For the comeback: Impossible : il faut au moins 3 de tension. |
| Beats empty (REQ-12) | Il reste {n} temps à remplir. |
| Script empty (REQ-43) | Le script est vide. |
| Not understood (REQ-47) | Je n'ai pas compris. Commandes : … |
| A number that is not listed | Tape un numéro de la liste. |
| A number once the match is over, or every beat is filled | The refusal of REQ-09 or REQ-10 |
| A number when nothing can be placed (REQ-55) | Aucune action possible. Retire des cartes. |
| `r 8` while beat 8 has no card yet | Il n'y a pas encore de carte au temps 8. |
| `r 0` | The game does not understand (REQ-47), so that a typing slip never empties the script |

## Run

- One line per beat, once `lancer` is typed: `Temps 4 — Héros : comeback | héros debout (3) | méchant sonné (4) | tension 0 | ferveur 8`
- Near fall: `Un… deux… Simplement deux !`
- Three count: `Un… deux… trois ! {Le héros / Le méchant} gagne.`

## Outcome

Shown as soon as the match is over or every beat is filled (REQ-56), and after each run. Then comes the strongest
moment (REQ-57): `Moment le plus fort : temps 4, comeback du héros (ferveur +8).`
Left out when no beat raised the fervour. Then, to invite the player to do better:
`Tape « r 4 » pour changer la suite, « lancer » pour revoir le match, « c » pour un autre contrat.`

A contract missed for several reasons shows one line per reason.

| Case | Copy |
| --- | --- |
| Failed, wrong winner | Contrat manqué : {le héros / le méchant} devait gagner. |
| Failed, ended early | Contrat manqué : le match finit au temps {n}, il devait finir au temps {m}. |
| Failed, no end | Contrat manqué : le match n'est pas fini. |
| Fulfilled, target not reached | Contrat rempli. Ferveur {f}, objectif {o}, maximum {x}. Le public en voulait plus. |
| Target reached | Objectif atteint ! Ferveur {f}, objectif {o}, maximum {x}. |
| Perfect match | Match parfait ! Ferveur {f}, objectif {o}, maximum {x}. |

# Web page (milestone 2)

The object is a **boxed board game on a felt table**, never a dashboard: no chart, no panel of numbers, no list
of options (source: 06-jeu-en-boite.md). Reference images: `docs/cadrage/maquette-1-boite.png`, `maquette-2-plateau.png`,
`maquette-3-a-revoir.png`, `maquette-4-telephone.png`. They show the look to reach; where they differ from the text here, the text wins.

## Look

| Role | Value |
| --- | --- |
| Felt table, dark felt | `#1f6b5a`, `#195747` |
| Card paper, ink | `#fff8e8`, `#2a1a1f` |
| Hero, villain | `#1f6fb8`, `#cf3b34`, white text on both |
| Fervour, tension, main button | `#ffc53d`, ink text on it |
| Wooden board, its edge, its empty places | `#e9b872`, `#c98f45`, `#d9a35a` |
| Titles, everything else | Chango 400; Grandstander 600 and 800 (installed, never from a font site) |

- Text at least 13 px, contrast at least 4.5 (3 for the box title and the beat numbers, which the place's name repeats). Buttons at
  least 44 px high.
- Hero and villain are never told apart by colour alone: round token and star mask, square token and horned mask.
- Illustrations are given in `src/web/art/`, one per wrestler and move, two for the pin (near fall, three count). Use
  them as they are; never redraw them. In the hand, a pin shows the three count.

## Screens

- **Box**: red lid, the title, `box.svg`, `Le vainqueur est déjà choisi. À toi d'écrire le match qui rendra la salle folle.`,
  button `Ouvrir la boîte`. It lifts away once.
- **Table**, from top to bottom: the three contracts as tabs, each with its record (`Record 15`) or its level
  (`Facile`, `Moyen`, `Difficile`); buttons `Annuler`, `Règles`, `Son` (then `Muet`); the goal and the flames; the track and its pawn; the
  board; the host and his bubble; the hand, hero then villain.
- **Goal**: `{Le héros / Le méchant} doit gagner au temps {n}. Amène le pion jusqu'à {target} !`
- **Track**: from 0 to the maximum; the target is red, the maximum yellow. A higher fervour than the maximum keeps the pawn on the
  last place.
- **Board**: one place per beat, its number, `Fin` on the last; nine or seven in a row on a computer, five per row on a phone.
  The chosen beat has a white frame.
- **Card on the board**: illustration, name (`Frappe`, `Projection`, `Provoc'`, `Finisher`, `Comeback`, `Tombé`), hero token top
  left, villain token top right, `+3` or `−3` bottom right when the fervour changes. The first card to mend is
  blocked: in full colour, askew, red frame, red tag `Bloquée`. The next ones are straight and faded, with a paper tag `Attend`; their name
  keeps its contrast. When the match is already over, all are faded with the tag `En trop`. No `?`. Reference images, which replace
  maquette-3-a-revoir.png: `docs/cadrage/maquette-5-bloquee.png` and `maquette-6-bloquee-telephone.png`.
  The illustration of the last card of the match shows the condition of both wrestlers after it (REQ-44): stars for dazed, lying for
  down. No other sign on screen; the card's accessible name says the condition in words.
- **Hand**: a pile per card, thicker with more copies, with their number in a corner (`×3`) from two copies up; an empty place once none is left. Raised if playable at the chosen beat, dimmed
  otherwise; a dimmed card can still be tapped, to learn why.
- **Phone**: levels are hidden under the contract names, and the host's sentences hold in two lines, three at most for a hint or a blocked card, four for
  the welcome with its hint. The host speaks in 14 px at least. An outcome takes the lines it needs, and may push the
  hand below the window: the match is written.
- **Computer**: the cards of the hand are as large as the window allows once everything else is shown: about 130 px wide on 1280 × 800.

## Motion and sound

A card drops on its place, kept cards nudge, the pawn slides, a refused card shakes; each under half a second. The match is seen again at
one beat about every second. Sounds are made by the browser (Web Audio), no file: a knock for a card, a low buzz for a refusal, one
bell at the end, three when the contract is fulfilled.

## What the host says

One or two short sentences. {W} is the wrestler who acts, {O} the opponent.

| When | Copy |
| --- | --- |
| A contract is picked | Its hint (Hints above). On "Premier soir", first: `Bienvenue ! Les cartes relevées sont jouables.` |
| Strike | Et {W} frappe ! {O} voit des étoiles. |
| Slam | Quelle projection ! {O} est au tapis. |
| Taunt | {W} nargue la salle… et {O} se relève ! |
| Finisher, first of the wrestler | Finisher ! {O} s'écroule, la salle est debout ! |
| Finisher, second | Encore ce finisher ? La salle l'a déjà vu. |
| Comeback | Le comeback ! {t} de tension d'un coup : +{f} de ferveur ! |
| Pin, first and second near fall | Un… deux… Simplement deux ! |
| Pin, later near fall | Un… deux… Simplement deux ! La salle n'y croit plus. |
| Pin, three count | Un… deux… trois ! C'est fini, {W} gagne ! |
| The tension rose | adds: Ça gronde : tension {t} ! |
| Cards to mend | adds: Mais au temps {n}, {card} ne passe plus : {why}. |
| Cards to mend, match already over | adds nothing: the tag `En trop` and the outcome say it |
| A beat with a card is chosen | Temps {n} : quelle carte à la place de « {card} » ? La suite reste sur le plateau. |
| Nothing can be played here (REQ-55) | Aucune carte ne passe ici. Change un temps plus tôt. |
| A card on a later beat (REQ-63) | Le temps {n} vient d'abord. |
| Match over, or every beat filled (REQ-09, REQ-10) | Le match est écrit. Touche une carte du plateau pour la changer. |
| Any other refusal | The copy of Refusals above |

{card}: la frappe, la projection, la provoc', le finisher, le comeback, le tombé. {why}, from `mendReason`, {W} being the wrestler of the
blocked card:

| Reason | {why} |
| --- | --- |
| The wrestler is down, or dazed | {W} est au sol; {W} est sonné |
| No copy left | il n'en reste plus en main |
| The opponent should be standing | {O} n'est pas debout |
| The opponent should be dazed | {O} n'est pas sonné |
| The opponent should be dazed or down | {O} n'est ni sonné ni au sol |
| The opponent should be down | {O} n'est pas au sol |
| Tension below 3 | il faut 3 de tension |

Outcome, after the last sentence, then the strongest moment (`Le plus beau moment : temps 4, comeback du héros, +8.`):

| Case | Copy |
| --- | --- |
| Perfect match | Match parfait, on ne fera jamais mieux ! |
| Target reached | {f} de ferveur, objectif atteint ! Le maximum est {x}. |
| Fulfilled, target not reached | Contrat rempli avec {f}, mais la salle en voulait {target}. Change une carte ! |
| Failed, no end | Aïe, personne n'a gagné. |
| Failed, wrong winner | Aïe, c'est {le héros / le méchant} qui devait gagner. |
| Failed, ended early | Trop tôt : il fallait finir au temps {m}, pas au temps {n}. |

Every missing part is said. Buttons in the bubble: `Revoir le match`, `Défi suivant` (contract fulfilled, except on the last one), `Ranger les
cartes`.

## Rulebook

Title `Règle du jeu`, button `Fermer`. The introduction (REQ-49) from « TON RÔLE » to « FERVEUR », then the moves of the hand (REQ-46), then:
`Une carte bloquée ne suit plus : change-la, ou change un temps plus tôt. Celles qui attendent reprennent ensuite.`
