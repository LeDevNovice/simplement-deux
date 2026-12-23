# Product specification

> Milestone 1, "playable in text", then milestone 2, "the boxed game in a browser" (2026-12-23). Drafted with skill `draft-specs`, reviewed on 2026-12-22.
> Sources: `docs/cadrage/` (cited by file and section) and the conversation of 2026-12-22.
> On-screen words are French (see `CONTEXT.md`); this file uses the English glossary terms.

## 1. Problem and people

- A wrestling fan can tell a good match from a bad one, but has no short game in which to build that
  drama: fighting games make you win a match, management games make you run a promotion for hours
  (source: docs/cadrage/01-probleme.md §Énoncé, hypothesis).
- What changes for them: in a few minutes they write a match, watch it unfold, see why the crowd
  reacted, and start again to do better (source: 01-probleme.md §Énoncé, hypothesis).
- It is a project for pleasure, not a proven gap in the market (source: 01-probleme.md §Énoncé).
- People for milestone 1: Grégory. His brother is not available, so the trial with a player who does
  not know the game is postponed to the first version that can be shared (source: conversation of
  2026-12-23, which replaces 03-pitch.md §Arrêt ou suite après le jalon 1).
- Milestone 1 decides whether to go on: Grégory plays contracts 1 to 3 again on another day than the
  day they were finished. Go on if he replays a contract already fulfilled to do better, and wants to go
  on. Otherwise, rework the rules once, then play again or stop. He designed the game: this shows
  that he enjoys it, not that a new player understands it. That stays an open assumption, to be tested
  before any milestone that follows the first shareable version (source: conversation of 2026-12-23).
- Milestone 2 asks whether a new player gets in: someone who does not know the game opens the box and plays "Premier soir" alone,
  without help. Go on if they fulfil it, and play again to do better or take the next contract. Otherwise, rework the
  page once (source: conversation of 2026-12-23; the threshold is a hypothesis).
- The page comes before the referee and contracts 4 to 6, unlike 03-pitch.md §Les trois jalons: Grégory found the
  terminal raw and the boxed game inviting (source: conversation of 2026-12-23; 06-jeu-en-boite.md).
- The puzzle: the winner is decided in advance; the player scripts the match that gets that result
  and makes the crowd roar. Fulfilling a contract should be easy; raising the fervour should be hard
  (source: 03-pitch.md §Solution; 02-recherche.md §H1 et H2).

## 2. Rules

Numbered, testable rules: `../requirements.md`. This section holds the reference tables they cite.
Every number below is a hypothesis checked by a solver (source: 03-pitch.md, preamble; 02-recherche.md §H3).
Milestone 1 has no referee bump and no low blow: the referee always watches
(source: 03-pitch.md §Les trois jalons, 1).

### 2.1 Match state at the start of a script

| Element | Values | Start |
| --- | --- | --- |
| Hero, villain: condition | standing, dazed, down, defeated | standing |
| Stamina of each | 0 to 6 | 6 |
| Referee | watching | watching |
| Tension | 0 to 6, the urge to see the hero come back | 0 |
| Fervour | 0 or more, the score | 0 |

(source: 03-pitch.md §Les états)

### 2.2 Who may act

A down wrestler cannot act. A dazed wrestler can only strike or make a comeback, and doing so makes
them standing again (source: 03-pitch.md §Les actions, « Qui peut agir »).

### 2.3 Moves

"The opponent" is the opponent of the wrestler who acts. Each move takes one beat.

| Move | Condition | Effect on the opponent | Villain scores | Hero scores |
| --- | --- | --- | --- | --- |
| Strike | opponent standing | dazed, stamina −1 | tension +1 | fervour +1 |
| Slam | opponent dazed | down, stamina −2 | tension +1 | fervour +2 |
| Taunt | opponent dazed or down | standing | tension +2 | fervour +1 |
| Finisher | opponent dazed | down, stamina −3 | tension +1 each time; fervour +3 at the villain's first finisher only | fervour +3 at the hero's first finisher only |
| Comeback | hero only; opponent standing; tension ≥ 3 | dazed, stamina −2 | — | fervour + 2 × tension, then tension 0 |
| Pin | opponent down | see 2.4 | see 2.4 | see 2.4 |

(source: 03-pitch.md §Les actions, table and « Finisher »)

### 2.4 Pin, referee watching

- Opponent's stamina 0: three count. The match ends, the opponent is defeated, the pinner wins by
  pinfall. Fervour +4; if the hero wins, the remaining tension is added too.
- Opponent's stamina above 0: near fall. The opponent stands up and regains 1 stamina. The first two
  near falls of the match add 5 − stamina (counted before the regain; a down wrestler has 3 at most,
  so this adds 2 at least). From the
  third one on, fervour drops by 3.
- Stamina, tension and fervour never leave their bounds.

(source: 03-pitch.md §Les actions, « Tombé » and « Bornes »)

### 2.5 Contracts of milestone 1

| # | Name (on screen) | Required finish | Beats | Target | Maximum | Teaches |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Premier soir | hero wins by pinfall | 7 | 13 | 15 | the finisher and the pin |
| 2 | Le comeback | hero wins by pinfall | 9 | 20 | 22 | building tension, releasing it |
| 3 | La loi du plus fort | villain wins by pinfall | 9 | 13 | 15 | near falls, without a comeback |

Hand (V villain, H hero; number of copies of each card):

| # | Hand |
| --- | --- |
| 1 | V: strike 2, taunt 1. H: strike 3, slam 3, taunt 2, finisher 1, pin 3 |
| 2 | V: strike 3, slam 2, taunt 2, pin 2. H: strike 2, slam 2, comeback 2, finisher 2, pin 3 |
| 3 | V: strike 4, slam 2, finisher 2, taunt 2, pin 3. H: strike 2, slam 2, taunt 2, pin 2 |

Key cards: without the hero's finisher, contract 1 peaks at 12; without the comeback, contract 2
peaks at 18 (source: 02-recherche.md §H3, « Chaque contrat a sa carte clé »); without the villain's
finisher, contract 3 peaks at 9 (source: review of 2026-12-22, two independent solvers).

(source: 03-pitch.md §Les six premiers contrats)

### 2.6 Outcome

- **Contract fulfilled**: the match ends with the required winner and finish, exactly at the last beat.
- **Target reached**: contract fulfilled, and fervour at least equal to the target.
- **Perfect match**: contract fulfilled, with the contract's maximum fervour.
- **Contract failed**: anything else; a match that ends too early is played, but fails.
- The same script always gives the same match. There is no randomness.

(source: 03-pitch.md §Le joueur)

## 3. Journeys

### J1 — Script and run a contract (source: 01-probleme.md §Parcours principal; 03-pitch.md §Le joueur)

0. The game explains the player's role, the goal and the four words to know, and offers a commented
   example match (source: trial of 2026-12-23).
1. The player picks a contract among the three. The game shows its winner, finish, number of beats,
   hand, target and hint.
2. The player places one card per beat: a wrestler and a move. Each card is checked at once against
   the match state the earlier cards lead to.
   - Impossible move, wrestler unable to act, or no copy left in the hand: the card is refused, with
     the reason. The script does not change.
   - Match already over, or every beat filled: any further card is refused, with the reason.
   - After each card, the game says in one sentence what happened and what it did to the crowd, then
     shows both wrestlers' condition and stamina, the tension, and the fervour beside the target.
   - The game lists the cards that can be placed now, numbered, each with its effect. The player types
     the number, or the wrestler and the move (source: trial of 2026-12-23).
   - No card can be placed any more: the game says so and suggests taking cards back.
   - Anything the game does not understand: it says so and lists the commands.
3. The player may take back the last card, or every card from a chosen beat; the script, hand and
   match state return to what they were before it (source: conversation and review of 2026-12-22).
4. Once the match is over or every beat is filled, the game shows the outcome (step 6) by itself. The
   player may also run the match to see it again from the start; before that, the run is refused, with
   the reason.
5. During a run, beat by beat, the game shows the move, each wrestler's condition and stamina, the tension and the
   fervour.
6. Contract failed: the game says everything that is missing. Contract fulfilled: it shows the
   fervour beside the target and the maximum, and says whether the target is reached and whether the match is perfect. Both name the beat that raised the
   fervour the most.
7. The script is kept; the player changes it and runs again.

Empty state: a freshly picked contract has an empty script; running it is refused (step 4).

### J2 — Play the boxed game in a browser (source: 06-jeu-en-boite.md)

1. The page shows the closed box. The player opens it and finds "Premier soir": an empty board, a full hand,
   the host's first sentence.
2. The cards that can be played are raised. The player taps one: it lands on the chosen beat, the pawn moves, the host
   says what happened. A card that cannot be played says why.
3. The player taps a beat to change its card. The cards after it stay on the board; the first that no longer
   follows is blocked, the next ones wait, and the host says why.
4. When the match is over or every beat is filled, the host gives the outcome and invites the player to do better: see the match
   again, clear the board, or take the next contract.
5. The best fervour of each contract stays beside its name.

Errors: no card can be played at the chosen beat: the host suggests an earlier beat. Storage refused: the
game goes on without records.

## 4. Acceptance cases

Values computed with the rules of §2 and checked against the cadrage's figures (02-recherche.md §H3).
"V:" and "H:" name the acting wrestler.

### Contracts and starting state

- **AC-01** (REQ-01) Given the game, when the player lists the contracts, then they see "Premier soir"
  (7 beats, target 13), "Le comeback" (9 beats, target 20), "La loi du plus fort" (9 beats, target 13).
- **AC-02** (REQ-02) Given the list, when the player picks "Premier soir", then the game shows
  winner hero, finish pinfall, 7 beats, target 13, and the hand of §2.5 row 1.
- **AC-03** (REQ-03) Given "Le comeback" just picked, then both wrestlers are standing with stamina 6,
  the referee is watching, tension is 0, fervour is 0, and the script is empty.

### Placing cards

- **AC-04** (REQ-04, REQ-05) Given "Le comeback" with V: strike placed (tension 1), when the player
  places H: comeback, then it is refused because the tension is below 3.
- **AC-05** (REQ-05) Given an empty script on "Premier soir", when the player places H: pin, then it is
  refused because the villain is not down.
- **AC-06** (REQ-07, REQ-42) Given V: strike placed (hero dazed, villain standing), when the player
  places H: slam, then it is refused because a dazed wrestler can only strike or make a comeback
  (the unmet slam condition is not the reason given).
- **AC-07** (REQ-06) Given V: strike, V: slam placed (hero down, stamina 3), when the player places
  H: strike, then it is refused because the hero is down.
- **AC-08** (REQ-08) Given "Premier soir" with H: strike, H: finisher, H: taunt, H: strike placed,
  when the player places H: finisher, then it is refused because no hero finisher is left.
- **AC-09** (REQ-09) Given "Premier soir" with H: strike, H: finisher, H: pin, H: strike, H: slam,
  H: pin placed (three count at beat 6), when the player places any card, then it is refused because
  the match is over.
- **AC-10** (REQ-10) Given "Premier soir" with H: strike, H: slam, H: pin, H: strike, H: slam, H: pin,
  H: strike placed (7 beats, villain dazed at stamina 1, no end), when the player places any
  card, then it is refused because every beat is filled.
- **AC-11** (REQ-11) Given "Le comeback" with V: strike, V: slam placed, when the player takes back the last card, then
  the script holds V: strike only, the villain has 2 slams left again, and the hero is dazed with
  stamina 5.
- **AC-35** (REQ-11) Given the AC-17 script on "Le comeback" with its comeback placed (4 cards), when the
  player takes back the script to beat 2, then the script holds V: strike only, the hand has 2
  villain slams, 2 villain taunts and 2 hero comebacks left, and the tension is 1.
- **AC-36** (REQ-44, REQ-45) Given "Le comeback" with V: strike, V: slam placed, then the game shows
  hero down stamina 3, villain standing stamina 6, tension 2, villain slam 1 left, and fervour 0 beside target 20.
- **AC-37** (REQ-46) Given "Premier soir" picked, when the player asks for help, then the game shows one
  sentence each for strike, slam, taunt, finisher and pin, and none for comeback, which is not in the
  hand.
- **AC-42** (REQ-49) Given the game just started, then the player reads their role, the goal, and what
  stamina, tension, the comeback and fervour are, before the list of contracts.
- **AC-43** (REQ-50) Given the list, when the player picks "Le comeback", then the game shows the hint of
  design.md › Hints for that contract, and no other.
- **AC-44** (REQ-51) Given "Le comeback" with V: strike, V: slam, V: taunt placed (tension 4), then the
  game lists exactly three cards: 1. V: strike, 2 left; 2. H: strike, 2 left; 3. H: comeback, 2 left,
  villain dazed, stamina −2, tension −4, fervour +8.
- **AC-45** (REQ-52) Given the list of AC-44, when the player types 3, then H: comeback is placed; when
  the player types 4 instead, then nothing is placed.
- **AC-46** (REQ-51) Given "Premier soir" with V: strike placed, then the game lists exactly two cards:
  1. V: taunt, 1 left; 2. H: strike, 3 left.
- **AC-47** (REQ-55) Given "Premier soir" with H: strike, V: strike, H: strike, V: strike, H: strike,
  H: taunt placed (6 beats, both standing, no strike left), then no card is listed, the game says that
  nothing can be placed and suggests taking cards back.
- **AC-48** (REQ-53) Given "Le comeback" with V: strike, V: slam, V: taunt placed, when the player places
  H: comeback, then the sentence says that 4 of tension turn into 8 of fervour.
- **AC-49** (REQ-54) Given the list, when the player types 0, then the 8 beats of design.md › Example
  are told, « Simplement deux ! » at beat 5 only, and the hero wins at beat 8 with fervour 18; the list
  of contracts follows.
- **AC-38** (REQ-47) Given a script being built, when the player types "bonjour", then the game says
  it does not understand and lists the commands, and the script does not change.
- **AC-32** (REQ-08, REQ-42) Given an empty script on "Premier soir", when the player places
  V: comeback, then it is refused because none is left (not because a comeback is hero only).
- **AC-33** (REQ-09, REQ-42) Given the AC-19 script on "Le comeback" (three count at beat 9, every
  beat filled), when the player places any card, then it is refused because the match is over.
- **AC-34** (REQ-43) Given an empty script, when the player takes back a card, then it is refused
  because the script is empty.
- **AC-12** (REQ-12) Given "Le comeback" with 3 cards placed and the match not over, when the player
  runs the match, then the run is refused because beats are still empty.

### Moves

- **AC-13** (REQ-13, REQ-14, REQ-20) Given "Premier soir" with V: strike placed (hero dazed, stamina 5), when the player
  places H: strike, then the hero is standing, the villain is dazed with stamina 5, fervour is 1.
- **AC-14** (REQ-15, REQ-16, REQ-19) Given "Le comeback" with V: strike, V: slam, V: taunt, then the hero is standing with
  stamina 3, and tension is 4 (1 + 1 + 2).
- **AC-15** (REQ-17, REQ-19, REQ-21) Given "La loi du plus fort" with V: strike, V: finisher, then the hero is down with stamina 2,
  tension is 2, fervour is 3.
- **AC-16** (REQ-19, REQ-21, REQ-30) Given "La loi du plus fort" with V: strike, V: finisher, V: taunt, V: strike, V: finisher,
  then fervour is still 3 (second villain finisher) and tension is 6; after V: taunt, tension stays 6.
- **AC-17** (REQ-18, REQ-22, REQ-23) Given "Le comeback" with V: strike, V: slam, V: taunt (tension 4), when the player
  places H: comeback, then the villain is dazed with stamina 4, fervour is 8, tension is 0.

### Pins

- **AC-18** (REQ-27, REQ-28) Given the AC-17 script plus H: finisher (villain down, stamina 1,
  fervour 11), when the player places H: pin, then it is a near fall: fervour 15, the villain is
  standing with stamina 2.
- **AC-19** (REQ-24, REQ-25, REQ-33, REQ-37) Given "Le comeback" with V: strike, V: slam, V: taunt,
  H: comeback, H: finisher, H: pin, H: strike, H: slam, H: pin, when the player runs it, then the hero
  wins by pinfall at beat 9, fervour is 22, the contract is fulfilled and the match is perfect.
- **AC-20** (REQ-26, REQ-33, REQ-36) Given "Le comeback" with V: strike, V: slam, V: taunt, H: strike,
  H: finisher, H: pin, H: strike, H: slam (tension 4, fervour 10, villain down at stamina 0), when
  the player places H: pin and runs, then fervour is 18 (10 + 4 + 4), the contract is fulfilled and
  the target 20 is not reached.
- **AC-21** (REQ-24, REQ-25) Given "La loi du plus fort" with V: strike, V: finisher, V: taunt, V: strike, V: slam (tension 6,
  fervour 3), when the player places V: pin, then the villain wins by pinfall and fervour is 7: the
  tension is not added.
- **AC-22** (REQ-28, REQ-29) Given "La loi du plus fort" with V: strike, V: slam, V: pin, V: strike, V: slam, V: pin (fervour 6,
  two near falls), H: strike, H: slam (fervour 9, villain down at stamina 3), when the player places
  H: pin, then it is a third near fall and fervour is 6.

### Run and outcome

- **AC-23** (REQ-31) Given the AC-19 script, when it runs, then beat 4 shows "H: comeback", villain
  dazed stamina 4, hero standing stamina 3, tension 0, fervour 8.
- **AC-24** (REQ-32) Given any script, when it runs twice, then both play-by-plays are identical.
- **AC-25** (REQ-34) Given the AC-09 script on "Premier soir", when it runs, then the match is played
  to its end at beat 6 and the contract is failed because the match ended before beat 7.
- **AC-26** (REQ-34) Given the AC-10 script on "Premier soir", when it runs, then the
  contract is failed because the match did not end.
- **AC-39** (REQ-34) Given "La loi du plus fort" with V: strike, V: taunt, V: strike, H: strike, H: slam,
  H: taunt, H: strike, H: slam, H: pin, when it runs, then the hero wins at beat 9 and the contract is
  failed because the villain had to win.
- **AC-40** (REQ-34) Given "La loi du plus fort" with V: strike, H: strike, H: slam, H: taunt, H: strike,
  H: slam, H: pin, when it runs, then the contract is failed for two reasons, both shown: the villain
  had to win, and the match ended at beat 7 instead of 9.
- **AC-41** (REQ-48) Given the AC-19 script, when it runs, then « Simplement deux ! » is shown at beat
  6 and at no other beat; it is also shown once when that card is placed.
- **AC-50** (REQ-56, REQ-57) Given the AC-27 script on "Premier soir", when its last card is placed, then
  the game shows the perfect match, fervour 15, without being asked, and names beat 7, H: pin, +5, as
  the strongest moment.
- **AC-51** (REQ-57) Given the AC-19 script, when its outcome is shown, then the strongest moment is beat
  4, H: comeback, +8.
- **AC-27** (REQ-35, REQ-36) Given "Premier soir" with V: strike, H: strike, H: finisher, H: pin,
  H: strike, H: slam, H: pin, when it runs, then the contract is fulfilled, fervour 15 is shown beside
  target 13 and maximum 15, the target is reached and the match is perfect.
- **AC-28** (REQ-38) Given a run just shown, when the player goes back to the script, then the same
  cards are still placed.

### Solver

- **AC-29** (REQ-39) For each contract of §2.5, the solver finds at least one fulfilling script
  (expected counts: 14, 137, 202; source: 02-recherche.md §H3).
- **AC-30** (REQ-40) For each contract, the solver's maximum equals the shown maximum: 15, 22, 15.
- **AC-31** (REQ-41) Without the hero's finisher, contract 1 peaks at 12 < 13; without the hero's
  comeback, contract 2 peaks at 18 < 20; without the villain's finisher, contract 3 peaks at 9 < 13.

### Web page

"V:" and "H:" as above. The board is written as the list of its cards.

- **AC-52** (REQ-58, REQ-59) Given the page just opened, then only the box can be used; when the player opens
  it, then "Premier soir" shows 7 empty beats, 7 different cards in hand, and beat 1 is chosen.
- **AC-53** (REQ-60) When the player picks "Le comeback", then the page shows 9 empty beats, winner hero, last beat 9,
  target 20, maximum 22 and the hint of design.md › Hints.
- **AC-54** (REQ-61, REQ-62) Given the AC-20 script on the board (fervour 18), when the player lays H: comeback
  on beat 4, then the 8 other cards are kept, none is to mend, and the outcome is a perfect match, fervour 22, strongest
  moment beat 4, +8.
- **AC-55** (REQ-62, REQ-64) Given the AC-27 script on the board, when the player lays H: taunt on beat 3, then
  beats 1 to 3 are the match (fervour 2, tension 1, villain standing with stamina 5), the 4 cards of beats 4 to 7 are to
  mend, beat 4 is chosen, and the reason is that the villain is not down.
- **AC-56** (REQ-61, REQ-62) Given the board of AC-55, when the player lays V: strike on beat 4, then no card is
  to mend, the last three cards are still H: strike, H: slam, H: pin, fervour is 8, and the contract is failed because
  the match did not end.
- **AC-57** (REQ-62) Given "Premier soir" with V: strike, H: strike, H: slam, H: pin, H: strike, H: finisher, H: pin
  (fervour 14), when the player lays H: finisher on beat 3, then beats 1 to 5 are the match (fervour 8), and
  beats 6 and 7 are to mend because no hero finisher is left.
- **AC-58** (REQ-62, REQ-72) Given "Premier soir" with H: strike, H: finisher, H: pin, H: strike, H: slam, H: taunt,
  V: strike (fervour 11), when the player lays H: pin on beat 6, then the hero wins at beat 6 with fervour 14, beat 7
  is to mend, and the contract is failed because the match ends at beat 6 instead of 7.
- **AC-59** (REQ-63) Given an empty board, when a card is laid on beat 3, then it is refused because beat 1
  comes first.
- **AC-60** (REQ-65, REQ-66) Given "Premier soir" with V: strike on the board, then only V: taunt and H: strike are
  raised; when the player taps H: slam, then the host says that a dazed wrestler can only strike or make a
  comeback, and the board does not change.
- **AC-61** (REQ-67) Given the AC-19 script on the board, then no beat is chosen; when the player taps beat 4, then
  V: strike, H: strike and H: comeback are raised.
- **AC-62** (REQ-68, REQ-69) Given "Premier soir" with V: strike, H: strike, H: finisher, H: pin, then the card of beat 3
  shows hero 5, villain 2 and +3; the pawn is on 7, and one flame is lit.
- **AC-63** (REQ-70, REQ-71) Given the result of AC-54, when the player undoes, then the board is the AC-20 script with
  fervour 18; when the player clears it then undoes, then the same board is back.
- **AC-64** (REQ-73) Given the AC-27 script on the board, when the player sees the match again, then the pawn goes
  through 0, 1, 4, 7, 8, 10 and 15; laying or choosing anything stops it with the pawn on the fervour of the board.
- **AC-65** (REQ-74) Given a perfect match on "Premier soir", then its record is 15, still 15 after the page is loaded again,
  and still 15 after a match fulfilled with 13.
- **AC-66** (REQ-75) Given storage that throws, or that holds "abc", when the page opens, then AC-27 can be played to its
  end and no error is raised.
- **AC-67** (REQ-76) Given a board with two cards, when the player opens the rulebook then closes it, then the same two
  cards are there; on "Premier soir", it has no sentence for the comeback.
- **AC-68** (REQ-77) Given the sound turned off, when a card is laid, refused, or ends the match, then no sound is
  started.
- **AC-69** (REQ-78) Given each contract, on 1280 × 800 and 390 × 740, when a match is built card by card, then at every
  beat the goal, the tension, the track, the board and the hand are inside the window; on 360 × 740 the page never scrolls sideways.
- **AC-70** (REQ-79) Given the keyboard alone, when the player opens the box and plays the AC-27 script, then the match is
  perfect, and at each step the focused element shows its outline.
- **AC-71** (REQ-80) Given a device that asks for less motion, when a card is laid, then no animation or transition runs.
- **AC-72** (REQ-81) When the page is loaded and a match is played, then every request goes to the page's own address.

- **AC-73** (REQ-82) Given "Premier soir" just opened, then the pile H: strike shows ×3; when the player has laid V: strike,
  H: strike, H: finisher, H: pin, then H: strike shows ×2, and the place of H: finisher is empty.
- **AC-74** (REQ-82) Given the AC-20 script on the board, when the player chooses beat 4, then H: strike, H: comeback, H: finisher,
  V: strike show ×2, and V: slam shows no number.
- **AC-75** (REQ-64) On the board of AC-55, beat 4 is blocked, beats 5 to 7 wait, and the host ends with « Mais au temps 4, le tombé
  ne passe plus : le méchant n'est pas au sol. ». On the board of AC-57, he ends with « Mais au temps 6, le finisher ne passe plus : il
  n'en reste plus en main. ». On the board of AC-58, beat 7 is left over, and he ends with the outcome: « Trop tôt : il fallait finir au
  temps 7, pas au temps 6. », then the strongest moment.

## 5. Out of scope

For this version, deliberately absent (source: 03-pitch.md §No-gos):
randomness; promotion or career management; real wrestlers, names or brands; tag, ladder or cage
matches; ropes, ring-outs, count-outs; contract editor; accounts and online leaderboards; daily level;
wrestlers that move inside their card, their voices. Also no blood (source: 01-probleme.md §Éthique).

Milestone 2 leaves out: the commented example on the page (comes back if the new player does not understand the rulebook); a
match in progress kept after the page is closed; drag and drop; new contracts or moves; a public release.

Later milestones (source: 03-pitch.md §Les trois jalons, order changed on 2026-12-23): referee bump and low blow, contracts 4
to 6 (milestone 3); shared script link (after it).
