# CONTEXT.md — domain language of Simplement deux

A domain term has **one** name in code, used everywhere (types, tables, routes, events, tests). On
screen, keep the wording of the design specification. A new term enters this file before it enters
the code, in the same commit.

## Glossary

The specs use the code name as their English word. On-screen words are French (source:
docs/cadrage/03-pitch.md, unless marked).

| In the product | In the code | Note |
| --- | --- | --- |
| Contrat | `Contract` | Winner, finish, beats, target, maximum, hand |
| Vainqueur | `winner` | `"hero"` or `"villain"` |
| Façon de finir, fin imposée | `finish` | `"pinfall"` in milestone 1; `"disqualification"` at milestone 3 |
| Temps | `beat` | One card per beat; a contract has an exact number of beats |
| Carte | `Card` | A wrestler and a move |
| Cartes disponibles | `hand` | Copies left per wrestler and move |
| Script | `Script` | The cards placed, in order |
| Action | `move` | One of the moves below |
| Frappe | `strike` | |
| Projection | `slam` | |
| Provocation | `taunt` | |
| Finisher | `finisher` | |
| Comeback | `comeback` | Hero only |
| Tombé | `pin` | |
| Coup bas | `lowBlow` | Milestone 3 |
| Percuter l'arbitre | `refereeBump` | Milestone 3 |
| Catcheur | `wrestler` | |
| Héros | `hero` | |
| Méchant | `villain` | |
| L'autre | `opponent` | The opponent of the wrestler who acts |
| Debout, sonné, au sol, vaincu | `condition`: `standing`, `dazed`, `down`, `defeated` | A wrestler's condition |
| Souffle | `stamina` | 0 to 6 |
| Arbitre | `referee` | `watching`; `knockedOut` at milestone 3 |
| Tension | `tension` | 0 to 6 |
| Ferveur | `fervour` | The score, 0 or more |
| Objectif | `target` | Fervour to reach |
| Ferveur maximale | `maximum` | Highest fervour of any fulfilling script, found by the solver |
| Faux tombé, dégagement | `nearFall` | Pin with stamina left; "kick-out" is the same event, not a separate term |
| Compte de trois | `threeCount` | Pin at stamina 0: ends the match |
| Lancer le match | `run` | |
| Déroulé temps par temps | `playByPlay` | |
| Contrat rempli | `fulfilled` | |
| Contrat manqué | `failed` | |
| Objectif atteint | `targetReached` | |
| Match parfait | `perfectMatch` | |
| Refus, raison | `Refusal`, `reason` | A card or run refused, with why |
| Carte clé | `keyCard` | Without it, the target is out of reach |
| Solveur | `solver` | Exhaustive search over a contract's scripts |
| Retirer | `takeBack` | The last card, or every card from a beat |
| Script en cours | `Draft` | The script, the hand left and the match state while the player builds |
| Action possible | `PlayableCard` | A card the game would accept now, with the view once placed |
| Conseil | `hint` | One sentence of advice per contract |
| Commentaire | `commentary` | What a card does in the ring, then to the crowd |
| Exemple commenté | `example` | A match with its own contract, told beat by beat, absent from the list |
| Moment le plus fort | `strongestMoment` | The beat that raised the fervour the most |
| Plateau | `Board` | On the page: the match, then the cards to mend |
| Temps choisi | `chosenBeat` | On the page: where a tapped card is laid |
| Carte relevée | `raised` | On the page: a card of the hand that can be laid at the chosen beat |
| Poser une carte | `layCard` | On any beat up to the first one empty or to mend |
| Carte à revoir : bloquée, en attente ou en trop | `toMend` | A kept card that no longer follows; the first one is blocked, the next ones wait |
| Record | `record` | Best fervour of a fulfilled contract, on this device |
| Règle du jeu | `rulebook` | |
| Présentateur | `host` | Says what happens, on the page |
| Piste | `track` | On the page: the places of the fervour, from 0 to the maximum |
| Niveau | `level` | On the page: `Facile`, `Moyen` or `Difficile`, per contract |

## Context map

One module, `match` (domain, application, interface), and the web page `src/web/`, which enters it through its index. No dependency between modules yet.
