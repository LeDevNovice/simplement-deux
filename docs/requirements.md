# Requirements (human-owned)

One testable rule per id, in the product's words. Ids are never reused or renumbered. Every id cited
by a finished plan line must be named by at least one test (`scripts/harness/requirements-check.mjs`).

> Milestones 1 and 2. Tables cited as §x.y live in `docs/specs/product.md` §2.
> Acceptance cases: `docs/specs/product.md` §4.

## Contracts

- **REQ-01** The game shall offer the contracts "Premier soir", "Le comeback" and "La loi du plus fort"
  with the finish, beats, target, maximum and hand of §2.5. (source: 03-pitch.md §Les six premiers contrats; jalon 1)
- **REQ-02** When the player picks a contract, the game shall show its winner, finish, beats, hand
  and target. (source: 03-pitch.md §Le joueur; 01-probleme.md §Parcours principal, 1)
- **REQ-03** When the player picks a contract, the game shall start an empty script from the match
  state of §2.1. (source: 03-pitch.md §Les états)

## Script

- **REQ-04** When the player places a card, the game shall check it against the match state reached
  by the cards already placed. (source: 03-pitch.md §Le joueur, « À la pose »)
- **REQ-05** If the condition of the card's move in §2.3 does not hold, then the game shall refuse
  the card with that condition as the reason. (source: 03-pitch.md §Le joueur, « À la pose »; §Les actions)
- **REQ-06** If the acting wrestler is down, then the game shall refuse the card with the reason that
  the wrestler is down. (source: 03-pitch.md §Les actions, « Qui peut agir »)
- **REQ-07** If the acting wrestler is dazed and the card's move is neither strike nor comeback, then
  the game shall refuse the card with the reason that a dazed wrestler can only strike or make a
  comeback. (source: 03-pitch.md §Les actions, « Qui peut agir »)
- **REQ-08** If the hand holds no copy left of the card, then the game shall refuse the card with the
  reason that none is left. (source: 03-pitch.md §Le joueur; 02-recherche.md §H3, cartes limitées)
- **REQ-09** While the match is over, the game shall refuse any card with the reason that the match
  is over. (source: 03-pitch.md §Le joueur, « rien ne peut être placé après la fin du match »)
- **REQ-10** While every beat of the script is filled, the game shall refuse any card with the reason
  that every beat is filled. (source: 03-pitch.md §Le joueur, « un nombre exact de temps »)
- **REQ-11** When the player takes back the script to a beat, the game shall restore the script, the
  hand and the match state as they were before that beat; without a beat, the last card is taken back.
  (source: conversation 2026-12-22; review of 2026-12-22)
- **REQ-12** If the player runs the match while it is not over and a beat is empty, then the game
  shall refuse the run with the reason that beats are empty. (source: 03-pitch.md §Le joueur, « Au lancement »)

- **REQ-42** When a card breaks more than one rule, the game shall give the reason of the first
  rule broken in this order: REQ-09, REQ-10, REQ-06, REQ-07, REQ-08, REQ-05; within REQ-05, the opponent before the tension. (source: review of 2026-12-22)
- **REQ-43** If the player takes back a card while the script is empty, then the game shall refuse
  with the reason that the script is empty. (source: review of 2026-12-22)
- **REQ-44** While the player builds a script, the game shall show each wrestler's condition and
  stamina, and the tension. (source: review of 2026-12-22; copies left moved to REQ-51, trial of 2026-12-23)
- **REQ-45** While the player builds a script, the game shall show the fervour beside the target.
  (source: trial of 2026-12-23, which reverses the review of 2026-12-22: with the fervour hidden, the
  player could not tell what an action does, nor what the goal is)
- **REQ-46** When the player asks for help while building a script, the game shall show one sentence
  for each move of the hand, with its condition and its effect. (source: 03-pitch.md §Pièges, « Le
  jargon perd les non-fans »; trial of 2026-12-23)
- **REQ-47** If the player types something the game does not understand, then the game shall say so
  with the list of commands. (source: review of 2026-12-22)
- **REQ-49** When the game starts, the game shall explain the player's role, the goal, and what
  stamina, tension, the comeback and fervour are. (source: trial of 2026-12-23)
- **REQ-50** When the player picks a contract, the game shall show its hint. (source: trial of 2026-12-23)
- **REQ-51** While the player builds a script, the game shall list every card it would accept, and no
  other, each with a number, the copies left, and its effect on the opponent, the tension and the
  fervour. (source: trial of 2026-12-23)
- **REQ-52** When the player types the number of a listed card, the game shall place that card.
  (source: trial of 2026-12-23)
- **REQ-53** When a card is placed, the game shall say in one sentence what happens in the ring and how
  the tension and the fervour change. (source: trial of 2026-12-23)
- **REQ-54** When the player asks for the example, the game shall play the commented match of
  design.md › Example. (source: trial of 2026-12-23)
- **REQ-55** If no card can be placed while the match is not over and a beat is empty, then the game
  shall say so and suggest taking cards back. (source: trial of 2026-12-23)

## Moves

- **REQ-13** When a dazed wrestler strikes or makes a comeback, the game shall make that wrestler
  standing. (source: 03-pitch.md §Les actions, « Qui peut agir »)
- **REQ-14** When a wrestler strikes, the game shall make the opponent dazed with 1 stamina less.
  (source: 03-pitch.md §Les actions)
- **REQ-15** When a wrestler slams, the game shall make the opponent down with 2 stamina less.
  (source: 03-pitch.md §Les actions)
- **REQ-16** When a wrestler taunts, the game shall make the opponent standing. (source: 03-pitch.md §Les actions)
- **REQ-17** When a wrestler makes a finisher, the game shall make the opponent down with 3 stamina
  less. (source: 03-pitch.md §Les actions)
- **REQ-18** When the hero makes a comeback, the game shall make the opponent dazed with 2 stamina
  less. (source: 03-pitch.md §Les actions)
- **REQ-19** When the villain strikes, slams, taunts or makes a finisher, the game shall raise the
  tension by the villain's amount in §2.3. (source: 03-pitch.md §Les actions, « Finisher »)
- **REQ-20** When the hero strikes, slams or taunts, the game shall raise the fervour by the hero's
  amount in §2.3. (source: 03-pitch.md §Les actions)
- **REQ-21** When a wrestler makes their first finisher of the match, the game shall raise the
  fervour by 3. (source: 03-pitch.md §Les actions, « Finisher »)
- **REQ-22** When the hero makes a comeback, the game shall raise the fervour by twice the tension.
  (source: 03-pitch.md §Les actions)
- **REQ-23** When the hero makes a comeback, the game shall set the tension to 0 after the fervour
  is raised. (source: 03-pitch.md §Les actions)

## Pins

- **REQ-24** When a wrestler pins an opponent whose stamina is 0, the game shall end the match with
  that wrestler winning by pinfall. (source: 03-pitch.md §Les actions, « Tombé, arbitre attentif, souffle à 0 »)
- **REQ-25** When a pin ends the match, the game shall raise the fervour by 4. (source: same)
- **REQ-26** When the hero wins by pinfall, the game shall add the remaining tension to the fervour.
  (source: same)
- **REQ-27** When a wrestler pins an opponent whose stamina is above 0, the game shall make the
  opponent standing with 1 stamina more. (source: 03-pitch.md §Les actions, « souffle restant »)
- **REQ-28** When the first or second near fall of the match happens, the game shall raise the
  fervour by 5 minus the opponent's stamina before the regain.
  (source: same)
- **REQ-29** When the third or a later near fall of the match happens, the game shall lower the
  fervour by 3. (source: same)
- **REQ-30** The game shall keep stamina between 0 and 6, tension between 0 and 6, and fervour at 0
  or above. (source: 03-pitch.md §Les actions, « Bornes »)

## Run and outcome

- **REQ-31** When the player runs the match, the game shall show for each beat the move, each
  wrestler's condition and stamina, the tension and the fervour. (source: 01-probleme.md §Parcours principal, 3; stamina and tension
  added, review of 2026-12-22)
- **REQ-32** The game shall play the same match from the same script. (source: 03-pitch.md §Le joueur, « aucun hasard »)
- **REQ-33** When the match ends with the contract's winner and finish at its last beat, the game
  shall declare the contract fulfilled. (source: 03-pitch.md §Le joueur)
- **REQ-34** If a run does not fulfil the contract, then the game shall say every part of the contract
  that is missing: the winner, the last beat, or an end to the match. (source: 01-probleme.md §Parcours principal, 4)
- **REQ-35** When the contract is fulfilled, the game shall show the fervour beside the target
  and the maximum. (source: 01-probleme.md §Parcours principal, 4; review of 2026-12-22: the player
  must know there is better to find)
- **REQ-36** When the contract is fulfilled with a fervour at least equal to the target, the game
  shall declare the target reached. (source: 03-pitch.md §Le joueur)
- **REQ-37** When the contract is fulfilled with the contract's maximum fervour, the game shall
  declare a perfect match. (source: 03-pitch.md §Le joueur)
- **REQ-38** When a run is over, the game shall keep the script for the player to change.
  (source: 01-probleme.md §Parcours principal, 5)

- **REQ-48** When a near fall happens, on a card placed or during a run, the game shall show
  « Simplement deux ! ». (source: 00-capture.md, the origin of the name; trial of 2026-12-23)
- **REQ-56** When the card placed ends the match or fills the last beat, the game shall show the
  outcome of the match without being asked. (source: trial of 2026-12-23)
- **REQ-57** When the game shows an outcome, it shall name the beat that raised the fervour the most,
  the earliest one if several are equal, and nothing if none did. (source: trial of 2026-12-23)

## Solver

- **REQ-39** The solver shall find at least one script that fulfils each contract. (source:
  03-pitch.md §Les trois jalons, 1)
- **REQ-40** The solver shall find for each contract a maximum fervour equal to the contract's
  maximum. (source: 03-pitch.md §Les trois jalons, 1; §Pièges, « Changer un chiffre »)
- **REQ-41** The solver shall find the target of each contract out of reach without its key card
  of §2.5. (source: 03-pitch.md §Pièges, « Les meilleurs scripts se ressemblent »; 02-recherche.md §H3)

## Web page (milestone 2)

The page plays the same match as the terminal. REQ-31, REQ-34 to REQ-37, REQ-44 to REQ-46, REQ-48 to REQ-50, REQ-53
and REQ-55 to REQ-57 hold there too, with the wording and the look of design.md › Web page. REQ-12, REQ-43, REQ-47,
REQ-51, REQ-52 and REQ-54 are for the terminal only. (source: 06-jeu-en-boite.md; conversation of 2026-12-23)

### Box and contracts

- **REQ-58** When the page opens, the game shall show the closed box with its name, its promise and the
  button that opens it, and nothing to play yet. (source: 06-jeu-en-boite.md §Ce qui est décidé, 1)
- **REQ-59** When the player opens the box, the game shall show "Premier soir" with an empty board, its
  whole hand and the three contracts to choose from. (source: 06-jeu-en-boite.md §Ce qui est décidé, 1)
- **REQ-60** When the player picks a contract on the page, the game shall show its winner, last beat, target,
  maximum, hint, whole hand and an empty board. (source: 06-jeu-en-boite.md §Ce qui est décidé, 2 and 4)

### Board

- **REQ-61** When the player lays a card on a beat that already holds one, the game shall replace that card
  only and keep the cards of every other beat. (source: 06-jeu-en-boite.md §Ce qui est décidé, 7)
- **REQ-62** When a card is replaced, the game shall check the kept cards in order with the rules of
  REQ-05 to REQ-10: the accepted ones stay in the match; the first refused one and all those after it are
  to mend, and do not count in the match. (source: 06-jeu-en-boite.md §Ce qui est décidé, 7)
- **REQ-63** If the player lays a card on a beat after the first beat that is empty or to mend, then the game shall
  refuse it with the reason that an earlier beat comes first. (source: 04-ux-web.md; hypothesis)
- **REQ-64** While cards are to mend, the game shall show the first one as blocked and the others as waiting, at
  their beat, and say why the first one is refused; when the match is already over, it shall show them all as left over.
  (source: trial of 2026-12-23 after M2.5, which found four askew cards with a "?" hard to understand; replaces
  06-jeu-en-boite.md §Ce qui est décidé, 7)
- **REQ-65** The game shall raise in the hand every card it would accept at the chosen beat, and no other.
  (source: 06-jeu-en-boite.md §Ce qui est décidé, 3)
- **REQ-66** When the player taps a card of the hand that is not raised, the game shall say why, with the
  reason of REQ-42, and leave the board unchanged. (source: 06-jeu-en-boite.md §Ce qui est décidé, 3)
- **REQ-67** The game shall choose by itself the first beat that is empty or to mend; the player may
  choose any earlier beat instead. (source: 04-ux-web.md; hypothesis)
- **REQ-68** The game shall show each card of the match at its beat, with the wrestler, the move, the
  stamina of both wrestlers after that beat and the fervour that the beat brought. (source: 06-jeu-en-boite.md §Ce qui est décidé, 2 and 5)
- **REQ-69** The game shall show the fervour as a pawn on a track that marks the target and the maximum, and the
  tension as flames out of six. (source: 06-jeu-en-boite.md §Ce qui est décidé, 4 and 5)
- **REQ-70** When the player undoes, the game shall bring back the board as it was before the last card
  laid or the last clearing, as many times as there are changes since the contract was picked.
  (source: 04-ux-web.md; hypothesis)
- **REQ-71** When the player clears the board, the game shall give back an empty board for the same
  contract. (source: maquette of 2026-12-23)
- **REQ-72** When a match that ends leaves cards to mend after it, the game shall show the outcome of the match that ended.
  (source: REQ-34 and REQ-62 combined; hypothesis)

- **REQ-82** The game shall write on each pile of the hand how many copies are left when there is more than one,
  counting the cards before the chosen beat. (source: screenshots of M2.3, 2026-12-23: the thickness of a pile does not
  tell three copies from two; hypothesis)

### Around the match

- **REQ-73** When the player asks to see the match again, the game shall go through it beat by beat,
  with the pawn and the host's sentence of each beat; any other action stops it. (source: maquette of 2026-12-23)
- **REQ-74** When a contract is fulfilled, the game shall keep its highest fervour on this device and show it
  beside the contract, also after the page is opened again. (source: 03-pitch.md §Les trois jalons, 3, reduced to the best fervour)
- **REQ-75** If the device refuses to store, or gives back something unreadable, then the game shall be
  played without records and without an error. (source: hypothesis)
- **REQ-76** When the player opens the rulebook, the game shall show the role, the goal, what stamina,
  tension and fervour are, how to mend a match, and one sentence for each move of the hand, without changing
  the board. (source: trial of 2026-12-23, REQ-49 and REQ-46 on the page)
- **REQ-77** While the sound is on, the game shall play a sound when a card is laid, when a card is refused and when a match
  ends; when the player turns it off, it shall play none. (source: 06-jeu-en-boite.md; hypothesis)

### For every player

- **REQ-78** While the player builds a match, the game shall show the goal, the tension, the track, the
  whole board and the whole hand without scrolling, on 1280 × 800 and on 390 × 740 (CSS pixels), and never scroll sideways from
  360 wide. (source: 06-jeu-en-boite.md §Reste à vérifier)
- **REQ-79** The game shall let the player do everything with the keyboard alone, with the focus always
  visible, and give each card a name that says its wrestler, its move and its beat. (source: 05-direction-visuelle.md; hypothesis)
- **REQ-80** Where the device asks for less motion, the game shall move nothing. (source: 05-direction-visuelle.md)
- **REQ-81** The page shall ask nothing of any other site: no font, no tracker, no image from elsewhere.
  (source: technical.md §1.2, no server and no cost)
