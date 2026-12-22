# Design specification

> Milestone 1: the words of the terminal. The web page (milestone 3) gets its own sections.
> Tone: a French wrestling commentator. Short, present tense, no jargon left unexplained, no insult.

## Commands

| Typed | Does |
| --- | --- |
| `1`, `2`, `3` | Picks a contract from the list |
| `m frappe`, `h tombé` | Places a card: `m` for the villain, `h` for the hero, then the move |
| `retirer`, `retirer 4` | Takes back the last card, or every card from beat 4 |
| `lancer` | Runs the match |
| `aide` | Shows the moves of the hand and the commands |
| `contrats` | Goes back to the list; the script in progress is lost |
| `quitter` | Leaves the game |

Capital letters and accents are optional: `H TOMBE` works like `h tombé`.

## Moves, one sentence each (REQ-46)

| Move | Copy |
| --- | --- |
| Strike | Frappe : si l'autre est debout, il est sonné et perd 1 souffle. |
| Slam | Projection : si l'autre est sonné, il tombe au sol et perd 2 souffles. |
| Taunt | Provocation : si l'autre est sonné ou au sol, il se relève, et le public réagit. |
| Finisher | Finisher : si l'autre est sonné, il tombe au sol et perd 3 souffles. Le public n'explose qu'au premier de chaque catcheur. |
| Comeback | Comeback : réservé au héros. Avec 3 de tension et le méchant debout, il le sonne, et toute la tension explose. |
| Pin | Tombé : si l'autre est au sol. À 0 souffle, c'est fini. Sinon il se dégage et reprend 1 souffle. |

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
