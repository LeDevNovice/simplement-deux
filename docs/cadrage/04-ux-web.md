# 04 — Expérience et interface de la version web

Statut : proposition du 23 décembre 2026, à adopter ou corriger par Grégory. Écrite **après** un premier
essai visuel fait trop vite, qui sert ici de point de comparaison (alternative A).
Étiquettes : `[dit]` Grégory, `[source]` lien, `[mesuré]` calculé sur les trois contrats, `[hypothèse]` à vérifier.
Méthode : les cinq plans de J. J. Garrett. Chaque choix doit découler du plan précédent.

## 1. Stratégie

**Ce que veut le joueur.** [dit] « Un casse-tête d'organisation » : réfléchir selon les cartes et le scénario,
comprendre tout le système, trouver la combinaison parfaite. Le catch est « presque juste toile de fond ».
C'est donc un **outil pour réfléchir**, avant d'être un spectacle.

**Ce que veut le projet, mesurable à l'essai avec un nouveau joueur** [hypothèse] :
1. Il explique le but avec ses mots après 2 minutes, sans aide.
2. Il remplit le contrat 1 en moins de 10 minutes.
3. Il **modifie de lui-même un match déjà rempli** pour faire mieux. C'est la mesure principale.

## 2. Ce que montrent tes contrats [mesuré]

| Mesure | Contrat 1 | Contrat 2 | Contrat 3 |
| --- | --- | --- | --- |
| Cartes jouables à chaque temps, en moyenne | 2,2 | 2,1 | 2,2 |
| Maximum de cartes jouables à la fois | 4 | 4 | 4 |
| Matchs remplis qu'on peut varier en changeant **une seule carte** | 14 sur 14 | 137 sur 137 | 194 sur 202 |
| Échanges d'une carte qui laissent la suite permise | 25 % | 22 % | 25 % |
| Quand la suite casse, c'est dès la carte suivante | 96 % | 94 % | 99 % |
| Débuts de 5 temps d'où l'objectif reste possible | 10 % | 51 % | 14 % |

Ce que ça veut dire :
- **La difficulté n'est pas de choisir une carte**, il y en a deux environ. Elle est de voir loin.
- **On progresse en retouchant** : presque tout match rempli a une variante à une carte près. Or le terminal
  et l'essai A **effacent toute la suite** dès qu'on change une carte. C'est leur plus gros défaut.
- **On se condamne sans le savoir** : au contrat 3, 86 % des débuts de 5 temps ne peuvent plus atteindre
  l'objectif, et rien ne le montre.

## 3. Ce que montrent les autres jeux et la recherche

| Constat | Source | Conséquence ici |
| --- | --- | --- |
| Into the Breach montre ce qui va arriver avant qu'on agisse, et sacrifie les idées peu lisibles | [Game Developer](https://gamedeveloper.com/design/-i-into-the-breach-i-dev-on-ui-design-sacrifice-cool-ideas-for-the-sake-of-clarity-every-time-) | L'effet de chaque carte reste affiché avant de la poser |
| Opus Magnum : une première solution facile, puis le plaisir de l'améliorer | [PC Gamer](https://pcgamer.com/perfectly-solving-opus-magnums-puzzles-is-impossible-but-thats-ok) | Remplir vite, puis inviter à retoucher |
| Storyteller : une suite de cases où chaque scène dépend des précédentes | [Wikipédia](https://en.wikipedia.org/wiki/Storyteller_(video_game)) | Le script peut **être** la scène, pas une liste à côté |
| On comprend mieux un déroulé quand on voit et touche chaque étape | [Bret Victor](https://worrydream.com/LearnableProgramming) | Montrer l'état à chaque temps, pas seulement au dernier |
| Les joueurs experts de Tetris manipulent plus, pour calculer moins de tête | [Kirsh et Maglio](https://interactivity.ucsd.edu/articles/Cogsci96/cogsci96.pdf) | Essayer doit être gratuit et immédiat |
| Limiter l'annulation dans Wilderplace a surtout stressé les joueurs | [Electron Dance](https://www.electrondance.com/?p=16930) | Annulation illimitée |
| Tutoriels : jusqu'à 29 % de temps de jeu en plus sur le jeu le plus complexe, sans effet net sur les deux plus simples (45 000 joueurs) | [Andersen et al.](https://grail.cs.washington.edu/wp-content/uploads/2015/08/andersen2012tio.pdf) | Pas de long tutoriel : le contrat 1 enseigne |
| Sur Baba Is You, un tutoriel donne la même compréhension, avec moins d'erreurs (75 joueurs) | [Univ. du Minnesota](https://experts.umn.edu/en/publications/show-or-tell-a-comparison-of-direct-instruction-tutorial-and-lear/) | Aider au bon moment ne gâche pas le plaisir |
| Les effets visuels rendent plus beau, mais n'améliorent le sentiment de compétence que dans certains cas | [Hicks et al.](https://unpaywall.org/10.1145%2F3311350.3347171) | L'animation récompense, elle ne porte pas l'information |
| Rush Hour : des cartes défi numérotées, du débutant à l'expert | [Wikipédia](https://en.wikipedia.org/wiki/Rush_Hour_(puzzle)) | Contrats numérotés, difficulté annoncée |
| Colt Express rend la programmation d'actions accessible en réduisant l'espace de jeu | [Action Queue](https://gamesushi.github.io/quartz/Actions/Action-Queue) | Peu d'éléments, tous visibles |
| Ne pas dépendre du glisser-déposer ; cibles d'au moins 24 px, 44 conseillés | [W3C 2.5.7](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements), [2.5.8](https://www.w3.org/WAI/WCAG22/understanding/target-size-minimum.html) | Toucher pour poser ; le glisser viendra peut-être en plus |
| Wordle : une adresse web, sans compte, et un partage sans dévoiler la solution | [TechCrunch](https://techcrunch.com/?p=2256733), [Northeastern](https://news.northeastern.edu/2022/01/21/what-makes-wordle-so-g-r-e-a-t/) | Partage du score sans le script, plus tard |

## 4. Fonctions

| Fonction | Sert à | Priorité |
| --- | --- | --- |
| Voir l'état des deux catcheurs, la tension et la ferveur **à chaque temps** | Voir loin | Indispensable |
| Changer une carte **sans perdre la suite** | Retoucher (mesure principale) | Indispensable |
| Effet de chaque carte avant de la poser, raison quand elle est bloquée | Comprendre | Indispensable |
| Annuler et rétablir sans limite | Essayer sans peur | Indispensable |
| Bilan, meilleur score, invitation à retoucher | Recommencer | Indispensable |
| Revoir le match en animation | Récompense | Utile |
| « Est-ce encore possible d'ici ? », sur demande, grâce au solveur | Ne pas chercher dans une impasse | À tester |
| Son, compte, classement, niveau du jour, glisser-déposer | Aucun besoin constaté | Écarté |

## 5. Structure : quatre alternatives

- **A. Le ring d'abord** (l'essai) : une grande scène, une frise de noms de cartes, la main.
- **B. La planche** : chaque temps est une case qui montre le ring après l'action. Le script est la scène.
- **C. La table de jeu** : un plateau, des emplacements, des cartes à déplacer comme en vrai.
- **D. La partition** : une ligne par catcheur, une pour la tension, une pour la ferveur, un temps par colonne.

| Critère, du plus au moins important | A | B | C | D |
| --- | --- | --- | --- | --- |
| Voir l'état à chaque temps | − | ++ | − | ++ |
| Retoucher au milieu | − | ++ | + | ++ |
| Comprendre le but sans aide | + | ++ | + | − |
| Voir la tension monter puis retomber | − | + | − | ++ |
| Tenir sur un téléphone (9 temps, 12 au contrat 6) | + | ++ | − | − |
| Donner vie au catch | ++ | ++ | + | − |
| Coût avec 7 lignes de plan | + | + | − | ++ |

Notes de jugement, pas des mesures.

**Recommandation : B, avec la courbe de D.** Une planche de cases, et sous elle la courbe de tension et de
ferveur alignée sur les cases. L'animation du ring ne sert qu'à revoir le match et à marquer les grands
moments. La planche dit aussi ce qu'est le jeu : tu **écris** un match.

**Règle de retouche.** Changer une case rejoue la suite :
- la suite reste permise : elle est gardée, et la différence de ferveur s'affiche ;
- elle casse : les cases à partir du problème passent « à revoir », avec la raison, **sans être effacées**.

Le moteur n'a pas à changer : la page garde la partie valide dans un `Draft` et la suite en attente à côté.

## 6. Disposition

- **Ordinateur** : contrat en haut ; planche sur toute la largeur ; courbe dessous ; en bas, les cartes
  jouables à la case choisie, puis les autres avec leur raison.
- **Téléphone** : planche en 3 colonnes (9 temps tiennent en 3 lignes), cartes jouables fixées en bas, sous
  le pouce. Quatre cartes au maximum, donc elles tiennent toujours.
- **Une case** montre : le numéro, qui agit et quoi, les deux postures, les deux souffles, ce que ça rapporte.

## 7. Apparence : à décider en dernier

Règles seulement : une couleur **et** une forme par catcheur, jamais la couleur seule ; un seul effet fort,
réservé à « Simplement deux ! », au comeback et au compte de trois ; mouvement réduit respecté.
Trois pistes à comparer une fois la disposition validée : planche de BD, affiche de catch ancienne, carnet
de scénariste. L'affiche jaune et rouge de l'essai n'est **pas** retenue d'office.

## 8. Avant d'écrire du code

1. Grégory choisit une disposition sur schémas gris.
2. Maquette grise jouable de B, sans style : contrat 2, retouche comprise.
3. Comparaison avec A sur la même tâche : améliorer un match rempli à 18 pour atteindre 20.
4. Seulement ensuite : trois apparences, puis exigences et plan du jalon 2.

## 9. Limites

- Aucun joueur n'a encore essayé B. Les notes du tableau viennent de l'assistant qui a aussi conçu A.
- Les leçons des autres jeux sont des transpositions. Certaines sources sont des articles, pas des études.
- « À revoir » peut encombrer l'écran si on retouche souvent la première case : à surveiller en maquette.
