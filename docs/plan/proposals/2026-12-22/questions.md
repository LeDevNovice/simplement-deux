# Open questions — specification proposal of 2026-12-22

Ranked by the rework a wrong answer would cause. Answered in the session of 2026-12-22: scope is
milestone 1 only; the interface is a terminal; specs are in English.

| # | Question | What it blocks | Draft's current answer |
| --- | --- | --- | --- |
| Q1 | Do you adopt the pitch's rules and numbers as written? The pitch is still marked "proposition, à adopter ou corriger" and the reshaped version had no second critic. | Every requirement of the Moves, Pins and Solver sections | Taken as written; a scratch solver of the agent reproduces all its figures (14/8/15, 137/54/22, 202/29/15; key cards 12 and 18; the 22-point example) |
| Q2 | The ranking of quality attributes (technical.md §1.1) | Every `decide` choice | Correctness > understandability of play > changeability of the rules > maintainability > reversibility |
| Q3 | XState placement, delegated to the agent: do you accept ADR-0003 (XState in `domain/`, pure transitions only), and will you add the exception to `src/AGENTS.md`? | The first engine line | ADR-0003, status Proposed |
| Q4 | Editing a script, delegated to the agent: only the last card can be taken back (REQ-11); no edit in the middle. Accept? It is the simplest, keeps every placed card valid, and the brother's test will show whether retyping hurts. | REQ-11, the script use cases | Take back the last card only |
| Q5 | Contract 3 has no key card in the cadrage. The agent's scratch solver: without the villain's finisher, contract 3 peaks at 9 (< 13). Is the villain's finisher its key card, or does REQ-41 cover contracts 1 and 2 only? | REQ-41, AC-31 | Contracts 1 and 2 only |
| Q6 | Is the maximum shown to the player before the run, or only revealed with "match parfait"? | REQ-02, the contract screen | Not shown before the run |
| Q7 | While placing cards, does the player see the current match state (conditions, stamina, tension, fervour), or only at the run? Showing it helps H4 but spoils "watching it unfold". | REQ-04 display, terminal copy | Not specified |
| Q8 | One sentence of explanation per move (pitch §Pièges, against jargon for non-fans, H8): milestone 1 or 2? | Terminal copy, H8 test | Not in milestone 1 |
| Q9 | Should `docs/specs/design.md` hold the French terminal copy (refusal reasons, outcome messages, help), or be deleted until the web page? | Every interface line | Not drafted |
| Q10 | Is a property-testing library (e.g. fast-check) wanted? It is a new dependency. | Test strategy for REQ-30, REQ-32 | No: exhaustive solver replay instead |
| Q11 | Command name and launch: `pnpm play`? | The interface line | `pnpm play` (proposed) |
| Q12 | The play-by-play shows stamina and tension each beat (REQ-31); the source names only "l'action, l'état des catcheurs et la ferveur". Keep them? | REQ-31, AC-23 | Kept, to help H4 |
| Q13 | Order of refusal reasons when a card breaks several rules (REQ-42): match over, beats filled, wrestler down, wrestler dazed, none left, move condition. Accept? | REQ-42, AC-06, AC-32, AC-33 | As listed: the player first learns why nothing can be placed, then who cannot act, then what is missing |
| Q14 | Is XState a hard constraint (never traded) or a strong wish? | technical.md §1.2, ADR-0003 | Hard constraint (proposed) |
| Q15 | Raise `engines.node` to `>=22.17` (`readline/promises` is stable only from there; ADR-0004)? `package.json` is a threshold file. | The interface line | Yes |

## To do at adoption

- Add ADR-0003 and ADR-0004 to the table of `docs/adr/README.md`.
- If Q3 is accepted: the `domain/` row of `src/AGENTS.md` allows `xstate` (pure transitions only).
