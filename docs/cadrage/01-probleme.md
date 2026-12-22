# 01 — Le problème

> À valider par Grégory. Aucun entretien n'a été mené sur ce point : l'énoncé est une proposition.

## Énoncé

- [hypothèse] Un fan de catch sait reconnaître un bon match, mais n'a pas de jeu court où
  construire lui-même cette dramaturgie. Les jeux de combat lui font gagner un match ; les jeux de
  gestion lui font diriger une fédération pendant des heures.
- [hypothèse] Ce qui change pour lui : en quelques minutes, il écrit un match, le voit se
  dérouler, comprend pourquoi la foule a réagi, et recommence pour faire mieux.
- [dit 2026-12-22] Il s'agit d'un projet plaisir. Ce n'est pas un manque avéré du marché.

## Parcours principal

1. Le joueur choisit un contrat : vainqueur, façon de finir, nombre de temps, cartes disponibles.
2. Il remplit les temps un par un. Une action impossible est refusée, avec la raison.
3. Il lance le match. Chaque temps montre l'action, l'état des catcheurs et la ferveur.
4. Contrat manqué : le jeu dit ce qui manque. Contrat rempli : il affiche la ferveur et l'objectif.
5. Il modifie son script et recommence.

## Registre des hypothèses, par risque décroissant

| # | Hypothèse | Type | Preuve actuelle | Comment la tester | Impact × incertitude |
| --- | --- | --- | --- | --- | --- |
| H1 | Écrire un match est amusant plus de dix minutes | Désirabilité | Aucune, personne n'a joué | Faire jouer 3 contrats en texte au frère de Grégory, avant toute interface | Fort × forte |
| H2 | Il y a assez de contrats variés pour ne pas s'épuiser | Désirabilité | Une carte clé différente selon les contrats (02) ; aucun joueur | Mesurer la diversité des solutions, faire jouer | Fort × forte |
| H3 | La difficulté se règle avec les cartes et les seuils | Faisabilité | Vérifié par solveur sur six contrats (02) | Fait ; à confirmer avec un joueur | Fort × moyenne |
| H4 | Le joueur comprend pourquoi la foule réagit | Utilisabilité | Aucune | Lui faire prédire la ferveur du temps suivant | Fort × moyenne |
| H5 | Le jeu tient en six semaines, à 5 à 8 heures par semaine | Viabilité | Aucune, rythme supposé | Jalon 1 jouable en trois semaines au plus | Fort × moyenne |
| H6 | XState convient au moteur | Faisabilité | Vérifié : prototype conforme (02) | Fait | Moyen × faible |
| H7 | Le format n'existe pas déjà tel quel | Désirabilité | Voisins trouvés, pas d'identique (02) | Jouer aux deux plus proches | Faible × moyenne |
| H8 | Des non-fans comprennent le vocabulaire | Utilisabilité | Aucune | Faire jouer un non-fan (le frère de Grégory, s'il ne suit pas le catch) | Moyen × moyenne |

Éthique : aucun catcheur réel, aucune marque, pas de sang. Risque jugé faible.
