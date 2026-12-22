# Plan proposal of 2026-12-22 — notes for the human

Proposal only: copy `docs/plan/plan.json` of this folder over the real one to adopt it
(`HARNESS_PLAN_EDIT=1 HARNESS_HUMAN=1`). Milestone M0 is unchanged.

## Shape

Eight lines: a walking skeleton (M1.1), the rules on the match machine (M1.2 to M1.4), the player's
loop in the terminal (M1.5, M1.6), the solver (M1.7), checkpoint B (M1.8). Every id from REQ-01 to
REQ-48 and every acceptance case from AC-01 to AC-41 is cited by at least one line. Strictly
sequential: every line touches the match machine or `src/modules/match/index.ts`.
No line is `"risk": "high"`: technical.md §6 names no risk zone for milestone 1.

## Gaps found (none blocks the plan)

| # | Gap | Effect on the plan | Proposed handling |
| --- | --- | --- | --- |
| G1 | `src/AGENTS.md` allows `setup`, `initialTransition`, `transition`; technical.md §2 and ADR-0003 also name `setup().assign` and `setup().createStateConfig` | A reviewer may block M1.2 on the letter of `src/AGENTS.md` | Align `src/AGENTS.md` with technical.md §2 (human-owned) |
| G2 | technical.md §2 › application lists "take back the last card"; REQ-11 and §4 (`takeBack(draft, toBeat?)`) also take back from a beat | M1.5 follows REQ-11 and §4 | Reword the §2 row |
| G3 | design.md gives no copy for the contract list, the contract screen or the draft view after each card | M1.1 and M1.5 must choose a layout | The agent mirrors the run line format of design.md › Run, recorded as a Decision; or you add the copy before M1.1 |
| G4 | M1.5 is the largest line (13 requirements, domain and terminal); it may exceed `review.maxChangedLines` (400) | Risk of an oversized commit | If you prefer, take `retirer` (REQ-11, REQ-43) out into its own line and merge M1.3 with M1.4 to stay at 8 |
| G5 | M1.2 installs `xstate` from npm | Needs the network; in the sandbox it is closed by design | Run M1.2 outside the sandbox, or install it yourself first |
