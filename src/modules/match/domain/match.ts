import { setup } from "xstate";

import type { Wrestler } from "./contract.ts";

type MatchContext = {
  readonly stamina: Readonly<Record<Wrestler, number>>;
  readonly tension: number;
  readonly fervour: number;
};

/** A move played by a wrestler; the opponent is the other one (product.md §2.3). */
export type MatchEvent = { readonly type: "strike" | "slam" | "taunt"; readonly wrestler: Wrestler };

const match = setup({
  types: {
    context: {} as MatchContext,
    events: {} as MatchEvent,
  },
});

/** The condition of one wrestler, moved by the opponent's moves (product.md §2.3). */
function wrestler(self: Wrestler) {
  const bySelf = ({ event }: { event: MatchEvent }) => event.wrestler === self;
  const byOpponent = ({ event }: { event: MatchEvent }) => event.wrestler !== self;
  const loseStamina = (amount: number) =>
    match.assign({
      stamina: ({ context }) => ({ ...context.stamina, [self]: Math.max(0, context.stamina[self] - amount) }),
    });
  return match.createStateConfig({
    initial: "standing",
    states: {
      standing: {
        on: { strike: { guard: byOpponent, target: "dazed", actions: loseStamina(1) } },
      },
      dazed: {
        on: {
          strike: { guard: bySelf, target: "standing" },
          slam: { guard: byOpponent, target: "down", actions: loseStamina(2) },
          taunt: { guard: byOpponent, target: "standing" },
        },
      },
      down: {
        on: { taunt: { guard: byOpponent, target: "standing" } },
      },
    },
  });
}

/** What each move scores (product.md §2.3): tension for the villain, fervour for the hero. */
const scores: Record<MatchEvent["type"], Record<Wrestler, number>> = {
  strike: { villain: 1, hero: 1 },
  slam: { villain: 1, hero: 2 },
  taunt: { villain: 2, hero: 1 },
};

const score = match.assign(({ context, event }) =>
  event.wrestler === "villain"
    ? { tension: Math.min(6, context.tension + scores[event.type].villain) }
    : { fervour: context.fervour + scores[event.type].hero },
);

/** Tension and fervour, in their own region: a reaction at the root would be masked (technical.md §2). */
const crowd = match.createStateConfig({
  on: { strike: { actions: score }, slam: { actions: score }, taunt: { actions: score } },
});

/** The match of product.md §2, advanced only with `initialTransition` and `transition` (ADR-0003). */
export const matchMachine = match.createMachine({
  type: "parallel",
  context: { stamina: { hero: 6, villain: 6 }, tension: 0, fervour: 0 },
  states: {
    hero: wrestler("hero"),
    villain: wrestler("villain"),
    referee: { initial: "watching", states: { watching: {} } },
    crowd,
  },
});
