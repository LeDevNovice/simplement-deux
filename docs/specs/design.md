# Design specification

> Milestone 1: the words of the terminal. The web page (milestone 3) gets its own sections.
> Tone: a French wrestling commentator. Short, present tense, no jargon left unexplained, no insult.

## Commands

| Typed | Does |
| --- | --- |
| `1`, `2`, `3` | Picks a contract, from the list only |
| `m frappe`, `h tombé` | Places a card: `m` for the villain, `h` for the hero, then the move |
| `retirer`, `retirer 4` | Takes back the last card, or every card from beat 4 |
| `lancer` | Runs the match |
| `aide` | Shows the moves of the hand and the commands; on the list, the commands only |
| `contrats` | Goes back to the list; no contract is picked any more, the script in progress is lost |
| `quitter` | Leaves the game |

Capital letters and accents are optional: `H TOMBE` works like `h tombé`. An empty line is ignored.

## Screens

List of contracts (REQ-01):

```text
SIMPLEMENT DEUX
1. Premier soir — le héros gagne — 7 temps — objectif 13
2. Le comeback — le héros gagne — 9 temps — objectif 20
3. Le méchant gagne — le méchant gagne — 9 temps — objectif 13
Choisis un contrat (1, 2 ou 3).
```

Contract (REQ-02), followed by the moves of its hand, one sentence each:

```text
PREMIER SOIR
Le héros doit gagner par tombé, exactement au temps 7. Objectif : 13 de ferveur.
Cartes du héros : frappe 3, projection 3, provocation 2, finisher 1, tombé 3
Cartes du méchant : frappe 2, provocation 1
```

After each card placed or taken back (REQ-44, REQ-45), the fervour is not shown:

```text
Temps 2 sur 9 — Méchant : projection
Héros au sol (souffle 3) | Méchant debout (souffle 6) | Tension 2
Cartes du héros : frappe 2, projection 2, comeback 2, finisher 2, tombé 3
Cartes du méchant : frappe 2, projection 1, provocation 2, tombé 2
```

- A move with no copy left disappears from its line. With no card left: `aucune`.
- Empty script: `Script vide — 9 temps à remplir`, then the same three lines.
- Match over: the state line is followed by `Le match est fini. Tape « lancer » pour le voir.`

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
| `1`, `2` or `3` while a contract is picked | Tu as déjà un contrat en cours. Tape « contrats » pour en changer. |

## Run

- One line per beat: `Temps 4 — Héros : comeback | héros debout (3) | méchant sonné (4) | tension 0 | ferveur 8`
- Near fall: `Un… deux… Simplement deux !`
- Three count: `Un… deux… trois ! {Le héros / Le méchant} gagne.`

## Outcome

| Case | Copy |
| --- | --- |
| Failed, wrong winner | Contrat manqué : {le héros / le méchant} devait gagner. |
| Failed, ended early | Contrat manqué : le match finit au temps {n}, il devait finir au temps {m}. |
| Failed, no end | Contrat manqué : le match n'est pas fini. |
| Fulfilled, target not reached | Contrat rempli. Ferveur {f}, objectif {o}, maximum {x}. Le public en voulait plus. |
| Target reached | Objectif atteint ! Ferveur {f}, objectif {o}, maximum {x}. |
| Perfect match | Match parfait ! Ferveur {f}, objectif {o}, maximum {x}. |
