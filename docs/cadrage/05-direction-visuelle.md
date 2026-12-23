# 05 — Direction visuelle de la version web

> **Remplacé le 23/12/2026** par `06-jeu-en-boite.md` : la planche a été jugée trop froide. Gardé pour l'historique.

Statut : décision proposée le 23 décembre 2026, à adopter par Grégory. Suite de `04-ux-web.md`.
Méthode : skill [Impeccable](https://github.com/pbakaus/impeccable) 4.13.20 (Paul Bakaus), mode « Operate »
(un outil pour réfléchir), plus des mesures sur une maquette jouable.
Étiquettes : `[source]`, `[mesuré]`, `[jugement]`.

## 1. Décision

**La planche chronophotographique.** Chaque temps est une case. Les catcheurs y sont dessinés au trait, avec
la trace de leur mouvement, sur un bleu de cyanotype. La courbe de tension et de ferveur suit les cases.

| Élément | Choix | Raison |
| --- | --- | --- |
| Structure | Une case par temps, courbe alignée | On voit loin et on retouche (04) |
| Figures | Traits et articulations, trace du mouvement | Lisibles en petit, et l'image vient des règles |
| Couleurs | Bleu, blanc, corail | Blanc : le héros et la ferveur. Corail : le méchant et la tension qu'il fait monter |
| Lettres | Sofia Sans, et sa version étroite dans les cases | « Provocation » tient dans une case de téléphone ; chiffres alignés |
| Effet fort | Le mouvement tracé en revoyant le match | Une récompense, jamais une information |

## 2. Pourquoi cet univers

1. **Le catch se lit moment par moment.** Barthes oppose la boxe, une histoire qui se construit, au catch, où
   chaque moment se comprend seul. [source : [Mythologies](https://www.scribd.com/document/720251665/Barthes-WorldOfWrestling)]
   C'est l'argument exact pour une planche de cases.
2. **Des lutteurs ont vraiment été montrés ainsi.** Muybridge publie en 1887 des planches de lutte en cases,
   dont la [planche 348](https://www.nga.gov/collection/art-object-page.166823.html). Ses épreuves de travail
   étaient des [cyanotypes](https://www.si.edu/object/foot-ball:nmah_1848851), d'où le bleu.
3. **Le corps réduit à des traits existe déjà.** Marey habillait ses sujets de noir, avec des lignes et des
   points clairs sur les membres. [source : [Cinémathèque](https://artsandculture.google.com/exhibit/%C3%89tienne-jules-marey/CQJCQF9O786SKg)]
   C'est aussi lui qui a développé la « méthode graphique », le tracé de courbes.

L'univers ne décore pas le jeu : il apporte la case, la figure et la courbe, les trois choses dont le joueur a besoin.

## 3. Ce qui a été écarté

| Piste | Pourquoi non |
| --- | --- |
| Affiche de catch jaune et rouge (premier essai) | Authentique, [une affiche de 1961](https://www.chairish.com/product/35320343/super-gala-de-catch-amiens-original-wrestling-poster-1961) est ainsi. Mais c'est l'évidence du sujet, et Impeccable range ce rendu (aplats saturés, cadres noirs, grosses lettres) dans les clichés de l'IA. Elle n'aide en rien à planifier |
| Retransmission télé des années 60 | **Piste tirée au sort par Impeccable.** Elle donne une ambiance, pas de moyen de montrer neuf temps à la fois |
| Notation chorégraphique | Très juste, le catch est chorégraphié, mais il faut apprendre à la lire |
| Roman-photo | Demande de vraies photos, donc de vraies personnes |
| Feuille de match, carnet de scénariste | Texte et cases à cocher : on perd les postures. Le papier crème est un cliché de l'IA |
| Guignol | Plaisant, mais change le sujet du jeu |

**Écart assumé avec la méthode.** Impeccable tire une direction au sort pour éviter les choix réflexes. Le
tirage donnait la retransmission télé. Elle est écartée pour une raison de fond (elle ne porte pas la tâche),
pas de goût. Le classement des pistes n'avait pas été écrit avant le tirage : c'est une faiblesse.

Deux idées gardées des pistes tirées : la carte d'orientation (le parcours se pose sur le terrain sans
l'effacer) pour la suite « en attente », et la pochette au tracé blanc pour la sobriété des mots.

## 4. Objections, et réponses

| Objection | Réponse |
| --- | --- |
| « Un fond bleu à traits blancs, c'est le cliché du plan d'architecte » | Risque réel. Ni quadrillage, ni cotes, ni police technique ; l'écran reste blanc hors de la planche |
| « C'est froid pour du catch » | Possible. La chaleur doit venir du mouvement et des mots. **À juger par Grégory** |
| « Des bonshommes bâtons, c'est pauvre » | Ils montrent la posture d'un coup d'œil dans 110 px de large. Le premier essai, plus riche, a été classé « clip art de remplissage » par le détecteur |
| « Marey et Muybridge, personne ne connaît » | Pas besoin : rien dans l'écran ne le demande |
| « Tu as noté ta propre idée » | Vrai. D'où les mesures ci-dessous, et le test de rejet du § 6 |

## 5. Vérifications sur la maquette [mesuré]

| Vérification | Premier essai (A) | Planche (B) |
| --- | --- | --- |
| Clics pour retoucher une carte en gardant la suite, en moyenne | 5,2 à 6,0 selon le contrat | **2** |
| Temps du match visibles avec leurs postures | 1 | **tous** |
| Détecteur Impeccable, deux largeurs | aucune faute, dessin classé « clip art de remplissage » | aucune faute, aucun avis |
| Débordement horizontal, de 360 à 1280 px | corrigé | aucun |

- Textes : contraste d'au moins 4,5. Boutons : 44 px de haut au minimum. Texte le plus petit : 13 px.
- Trois formes de daltonisme simulées : le méchant reste très visible (6,5 au minimum), et se distingue aussi
  par un trait double, une tête creuse et des ronds au lieu de carrés.
- Au clavier : flèches et chiffres suffisent pour choisir une case et poser une carte.
- 120 parties et 719 retouches au hasard dans le navigateur : aucune erreur.
- Téléphone de 390 × 844 : planche et choix tiennent ensemble. En 360 × 740, il manque jusqu'à 16 px.
- Défauts trouvés par ces mesures, puis corrigés : contraste de la case choisie, repère du clavier, tête
  coupée au finisher, courbe rétrécie sur téléphone.

**Occasion de rejouer.** 248 matchs remplis sur 353 peuvent rapporter plus en changeant une seule carte.

## 6. Ce qui ferait changer d'avis

Abandonner ou revoir cette direction si, à l'essai :
1. Grégory n'arrive pas à passer de 18 à 20 plus facilement qu'avec A ;
2. il confond deux postures, ou ne voit pas qui agit ;
3. il ne remarque pas que la suite est gardée ;
4. l'écran lui paraît froid au point de ne pas avoir envie de rejouer.

## 7. Limites

- Aucun joueur n'a encore essayé B. Un détecteur propre et de bons contrastes ne prouvent pas que c'est beau
  ni amusant.
- Le nombre de clics ne dit pas si on comprend mieux.
- Pas testé sur un vrai téléphone, ni avec un lecteur d'écran.
- La maquette recopie les règles : le vrai jeu passera par `src/modules/match/index.ts`.
