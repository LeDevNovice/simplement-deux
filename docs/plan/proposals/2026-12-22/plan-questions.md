# Plan proposal of 2026-12-22 — notes for the human

Proposal only: copy `docs/plan/plan.json` of this folder over the real one to adopt it
(`HARNESS_PLAN_EDIT=1 HARNESS_HUMAN=1`). Milestone M0 is unchanged.

## Shape

Nine lines: a walking skeleton (M1.1), the rules on the match machine (M1.2 to M1.4), the player's
loop in the terminal (M1.5 to M1.7), the solver (M1.8), checkpoint B (M1.9). Every id from REQ-01 to
REQ-48 and every acceptance case from AC-01 to AC-41 is cited by at least one line. Strictly
sequential: every line touches the match machine or `src/modules/match/index.ts`.
No line is `"risk": "high"`: technical.md §6 names no risk zone for milestone 1.

## Gaps found while planning, settled by the human (commit ccd815d)

| # | Gap | Settled by |
| --- | --- | --- |
| G1 | `src/AGENTS.md` did not name `setup().assign` and `createStateConfig` | `src/AGENTS.md` aligned with technical.md §2 |
| G2 | technical.md §2 took back the last card only | §2 now takes back every card from a beat too (REQ-11) |
| G3 | No copy for the contract list, the contract screen, the draft view | design.md › Screens; cited by M1.1, M1.5, M1.6 |
| G4 | M1.5 too large | Taking back cards is its own line, M1.6; nine lines accepted |
| G5 | M1.2 needs the network | xstate is installed outside the sandbox (M1.2 content) |

REQ-28 and product.md §2.4 also changed in ccd815d (a near fall adds 2 at least); M1.4 cites REQ-28
and REQ-30 unchanged.
