# 02 — Recherche ciblée (22 décembre 2026)

## H7 — L'existant

| Jeu | Ce qu'il fait | Différence |
| --- | --- | --- |
| [Storyteller](https://www.pcgamer.com/uk/storyteller-review/) (2023) | Placer des scènes dans des cases pour obtenir une fin donnée | Le cousin le plus proche, sans catch ni score |
| [WrestleSim](https://github.com/Muscles4817/WrestleSim) | Gestion de fédération, **avec un éditeur de match temps par temps** et une note en étoiles | Carrière longue, tirages aléatoires dans le moteur, pas de contrat à résoudre |
| [THE OFFICE](https://theofficewm.itch.io/theofficewm) | Gestion d'une écurie ; le vainqueur est choisi par un autre | Page inaccessible lors de la recherche : contenu des matchs inconnu |

- [source] WrestleSim : README et code lus. Le format « temps par temps » n'est donc pas inédit.
- [hypothèse] La combinaison contrat + aucun hasard + cartes limitées est libre. Rien d'identique
  trouvé, ce qui ne prouve pas que ça n'existe pas.

## H1 et H2 — Le piège connu du genre

- [source] PC Gamer trouve Storyteller inventif, mais trop léger en contenu.
  [GameSpot](https://GameSpot.com/reviews/storyteller-review-tale-as-old-as-time/1900-6418052/)
  le juge vite trop petit pour offrir un défi.
- [source] [The Escapist](https://escapistmagazine.com/?p=139584) regrette des solutions rigides,
  proches du puzzle à pièces, là où il espérait expérimenter.
- [source] Opus Magnum fait l'inverse : une solution grossière vient facilement, et
  [le plaisir est dans l'optimisation](https://pcgamer.com/perfectly-solving-opus-magnums-puzzles-is-impossible-but-thats-ok).
- **Conséquence** : remplir le contrat doit être accessible, faire monter la ferveur doit être dur.

## Les règles du vrai catch

- [source] [Matt Murphy](https://missouriwrestlingrevival.com/2009/12/23/chapter-15-match-structure-by-matt-murphy) :
  le héros brille, le méchant domine, le héros revient, puis vient la fin.
- [source] Même texte : deux faux tombés au plus par soirée ; au-delà, la foule se refroidit.
  Couvrir trop tôt casse l'élan.
- [source] [MVP](https://www.wrestlinginc.com/1999889/aew-mvp-false-finishes-crowd-reaction)
  conseille de protéger son finisher au lieu d'en abuser.
- **Conséquence** : tension accumulée puis libérée, pénalité au troisième faux tombé, finisher qui
  ne rapporte qu'une fois.

## H3 — Difficulté mesurée

[source] Solveur exhaustif sur les règles et les contrats de `03-pitch.md`. « Au hasard » : 20 000
parties de coups autorisés tirés au sort.

| Contrat | Scripts réussis | Objectif | Atteignent l'objectif | Au maximum | Réussite au hasard |
| --- | --- | --- | --- | --- | --- |
| 1 Premier soir | 14 | 13 | 8 | 2 | 2,6 % |
| 2 Le comeback | 137 | 20 | 54 | 2 | 10,6 % |
| 3 Le méchant gagne | 202 | 13 | 29 | 4 | 6,0 % |
| 4 Dans le dos de l'arbitre | 1 210 | 23 | 13 | 1 | 0,7 % |
| 5 Disqualifié | 1 710 | 12 | 43 | 2 | 4,3 % |
| 6 Main event | 3 091 | 31 | 50 | 5 | 3,6 % |

- **Le nombre de cartes est le réglage principal.** Sur une première version du contrat 3, une carte
  de moins par action faisait passer de 183 solutions à 10 : le puzzle rigide reproché à Storyteller.
- **Chaque contrat a sa carte clé.** Sans elle, l'objectif est hors d'atteinte : finisher au 1 (12
  au mieux), comeback au 2 (18), triche au 4 (22), triche, comeback et finisher au 6 (30, 27, 30).
- **Une règle morte a été trouvée et corrigée.** Sans récupération, un troisième faux tombé était
  impossible. Rendre 1 point de souffle au dégagement le rend possible dès le 9e temps.
- **Limite** : ces chiffres mesurent la difficulté, pas le plaisir. La variété (H2)
  est meilleure depuis la relecture critique, mais aucun joueur ne l'a confirmée.

## H6 — XState

- [source] XState 5.33.5 offre des [transitions pures](https://prod.stately.ai/docs/pure-transitions),
  sans acteur ni effet. La v6 est [encore en bêta](https://prod.stately.ai/docs/xstate/v6/xstate-v5-to-v6).
- [source] Prototype : typage strict du template respecté avec `setup().assign` et
  `setup().createStateConfig`. Résultats identiques à un moteur écrit sans XState sur les 58 338
  transitions possibles en 9 temps (même auteur pour les deux, donc preuve partielle).
- **Piège rencontré** : une réaction posée à la racine de la machine est masquée dès qu'une région
  réagit au même événement. Le typage ne le voit pas, et le score restait à zéro. Le calcul doit
  vivre dans sa propre région.
