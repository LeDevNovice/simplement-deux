# Technical specification

> Milestone 1. The agent reads section 1 for every open choice (skill `decide`).

## 1. Quality attributes

### 1.1 Ranked (a higher one wins over any number of lower ones)

1. **Functional correctness**: every rule, contract number and maximum exactly as specified, the same
   script always giving the same match (source: 03-pitch.md §Le joueur; §Pièges, « Changer un chiffre »).
2. **Understandability of play**: a player who has not read the rules plays contracts 1 to 3 without
   help; every refusal gives its reason (source: 03-pitch.md §Arrêt ou suite; 01-probleme.md H4, H8).
3. **Changeability of the rules**: a number or a hand changes in one place, and the solver says at
   once what it broke (source: 03-pitch.md §Pièges; 02-recherche.md §H3, critic's point 10).
4. **Maintainability**.
5. **Reversibility**.

### 1.2 Hard constraints (never traded)

- The rules engine is pure: no clock, no randomness, no network (source: 03-pitch.md §Contraintes).
- No server, no account, no cost (source: 03-pitch.md §Contraintes, hypothesis).
- On-screen text is French (source: 03-pitch.md §Contraintes, hypothesis; 00-capture.md « supposé »).
- No real wrestler, name or brand; no blood (source: 01-probleme.md §Éthique).
- Budget: six weeks at 5 to 8 hours a week, 20 plan lines at most; milestone 1 playable within three
  weeks, or stop and rescope (source: 03-pitch.md §Appétit, hypothesis).

## 2. Architecture

One module, `src/modules/match/`:

| Layer | Holds |
| --- | --- |
| `domain/` | Contracts as data; the match machine (XState, pure transitions only, ADR-0003); placement checks and refusal reasons; outcome; solver |
| `application/` | Use cases: list contracts, pick a contract, place a card, take back the last card or every card from a beat, run the match |
| `interface/` | Terminal adapter: reads a line, calls a use case, prints the French text (ADR-0004) |

Entry point: one terminal command (`pnpm play`). No `infrastructure/` in milestone 1:
nothing is stored.

Rules per layer stay those of `src/AGENTS.md`, with one exception written there: `domain/` may import
`xstate`, for `setup` (with `setup().assign`, `setup().createStateConfig` and `setup().createMachine`), `initialTransition`
and `transition` only (ADR-0003).

Known trap (source: 02-recherche.md §H6): a reaction placed at the root of the machine is masked as
soon as a region reacts to the same event; typing does not catch it. Fervour and tension are computed
in their own region, and a test per scoring rule proves each one moves the fervour.

## 3. Stack

| Choice | Version | ADR |
| --- | --- | --- |
| TypeScript, strict; Node ≥ 22.17; pnpm; Vitest | as in `package.json` (plan line M0.2) | — (provided; `engines` to raise from ≥ 22, ADR-0004) |
| XState, pure transition functions in the domain | 5.33.5 (latest on npm, published 2026-12-06; v6 is still beta) | ADR-0003 |
| Terminal interface with `node:readline/promises` | Node built-in | ADR-0004 |

## 4. Data and interfaces

- **Contract**: typed constant data, one per contract: name, winner, finish, beats, target, maximum,
  hand (copies per wrestler and move), key card.
- **Card**: `{ wrestler: "hero" | "villain", move }`. **Script**: ordered list of cards, at most the
  contract's beats.
- **Refusal**: a tagged value `{ tag: "refused", reason }`, part of the function's type, never an
  exception (src/AGENTS.md › Conventions). `reason` is a closed union, one per unmet condition of REQ-05, one per REQ-06 to REQ-10,
  REQ-12 and REQ-43; the terminal adapter turns it into French.
- **Play-by-play**: one entry per beat played: card, both conditions and staminas, tension, fervour.
- **Outcome**: `fulfilled` (with fervour, target reached, perfect match) or `failed` (with every
  missing part: ended early at beat n, did not end, wrong winner). "Wrong finish" arrives with
  disqualification at milestone 2.
- **Strongest moment**: the beat that raised the fervour the most and by how much, the earliest one if
  several are equal, absent if none did. Part of `MatchRun`, beside the play-by-play and the outcome.
- **Public interface** (`src/modules/match/index.ts`, the only way in, for the terminal and for any
  test outside the module). Values are plain data, never an XState snapshot. Changing it is a human
  decision (AGENTS.md › Boundaries).

  ```ts
  listContracts(): readonly Contract[]
  startScript(contract: Contract): Draft
  placeCard(draft: Draft, card: Card): Draft | Refusal
  takeBack(draft: Draft, toBeat?: number): Draft | Refusal
  viewDraft(draft: Draft): DraftView // conditions, staminas, tension, fervour, hand left
  listPlayable(draft: Draft): readonly PlayableCard[] // { card, copiesLeft, view: DraftView once placed }
  runMatch(draft: Draft): MatchRun | Refusal // play-by-play and outcome
  ```

  `Draft` carries `tag: "draft"`, `MatchRun` carries `tag: "run"`. Beats count from 1.
  `listPlayable` returns the cards `placeCard` would accept, and derives them from it: no rule is
  written twice. Villain first, then the hero; moves in the order strike, slam, taunt, finisher,
  comeback, pin. The terminal words an effect by comparing the view before and after, so the rules
  stay in `domain/` and any later screen can reuse them. The hint and the example match are text of
  the terminal: they live in `interface/`, and the example goes through the same public interface with
  a contract of its own, absent from `listContracts`.
- Versioning: none in milestone 1, since nothing is stored or shared. A rules version is added with
  saved progress and shared links (source: 03-pitch.md §Contraintes, milestone 3).

## 5. Testing strategy

- One Vitest test or more per requirement, title starting with its id; expectations from the
  acceptance cases of `product.md` §4 (skill `test-requirements`).
- The solver runs as an ordinary test on every commit: an exhaustive search over the three contracts
  (14, 137 and 202 fulfilling scripts) is small (budget: 5 s for the whole solver suite).
- Determinism (REQ-32): the solver replays every fulfilling script twice and compares play-by-plays,
  with no property-testing library (none is installed; adding one is a question for the human).
- Mutation testing (`pnpm mutate`) on `src/modules/match/domain/**`, already configured
  (`stryker.config.mjs`; `harness.config.json` › `runner.mutatePaths`).
- The terminal adapter: tests on the line-to-use-case-to-text mapping with in-memory streams; the
  go/no-go session of milestone 1 with Grégory's brother (source: 03-pitch.md §Arrêt ou suite).

## 6. Operations

- Runs locally on Grégory's computer; nothing deployed, no telemetry, no personal data.
- Risk zones: none to add for milestone 1, since there is no storage, authorization,
  infrastructure or money. At milestone 3, add for the human to copy into `harness.config.json` ›
  `review.zones`: saved-progress format (`**/persistence/**`, high) and shared-link decoding
  (`**/share-link/**`, high) (source: 03-pitch.md §Contraintes, « Zones à risque »).

## 7. Deliberately absent

| Not built | What would bring it back |
| --- | --- |
| Randomness | Players find the matches unsurprising despite the optimisation |
| Promotion or career management | None: other games do it |
| Real wrestlers, names or brands | None |
| Tag, ladder or cage matches | Six contracts done and the wish to make more |
| Ropes, ring-outs, count-outs | Same condition |
| Contract editor | Players ask to create their own |
| Accounts, online leaderboard | Regular players compare their scores |
| Daily level | A generator produces contracts judged good by hand |
| Wrestler sound and animation | Game published, and feedback asks for it |
| Referee bump, low blow, contracts 4 to 6 | Milestone 2, after the go decision of milestone 1 |
| Web page, saved progress, shared link | Milestone 3; cut order if late: shared link first, then saved progress |

(source: 03-pitch.md §No-gos; §Les trois jalons; §Ordre de coupe)
