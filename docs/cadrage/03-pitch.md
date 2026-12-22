# 03 — Pitch : Simplement deux

*Le public croit à un combat. Toi, tu connais déjà le vainqueur : écris le match qui le fera vibrer.*

Statut : proposition du 22 décembre 2026, à adopter ou corriger par Grégory.
Sauf mention contraire, règles et chiffres sont des `[hypothèse]` testées par solveur (02).

## Problème

- [hypothèse] Un fan de catch n'a pas de jeu court où construire la dramaturgie d'un match : on lui
  propose de gagner un combat ou de gérer une fédération (01).
- [source] Le jeu le plus proche dans l'idée, Storyteller, est surtout critiqué pour son manque de
  contenu et de défi (02).

## Appétit

- [dit 2026-12-22] Grégory laisse le choix de la durée, selon le projet.
- [hypothèse] **Six semaines, à raison de 5 à 8 heures par semaine, et 20 lignes de plan au maximum.**
  Le rythme est repris d'un autre de ses projets personnels ; il n'a pas été confirmé pour celui-ci.

| Semaines | Contenu | À la fin |
| --- | --- | --- |
| 1 et 2 | Specs, plan, jalon 1 | Essai avec son frère : on continue ou on arrête |
| 3 et 4 | Jalon 2 | Les six contrats sont jouables |
| 5 | Jalon 3 | Page web |
| 6 | Réserve, puis bilan | On publie ou non |

C'est une limite, pas une estimation. À la fin de la sixième semaine, on livre ce qui marche. En cas
de retard, on coupe dans le jalon 3, jamais dans les contrats. Si le jalon 1 n'est pas jouable au
bout de trois semaines, on s'arrête pour revoir le périmètre.

## Solution

### Le joueur

Il reçoit un **contrat** : un vainqueur, une façon de finir, un nombre exact de temps, des cartes et
un objectif de ferveur. Il place une carte par temps, lance le match, regarde, puis corrige.

- **À la pose** : chaque carte est vérifiée tout de suite. Une action impossible est refusée avec sa
  raison, et rien ne peut être placé après la fin du match.
- **Au lancement** : possible dès que le match est fini ou que tous les temps sont remplis. Un match
  fini trop tôt se joue, mais le contrat est manqué.


- **Contrat rempli** : le match finit comme prévu, exactement au dernier temps.
- **Objectif atteint** : contrat rempli, et ferveur au moins égale à l'objectif.
- **Match parfait** : contrat rempli, avec la ferveur maximale possible.

Un même script donne toujours le même match. Il n'y a aucun hasard.

### Les états

| Élément | États ou valeurs | Départ |
| --- | --- | --- |
| Héros, méchant | debout, sonné, au sol, vaincu | debout |
| Souffle de chacun | 0 à 6 | 6 |
| Arbitre | attentif ; à terre pendant les 3 temps suivants | attentif |
| Tension | 0 à 6, l'envie de voir le héros revenir | 0 |
| Ferveur | 0 ou plus, le score | 0 |

### Les actions

« L'autre » est l'adversaire de celui qui agit. Chaque action prend un temps.

| Action | Possible si | Effet sur l'autre | Méchant | Héros |
| --- | --- | --- | --- | --- |
| Frappe | l'autre est debout | sonné, souffle −1 | tension +1 | ferveur +1 |
| Projection | l'autre est sonné | au sol, souffle −2 | tension +1 | ferveur +2 |
| Provocation | l'autre est sonné ou au sol | se relève | tension +2 | ferveur +1 |
| Finisher | l'autre est sonné | au sol, souffle −3 | tension +1, ferveur +3 (voir finisher) | ferveur +3 (voir finisher) |
| Comeback | l'autre est debout, tension ≥ 3 | sonné, souffle −2 | interdit | ferveur +2 × tension, puis tension à 0 |
| Coup bas | l'autre est debout | voir arbitre | voir arbitre | interdit |
| Percuter l'arbitre | l'arbitre est attentif | aucun | ferveur +1 la première fois du match, −2 ensuite | idem |
| Tombé | l'autre est au sol | voir tombé | voir tombé | voir tombé |

- **Qui peut agir.** Un catcheur au sol ne fait rien. Un catcheur sonné ne peut que frapper ou faire
  un comeback, et cela le remet debout.
- **Finisher.** Les +3 de ferveur ne comptent qu'au premier finisher de **chaque catcheur**. La
  tension +1 du méchant compte à chaque finisher.
- **Coup bas.** Arbitre attentif : le méchant est disqualifié, le héros gagne. Arbitre à terre :
  l'autre est sonné, souffle −2, tension +2.
- **Tombé, arbitre à terre.** Personne ne compte. L'autre se relève, ferveur +1.
- **Tombé, arbitre attentif, souffle à 0.** Compte de trois. Ferveur +4 ; si le héros gagne, on
  ajoute la tension restante.
- **Tombé, arbitre attentif, souffle restant.** Faux tombé : l'autre se relève et reprend 1 souffle.
  Les deux premiers du match rapportent 5 − souffle, compté avant la reprise, jamais moins de 0. À
  partir du troisième, la ferveur baisse de 3.
- **Bornes.** Souffle, tension et ferveur ne sortent jamais de leurs limites.
- **Ordre.** L'état de l'arbitre qui compte est celui du début du temps.

### Exemple complet

Contrat « Le comeback », ferveur finale 22, le maximum :

| Temps | Action | Tension | Ferveur |
| --- | --- | --- | --- |
| 1 | Méchant : frappe | 1 | 0 |
| 2 | Méchant : projection | 2 | 0 |
| 3 | Méchant : provocation | 4 | 0 |
| 4 | Héros : comeback | 0 | 8 |
| 5 | Héros : finisher | 0 | 11 |
| 6 | Héros : tombé, dégagement à deux | 0 | 15 |
| 7 | Héros : frappe | 0 | 16 |
| 8 | Héros : projection | 0 | 18 |
| 9 | Héros : tombé, compte de trois | 0 | 22 |

Autres cas simples :
- Méchant : coup bas au premier temps → le héros gagne par disqualification.
- Méchant : frappe, puis héros : comeback → refusé, la tension est à 1.
- Méchant : percuter l'arbitre, puis coup bas → héros sonné, souffle 4, tension 2, ferveur 1.

### Les six premiers contrats

| # | Nom | Fin imposée | Temps | Objectif | Maximum | Ce qu'il apprend |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Premier soir | le héros gagne par tombé | 7 | 13 | 15 | le finisher et le tombé |
| 2 | Le comeback | le héros gagne par tombé | 9 | 20 | 22 | monter la tension, la libérer |
| 3 | Le méchant gagne | le méchant gagne par tombé | 9 | 13 | 15 | les faux tombés, sans comeback |
| 4 | Dans le dos de l'arbitre | le méchant gagne par tombé | 10 | 23 | 25 | tricher sans être vu |
| 5 | Disqualifié | le héros gagne par disqualification | 9 | 12 | 14 | se faire prendre au bon moment |
| 6 | Main event | le héros gagne par tombé | 12 | 31 | 33 | tout combiner |

Cartes (M méchant, H héros) :

| # | Cartes |
| --- | --- |
| 1 | M : frappe 2, provocation 1. H : frappe 3, projection 3, provocation 2, finisher 1, tombé 3 |
| 2 | M : frappe 3, projection 2, provocation 2, tombé 2. H : frappe 2, projection 2, comeback 2, finisher 2, tombé 3 |
| 3 | M : frappe 4, projection 2, provocation 2, finisher 2, tombé 3. H : frappe 2, projection 2, provocation 2, tombé 2 |
| 4 | M : frappe 2, projection 2, provocation 2, finisher 2, tombé 3, coup bas 3, percuter 2. H : frappe 2, projection 2, comeback 2, tombé 2 |
| 5 | M : frappe 3, projection 2, provocation 2, tombé 2, coup bas 2, percuter 1. H : frappe 3, projection 2, provocation 2, finisher 2, tombé 2 |
| 6 | M : frappe 1, projection 2, provocation 2, finisher 1, tombé 3, coup bas 2, percuter 2. H : frappe 2, projection 2, comeback 3, finisher 3, tombé 3 |

### Les trois jalons

1. **Jouable en texte.** Règles de base, sans arbitre à terre ni coup bas ; contrats 1 à 3 ; action
   impossible refusée avec sa raison ; déroulé temps par temps ; solveur qui prouve chaque contrat
   faisable et chaque maximum juste.
2. **Le match complet.** Arbitre et coup bas ; contrats 4 à 6 ; explication de chaque variation de
   ferveur. *Décision : a-t-on envie d'un septième contrat ?*
3. **À montrer.** Page web, puis progression gardée sur l'appareil, puis partage d'un script par
   lien. *Décision : publier ou non.*

**Arrêt ou suite après le jalon 1**

- [dit 2026-12-22] Le frère de Grégory peut tester avec lui, en vrai.
- [hypothèse] Il joue aux contrats 1 à 3 sans aide. Grégory regarde et note, sans expliquer.
- [hypothèse] **On continue** s'il relance de lui-même un contrat déjà rempli pour faire mieux, et si
  Grégory en a envie aussi. Sinon, on revoit les règles une fois, puis on refait l'essai ou on arrête.
- Son avis compte plus que celui de Grégory, qui connaît déjà les règles et les solutions.
- Limite : un seul testeur, et un proche. C'est un signal, pas une preuve.

**Ordre de coupe si ça déborde** : d'abord le lien partagé, puis la progression sauvegardée. Les
contrats ne se coupent pas.

### Contraintes

- [dit 2026-12-18] XState souhaité. Le moteur reste pur : ni horloge, ni hasard, ni réseau.
- [hypothèse] Site statique : ni serveur, ni compte, ni coût.
- [hypothèse] Jouable au doigt sur téléphone, en français.
- **Zones à risque** : lecture d'un lien partagé, qui est une donnée non fiable ; format de la
  progression sauvegardée, difficile à changer après coup. Les deux portent la version des règles.
- **Décision à prendre avant le moteur** : XState dans le domaine, malgré la règle « pas de
  framework », ou derrière une interface du domaine ?

## Pièges

| Piège | Parade |
| --- | --- |
| Six contrats se finissent vite, comme Storyteller | L'intérêt vient de l'objectif et du match parfait ; ajouter des contrats, pas des écrans |
| Les meilleurs scripts se ressemblent | Pas de comeback dans les contrats 1, 3 et 5 ; retirer une carte clé doit rendre l'objectif inaccessible, et le solveur le vérifie |
| Changer un chiffre fausse les contrats | Le solveur recalcule les maximums à chaque changement |
| Le joueur subit un score opaque | Afficher la cause de chaque point |
| L'animation avale le temps | Jalon 3 seulement : états lisibles, pas de catcheurs animés |
| Le jargon perd les non-fans | Une phrase d'explication par action |

## No-gos

| Pas dans cette version | Ce qui le ferait revenir |
| --- | --- |
| Hasard | Les joueurs trouvent les matchs sans surprise malgré l'optimisation |
| Gestion de fédération, carrière | Aucun : d'autres jeux le font déjà |
| Vrais catcheurs, noms ou marques | Aucun |
| Match par équipes, échelle, cage | Six contrats terminés et l'envie d'en faire d'autres |
| Cordes, sortie du ring, compte de dix | Même condition |
| Éditeur de contrats | Des joueurs demandent à créer les leurs |
| Compte, classement en ligne | Des joueurs réguliers comparent leurs scores |
| Niveau quotidien | Un générateur produit des contrats jugés bons à la main |
| Son et animation des catcheurs | Jeu publié, et retours qui le réclament |

## Rapport du critique

Relecture par un agent neuf, qui n'a vu que le pitch et le registre dans leur **première version**.
Rapport collé tel quel.

> Méthode : seuls les deux textes demandés ont été lus, aucun fichier n'a été écrit. J'ai recodé les règles dans un petit solveur exécuté en mémoire. Avec la lecture « première fois par catcheur », il retrouve les six maximums du pitch (14, 22, 21, 25, 20, 33). L'exemple à 22 et les trois « autres cas simples » sont cohérents avec les règles.
>
> **Constats, du plus grave au moins grave**
>
> 1. **Règle ambiguë : finisher, « ferveur +3 la première fois ».** Par catcheur ou par match ? Contrat 6 : M frappe, M finisher, M provocation, H comeback, H finisher donne 14 de ferveur par catcheur, 11 par match. Le maximum du contrat 6 passe alors de 33 à 32 : un développeur qui code « par match » rend le match parfait impossible.
>
> 2. **Le contrat 1 ne teste pas l'amusement.** Seuls 3 scripts le remplissent, et tous atteignent déjà l'objectif de 12 : « contrat rempli » et « objectif atteint » y sont la même chose. Exemple : H frappe, finisher, tombé, frappe, projection, tombé fait 14 d'emblée, et les cartes du méchant ne servent dans aucun des trois. Or ce contrat ouvre le jalon qui doit trancher H1, l'hypothèse la plus risquée, sans aucune preuve.
>
> 3. **La décision d'arrêt du jalon 1 n'est pas définie.** « Pas amusant en texte, on arrête » ne dit ni qui joue, ni combien de personnes, ni quel signe compte, alors que H1 parle de « plus de dix minutes ». Cas concret : Grégory s'amuse, deux fans décrochent au contrat 2 ; rien ne dit s'il faut arrêter.
>
> 4. **Règle ambiguë : script impossible ou terminé trop tôt.** Le joueur « lance, regarde, puis corrige », mais le jalon 1 parle d'un « script refusé avec sa raison ». Contrat 2, M frappe puis H comeback : un développeur refuse tout avant le lancement, l'autre joue le temps 1 et s'arrête au temps 2. Contrat 5, coup bas au temps 1 suivi de huit cartes : script refusé, ou match joué et perdu par disqualification au temps 1 ?
>
> 5. **L'arbitre, cœur du jalon 2, est facultatif là où il devrait être indispensable.** Le contrat 4, « Dans le dos de l'arbitre », atteint 22 pour un objectif de 20 sans percuter ni coup bas : H frappe, M frappe, M finisher, M provocation, H comeback, H projection, H tombé, M frappe, M finisher, M tombé. Le contrat 6 atteint même son maximum de 33 sans ces deux cartes.
>
> 6. **La variété (H2) n'est pas prouvée, et les chiffres vont contre elle.** Sans comeback, les objectifs des contrats 3, 4 et 5 sont hors d'atteinte (15 pour 17, 17 pour 20, 12 pour 16) : la recette « monter la tension, comeback » y est obligatoire. La comparaison des solutions n'arrive pourtant qu'au jalon 2, après la décision « est-ce amusant ? ».
>
> 7. **L'appétit n'est pas un appétit, et sa règle de coupe contredit la parade principale.** Le nombre de semaines manque, donc H5 ne peut pas être évaluée. En cas de débordement « on coupe du contenu », mais la parade à « six contrats se finissent vite » est d'« ajouter des contrats » : si le jalon 2 déborde, on livre quatre contrats, soit le défaut reproché à Storyteller.
>
> 8. **Le jalon 3 est le plus chargé et le moins cadré.** Une ligne regroupe page web, jeu au doigt, sauvegarde et lien partagé, dont deux « zones à risque » sans parade ni ordre de coupe. Cas concret : un lien partagé avant une retouche de chiffres annonce 33, le jeu en calcule 32 ; rien ne prévoit de version des règles.
>
> 9. **Règle ambiguë : finisher du méchant, « tension +1, ferveur +3 la première fois ».** « La première fois » limite-t-elle aussi la tension ? Avec les cartes du contrat 3 : M frappe, finisher, tombé, frappe, finisher, provocation, puis H comeback donne 18 de ferveur si la tension monte à chaque finisher, 16 sinon. Les six maximums ne changent pas, donc le solveur ne signalerait pas l'erreur.
>
> 10. **Le solveur arrive un jalon trop tard.** Il est livré au jalon 2, mais le jalon 1 contient déjà trois contrats avec objectif et maximum, et la parade « le solveur recalcule à chaque changement » le suppose présent. Si l'on retouche un chiffre après les premiers essais, ce qui est le but du jalon 1, les maximums affichés peuvent devenir faux sans alerte.
>
> **REFAÇONNER** : le modèle de règles est jouable et ses maximums se vérifient, mais il faut lever les trois ambiguïtés, donner un nombre de semaines et un critère d'arrêt, avancer le solveur au jalon 1 et revoir les contrats 1 et 4 avant d'écrire les specs.

### Ce qui a changé ensuite

| Constat | Réponse |
| --- | --- |
| 1, 9 | Règle du finisher précisée : par catcheur pour la ferveur, à chaque fois pour la tension |
| 2 | Contrat 1 refait : 14 solutions, dont 8 atteignent l'objectif |
| 3 | Critère d'arrêt fixé autour d'un essai avec le frère de Grégory |
| 4 | Vérification à la pose, et match fini trop tôt défini |
| 5 | Objectifs relevés : les contrats 4 et 6 exigent la triche |
| 6 | Pas de comeback dans les contrats 1, 3 et 5. H2 reste ouverte tant que personne n'a joué |
| 7 | Ordre de coupe fixé, appétit de six semaines |
| 8 | Jalon 3 ordonné, version des règles dans le lien et la sauvegarde |
| 10 | Solveur avancé au jalon 1 |

La version refaçonnée n'a pas été relue par un second critique.
