import { initialTransition, transition, type SnapshotFrom } from "xstate";

import type { Wrestler } from "../contract.ts";
import { matchMachine, type MatchEvent } from "../match.ts";

type MatchSnapshot = SnapshotFrom<typeof matchMachine>;

export const hero = (move: MatchEvent["type"]): MatchEvent => played("hero", move);
export const villain = (move: MatchEvent["type"]): MatchEvent => played("villain", move);

const played = (wrestler: Wrestler, type: MatchEvent["type"]): MatchEvent => ({ type, wrestler });

/** A match in the words of product.md §2.1, built by replaying moves on the match machine. */
export function aMatch(snapshot: MatchSnapshot = initialTransition(matchMachine)[0]) {
  return {
    after: (...moves: MatchEvent[]) =>
      aMatch(moves.reduce((current, move) => transition(matchMachine, current, move)[0], snapshot)),
    state: () => view(snapshot),
  };
}

function view({ value, context }: MatchSnapshot) {
  return {
    hero: { condition: value.hero, stamina: context.stamina.hero },
    villain: { condition: value.villain, stamina: context.stamina.villain },
    referee: value.referee,
    tension: context.tension,
    fervour: context.fervour,
  };
}
