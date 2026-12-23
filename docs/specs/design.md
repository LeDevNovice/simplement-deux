# Design specification

> Milestone 1: the words of the terminal. The web page (milestone 3) gets its own sections.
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
  TENSION   Monte quand le méchant domine. Elle ne rapporte rien toute seule...
  COMEBACK  ...mais il transforme toute la tension en ferveur, multipliée par 2.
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
