# ADR-0003 — XState in the domain, through pure transitions only

- **Status**: Proposed
- **Date**: 2026-12-22
- **Sources**: 00-capture.md (XState wished, 2026-12-18); 03-pitch.md §Contraintes (« Décision à
  prendre avant le moteur »); 02-recherche.md §H6; https://stately.ai/docs/pure-transitions (read
  2026-12-22); npm registry (`xstate` latest 5.33.5, 2026-12-06; `6.0.0-beta.14`); conversation
  2026-12-22 (choice delegated to the agent: "the best placement for XState and its philosophy").

## Context

The human wants XState. `src/AGENTS.md` forbids frameworks in `domain/`. XState's model is a
statechart describing behaviour, run by actors. Since v5 it also offers pure functions,
`initialTransition(machine, input?)` and `transition(machine, snapshot, event)`, which return
`[snapshot, actions]` "without creating a live actor or executing any side effects", and are documented
as deterministic. The match is exactly a behaviour model: wrestler conditions, referee, tension and
fervour change on events (cards). A prototype matched a hand-written engine on all 58,338 transitions
of 9 beats (same author for both: partial proof).

## Decision

The match machine lives in `src/modules/match/domain/`, built with `setup()`, `setup().assign` and `setup().createStateConfig` (the API with which the
prototype kept strict typing, 02-recherche.md §H6), and is only
ever advanced with `initialTransition` and `transition`. No actor, no `createActor`, no invoked or
spawned logic, no delayed event in the domain. Fervour and tension are computed in their own region
(trap in 02-recherche.md §H6). `src/AGENTS.md` gets the matching exception (human-owned file).

## Options rejected

- **Domain port, XState in `infrastructure/`**: keeps the "no framework" rule literally, but puts the
  rules (the product itself) outside the domain and adds an indirection; worse on correctness and on
  changeability of the rules, both ranked higher than maintainability.
- **Plain reducer, no XState**: the simplest, and equal on correctness, but contradicts the human's
  stated intent of practising XState.

## Consequences

- Easier: the rules are one statechart, inspectable and testable as pure functions; the solver calls
  `transition` directly; replaying a script is a fold.
- Harder: the domain depends on a library whose v6 is in beta; the region trap must be guarded by
  tests (each scoring rule has a test that shows the fervour moving). `.dependency-cruiser.cjs` has no rule
  on npm packages, so "pure transitions only" is held by review, not by a gate.

## Revisit if

XState 6 becomes the latest release and changes the pure-transition API; or the region trap causes a
second defect; or the solver gets too slow through `transition` for the six contracts (budget in
technical.md §5).
