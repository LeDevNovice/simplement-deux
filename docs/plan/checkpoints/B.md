# Checkpoint B · milestone 1, playable in text

Prepared by the agent on 2026-12-23 for plan line M1.9, over `870fb58..685fc8c`. **The gate was closed on 2026-12-23**: the
sections marked « Human » at the end hold Grégory's notes and decision.

**Never tried by a new player.** Only Grégory, who designed the rules, has a trial planned. His replay can
show that he enjoys the game, not that someone who has not read the rules understands it (product.md §1).

## Delivered

| Line | What it brought |
| --- | --- |
| M1.1 | The three contracts, listed and picked in the terminal |
| M1.2 | The match machine: strike, slam, taunt |
| M1.3 | Finishers and comebacks |
| M1.4 | Pins: near fall and three count |
| M1.5 | Each card checked when placed, with one reason for a refusal |
| M1.10 | A script built in the terminal |
| M1.11 | Introduction, hints, numbered choices with their effects, visible fervour |
| M1.12 | The commentator's sentences and the commented example |
| M1.6 | Cards taken back |
| M1.7 | The match run and judged, with its strongest moment |
| M1.13 | The outcome shown by itself, and the replay |
| M1.8 | The solver that proves every contract (after the refactor M1.8a) |

## Evidence

All run on 2026-12-23 at `685fc8c`, on Windows with Node 26.12.1.

- `node scripts/harness/verify.mjs`: plan, requirements (57 cited, all covered by named tests), guard,
  project check all ✔; 7 test files, 292 tests, no dependency violation.
- Solver, part of that run: 14, 137 and 202 fulfilling scripts; maxima 15, 22 and 15; 12, 18 and 9
  without the key card, below the targets 13, 20 and 13. The solver tests
  add up to 2.8 s, budget 5 s.
- `pnpm play` with piped input: the AC-27 script on contract 1 (perfect match, 15, and its replay), the
  AC-19 script on contract 2 (perfect match, 22), the AC-40 script on contract 3 (both missing parts
  shown), and the example (hero wins at beat 8, fervour 18). Texts read in the output, exit code 0.
  No fulfilling script of contract 3 is given here, so as not to spoil the replay.
- No slower suite exists (no integration, end-to-end or build budget).
- **CI: green** on 2026-12-23 (run 51354850535, `verify` and `mutation`), after Actions was turned off and on again.
  It had never run before that.

### Mutation testing

`pnpm -s exec stryker run --force`, run alone: **99.26 %**, break threshold 80.

| File | Score | Killed | Timeout | Survived | Errors |
| --- | --- | --- | --- | --- | --- |
| `contract.ts` | 100 % | 22 | 0 | 0 | 0 |
| `draft.ts` | 100 % | 159 | 0 | 0 | 0 |
| `match.ts` | 97.79 % | 132 | 1 | 3 | 4 |
| `run.ts` | 100 % | 75 | 0 | 0 | 0 |
| `solver.ts` | 100 % | 15 | 1 | 0 | 0 |

- `match.ts:18` and `:19`, `setup({ types })` emptied: type declarations only, no effect at run time
  (recorded in M1.3).
- `match.ts:27`, `bySelf` always true: it only matters for a strike or a comeback on a dazed opponent,
  which the placement checks refuse (`draft.ts:117`, `:121`). M1.3 recorded it and expected that M1.5 might
  make it killable; it did not.
- **The notes from M1.4 to M1.8 count 2 survivors, not 3**: `pnpm mutate`
  is incremental, which is the likely reason (M1.3 had already seen its cache hide them).
- A first full run today scored 100 % with 18 timeouts. Other commands were running at the same time, and
  a timeout counts as a kill: that figure is not kept.

### Budget (technical.md §1.2)

| Limit | Measured |
| --- | --- |
| Milestone 1 playable within three weeks | Met: first commit on 2026-12-22, last feature on 2026-12-23 |
| 5 to 8 hours a week | Not recorded anywhere: Grégory's to say |
| 20 plan lines at most, for the whole project | **13 used by M1.1 to M1.13** (M0 not counted): 7 left for milestones 2 and 3 |

## Milestone review

Fresh-context reviewer, fed by `review-prompt.mjs --line M1.9 --range 870fb58..HEAD`. Unedited:

> Review of milestone 1 (line M1.9, whole-milestone diff). Prompt read in full (4221 lines), checked against `docs/requirements.md`, `docs/specs/{product,design,technical}.md`, `src/AGENTS.md`, `CONTEXT.md`, ADR-0003 and ADR-0004.
>
> No blocking finding.
>
> What I ran, at HEAD 685fc8c with a clean tree:
>
> - `node scripts/harness/verify.mjs`: plan (15/16 lines done), requirements (57 cited, covered), guard and project check all pass. 7 test files, 292 tests, no dependency violation.
> - `pnpm vitest run src/modules/match/domain --reporter=verbose`: 53 passed. The solver finds 14, 137 and 202 scripts, maxima 15, 22 and 15, key-card peaks 12, 18 and 9. The solver tests add up to about 3.0 s here, against the 5 s budget.
> - The `pnpm -s play` pipes of M1.6 and M1.13 (full verification) and M1.12 (output seen from beat 3 of the example): the sentences I could see match the plan.
>
> What I did not check:
>
> - `pnpm mutate`: not run. The scores and the two survivors (`match.ts:18-19`, type declarations only) come from the progress notes, which record a reason.
> - `node scripts/harness/risk.mjs`: not run, so I have no opinion on the tier.
> - Node 22.17: not tested.
>
> Checked by reading:
>
> - The rules in `match.ts` and `draft.ts` match product.md §2.2 to §2.4, including the refusal order of REQ-42.
> - The terminal copy matches design.md.
> - No terminal test covers an outcome without a strongest moment. The note in M1.13 holds: none of the three hands can fill a script without raising the fervour, and the domain test covers the case.
>
> Notes for the human (not findings, they do not affect the verdict):
>
> 1. `docs/plan/checkpoints/B.md` does not exist yet. That is expected, since this review feeds it. M1.9 cannot be marked done until it holds the evidence pack, Grégory's play notes, the open assumption with the date of its next trial, the three-week budget check and the human's decision.
> 2. M1.13 was committed on 2026-12-23. The replay must be on another day, so 2026-12-24 at the earliest.
> 3. The introduction says of the tension « Elle ne rapporte rien toute seule... ». REQ-26 adds the remaining tension to the fervour when the hero wins by pinfall (AC-20: +4 from tension). The code follows design.md word for word, so this is a wording question for design.md. It is worth watching when a new player tries the game.
> 4. technical.md §4 calls `src/modules/match/index.ts` the only way in, "for the terminal" too, and says the example goes through that public interface. `terminal.ts` and `example.ts` import from `../application/` instead. `src/AGENTS.md` allows this (`interface/` may import application use cases), so no layer rule is broken, but the two texts could be aligned.
> 5. ADR-0004 still refers to the brother's test in its context and in "Revisit if", although product.md §1 now postpones that trial.
>
> PASS

It relied on the notes for mutation testing: the full run above corrects its count of survivors to three.

## Open risks and follow-ups

Collected from the progress notes; those settled since by a later line or by design.md are left out.

- **Understanding is untested** (above). It is the second quality attribute of technical.md §1.1.
- The 5 s budget of the solver is enforced by no test, and a slower machine could exceed it (M1.8).
- Node 22.17, the lowest version allowed, was never run: `--experimental-strip-types` was chosen from the
  documentation (M1.1).
- « Aucun effet » (design.md › Screens) is not coded: no accepted card leaves the opponent unchanged (M1.11).
- Layouts that design.md does not give: the comment above the ring, the example as one block (M1.12), the
  referee's count on its own line (M1.13).
- From the review above, for the human-owned documents: « Elle ne rapporte rien toute seule » leaves out the
  tension added when the hero wins (REQ-26); technical.md §4 and `src/AGENTS.md` differ on how the terminal
  enters the module; ADR-0004 still counts on the brother's trial.
- `r 8` on an empty script answers « Le script est vide. », and the invitation always says « r 4 » (M1.13).
- The French name of a contract is held in `domain/`, read as data (M1.1).
- Harness, human-owned: `review-prompt.mjs` cuts requirements written on several lines (M1.5), and the
  install hook reads `2>&1` as a package name (M1.2).

## Understand this milestone

Nothing checks this section: understanding cannot be verified by a machine. « I could not answer Q3 » is a
valid reason to keep the gate open.

### Tour by concept

Paths are under `src/modules/match/`.

| Concept (`CONTEXT.md`) | In one sentence | Where | Serves | Proved by |
| --- | --- | --- | --- | --- |
| Contract | Plain data: winner, beats, target, maximum, hand | `domain/contract.ts:21` | REQ-01 | `domain/contract.test.ts:14` |
| Condition, stamina | One region per wrestler, moved by the opponent's cards | `domain/match.ts:26` | REQ-13 to REQ-18 | `domain/match.test.ts:17` |
| Tension, fervour | One `crowd` region does all the scoring | `domain/match.ts:117` | REQ-19 to REQ-23 | `domain/match.test.ts:167` |
| Near fall, three count | Stamina 0 ends the match, anything else is a near fall | `domain/match.ts:58`, `:106`, `:111` | REQ-24 to REQ-29 | `domain/match.test.ts:283` |
| Draft | Contract and cards only; hand and match state are replayed from them | `domain/draft.ts:9` | REQ-04, REQ-11 | `index.test.ts:258` |
| Refusal | The first rule broken, in a fixed order | `domain/draft.ts:126` | REQ-05 to REQ-10, REQ-42 | `index.test.ts:141` |
| Playable card | Every card that `placeCard` accepts, with the view after it | `domain/draft.ts:103` | REQ-51 | `index.test.ts:61` |
| Run, outcome | Plays each beat, then judges the end against the contract | `domain/run.ts:43`, `:74` | REQ-31 to REQ-37 | `index.test.ts:314` |
| Strongest moment | The earliest beat with the highest rise | `domain/run.ts:94` | REQ-57 | `index.test.ts:427` |
| Solver | Tries every card at every beat; used by tests only | `domain/solver.ts:19` | REQ-39 to REQ-41 | `domain/solver.test.ts:55` |
| Commentary | Worded by comparing the views before and after a card | `interface/terminal.ts:295` | REQ-53 | `interface/terminal.test.ts:273` |
| Example | A contract of its own, played through the use cases | `interface/example.ts:5` | REQ-54 | `interface/terminal.test.ts:457` |

### Review map

From `risk.mjs --range 870fb58..HEAD --per-commit`. The range as a whole is `high` (3149 counted lines, one
new dependency).

| Tier | Commit | Lines | Review when committed |
| --- | --- | --- | --- |
| high | `1d81075` M1.2, new dependency `xstate` | 263 | PASS; human's to apply |
| high | `ac45236` M1.11, over 400 lines | 588 | PASS; human's to apply |
| normal | `01eed96` M1.1 | 374 | BLOCK, fixed, PASS |
| normal | `d135543` M1.3 | 178 | PASS |
| normal | `d412e54` M1.4 | 220 | PASS |
| normal | `cc2ddbe` M1.5 | 293 | PASS |
| normal | `d5f6178` M1.10 | 360 | **BLOCK twice; last fix, a test, not reviewed again** |
| normal | `b956429` M1.12 | 258 | BLOCK, fixed, PASS |
| normal | `6416908` M1.6 | 141 | PASS |
| normal | `8ce007f` M1.7 | 272 | PASS |
| normal | `9294273` M1.13 | 319 | PASS |
| normal | `e3d8127` M1.8a, refactor | 79 | **Not reviewed on its own** |
| normal | `7a7ab35` M1.8 | 120 | PASS |

Low tier, 7 documentation commits. Drawn at random to check by eye: **`685fc8c`**, « decide checkpoint B
without an outside player ». Read these first: `e3d8127`, then `d5f6178`.

### Decisions

| Line | Chosen | Rejected |
| --- | --- | --- |
| M1.1 | Messages name only the commands that work | The full list of design.md |
| M1.1 | `1` to `3` pick from any screen (replaced in M1.10: from the list only) | Keeping a screen state |
| M1.1 | `--experimental-strip-types` in `pnpm play` | Raising `engines` |
| M1.2 | One region per wrestler | One region, condition in context |
| M1.3 | The comeback is the hero's only, by type | A generic event checked later |
| M1.3 | Bounds explored over 4 beats, plus an example | A longer timeout |
| M1.4 | The crowd region comes first | `6 − stamina` after the regain; stamina before the pin in context; scoring in the wrestler region |
| M1.5 | The draft keeps contract and cards, and replays them | Storing hand and match state |
| M1.5 | One reason per unmet condition | A single reason, or an extra field |
| M1.5 | A comeback checks the opponent, then the tension | The reverse |
| M1.10 | A card before any contract is « not understood » | A message of its own |
| M1.10 | Only the commands that work are listed | The full list of design.md |
| M1.11 | « Aucun effet » is not coded | An unreachable branch |
| M1.11 | An unlisted number gets « Tape un numéro de la liste. » everywhere | « Je n'ai pas compris » |
| M1.11 | The last-beat warning has its own line | The same line as the question |
| M1.12 | The comment is a block above the ring | A line inside the ring |
| M1.12 | The example is one block | One block per beat |
| M1.12 | The example states 18 as target and maximum | Placeholder values |
| M1.6 | `takeBack` from a beat with no card leaves the script as it is | A refusal |
| M1.6 | `r 0` is not understood | Taking everything back |
| M1.7 | `beatsEmpty` joins `Reason` | A separate refusal type |
| M1.7 | A match without an end misses only its end | Blaming the winner too |
| M1.13 | The referee's count has its own line | The end of the beat line |
| M1.13 | `r 8` on an empty script says it is empty | « Pas encore de carte » |
| M1.13 | The invitation always says « r 4 » | The strongest beat |
| M1.8 | The search carries the match state | Replaying each script (50 s) |
| M1.8 | Key cards stay in the solver test | A `keyCard` field on `Contract` |

### Questions to answer before reading on

1. If the `crowd` region came after the two wrestlers, which score would become wrong, and by how much?
2. You want the hero's strike to give 2 of fervour. What do you change, and what tells you what it broke?
3. The hero is dazed, the villain is standing, and the player types `h projection`. Two rules are broken:
   which reason is shown, and why that one?
4. The villain had to win at beat 9; the hero wins at beat 7. How many reasons are shown? And if nobody
   has won at beat 9?
5. The match machine itself accepts a strike on a dazed opponent without complaint. What keeps such a card
   out of a script?

---

1. Each of the first two near falls: it would read the stamina after the regain, so 1 less (AC-18: 14
   instead of 15). `domain/match.ts:144`, `domain/match.ts:111`.
2. One number, `domain/match.ts:74`. The scoring tests and the solver's maxima and key-card peaks then fail
   (`domain/solver.test.ts:65`, `:71`), and the stated maxima must follow in `domain/contract.ts:21`.
3. « Le héros est sonné… »: who may act is checked before the condition of the move.
   `domain/draft.ts:135`, before `:138`.
4. Two, the winner first; then only one, the match did not end. `domain/run.ts:57`.
5. The placement check, `domain/draft.ts:126`, called by `placeCard` at `:63`. The machine only ignores the
   condition change; it would still score. That is also why the mutant of `match.ts:27` survives.

## What the human must do

1. Answer the questions above, and read the code of any that resists.
2. **On 2026-12-24 or later** (another day than M1.13), play contracts 1 to 3 again with `pnpm play`, and
   note what happened below, without personal data.
3. Decide: go on, rework the rules once, or stop.
4. Give a date or an event for the trial with a new player. product.md §1 places it at the first version
   that can be shared, and before any milestone after that one; no date exists yet.
5. Say whether the budget still holds: 7 plan lines are left for milestones 2 and 3.
6. Find out why GitHub runs no CI, and confirm or change the layouts listed under follow-ups.
7. Optional: disable the three equivalent mutants with their reasons (only the human may).
8. If the decision is go: have milestone 2 planned (skill `plan-from-spec`); no plan line exists for it.
9. Mark M1.9 `done` and commit `docs: record the milestone 1 trial`, with `HARNESS_HUMAN_GATE=B`.

No account, secret, deploy or paid service is needed, and no new ADR is waiting to
be written; ADR-0004 has an outdated context (follow-ups).

## Human · play notes

- Date played: 2026-12-23, the day milestone 1 was finished. The replay on another day was not done.
- Contract 1: no separate note.
- Contract 2: no separate note.
- Contract 3: no separate note.
- A contract already fulfilled, replayed to do better (yes or no, which one): not recorded. Overall feeling: real replay value, but this is an impression, not an observed replay.
- Wish to go on (yes or no): yes. Still raw in the terminal, but real potential: a puzzle of organisation, about finding the perfect combination.

## Human · trial with a new player

- Status: not done.
- When: at gate C of milestone 2, on the first web version that can be shared, before any later milestone.

## Human · decision

- Budget (three weeks, 20 plan lines): three weeks met (two days). 13 lines used. Milestone 2 needs 8, so the limit goes from 20 to 24, 3 of them kept for lines that must be split. Hours not recorded.
- Decision (go, rework once, or stop), and why: **go**. The rules stay as they are. Next comes the web page, a boxed board game, before the referee and contracts 4 to 6: its mock-up was tried and liked on 2026-12-23. Exception to product.md §1: I lift the rule of replaying on another day, so this gate does not prove that the wish to play lasts. The questions above were read with their answers and understood.
