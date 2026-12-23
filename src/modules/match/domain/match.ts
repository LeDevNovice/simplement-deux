import { setup } from "xstate";

import type { Wrestler } from "./contract.ts";

type MatchContext = {
  readonly stamina: Readonly<Record<Wrestler, number>>;
  readonly tension: number;
  readonly fervour: number;
  readonly firstFinisherDue: Readonly<Record<Wrestler, boolean>>;
  readonly nearFalls: number;
};

/** A move played by a wrestler; the opponent is the other one; the comeback is the hero's only (product.md §2.3). */
export type MatchEvent =
  | { readonly type: "strike" | "slam" | "taunt" | "finisher" | "pin"; readonly wrestler: Wrestler }
  | { readonly type: "comeback"; readonly wrestler: "hero" };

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
  /** A down wrestler has 3 stamina at most (product.md §2.4), so the regain needs no cap. */
  const regainStamina = match.assign({
    stamina: ({ context }) => ({ ...context.stamina, [self]: context.stamina[self] + 1 }),
  });
  return match.createStateConfig({
    initial: "standing",
    states: {
      standing: {
        on: {
          strike: { guard: byOpponent, target: "dazed", actions: loseStamina(1) },
          comeback: { guard: byOpponent, target: "dazed", actions: loseStamina(2) },
        },
      },
      dazed: {
        on: {
          strike: { guard: bySelf, target: "standing" },
          comeback: { guard: bySelf, target: "standing" },
          slam: { guard: byOpponent, target: "down", actions: loseStamina(2) },
          finisher: { guard: byOpponent, target: "down", actions: loseStamina(3) },
          taunt: { guard: byOpponent, target: "standing" },
        },
      },
      down: {
        on: {
          taunt: { guard: byOpponent, target: "standing" },
          pin: [
            {
              guard: ({ context, event }) => byOpponent({ event }) && context.stamina[self] === 0,
              target: "defeated",
            },
            { guard: byOpponent, target: "standing", actions: regainStamina },
          ],
        },
      },
      defeated: {},
    },
  });
}

/** What each move scores (product.md §2.3): tension for the villain, fervour for the hero. */
const scores: Record<Exclude<MatchEvent["type"], "comeback" | "pin">, Record<Wrestler, number>> = {
  strike: { villain: 1, hero: 1 },
  slam: { villain: 1, hero: 2 },
  taunt: { villain: 2, hero: 1 },
  finisher: { villain: 1, hero: 0 },
};

const score = (move: keyof typeof scores) =>
  match.assign(({ context, event }) =>
    event.wrestler === "villain"
      ? { tension: Math.min(6, context.tension + scores[move].villain) }
      : { fervour: context.fervour + scores[move].hero },
  );

/** The fervour of a first finisher (product.md §2.3). */
const firstFinisher = match.assign(({ context, event }) =>
  context.firstFinisherDue[event.wrestler]
    ? {
        fervour: context.fervour + 3,
        firstFinisherDue: { ...context.firstFinisherDue, [event.wrestler]: false },
      }
    : {},
);

/** The comeback releases the tension into the fervour (product.md §2.3). */
const releaseTension = match.assign(({ context }) => ({
  fervour: context.fervour + 2 * context.tension,
  tension: 0,
}));

export const opponentOf = (who: Wrestler): Wrestler => (who === "hero" ? "villain" : "hero");

/** The fervour of a three count: 4, and the remaining tension when the hero wins (product.md §2.4). */
const threeCount = match.assign(({ context, event }) => ({
  fervour: context.fervour + 4 + (event.wrestler === "hero" ? context.tension : 0),
}));

/** The fervour of a near fall: 5 − the opponent's stamina before the regain for the first two, then −3 (product.md §2.4). */
const nearFall = match.assign(({ context, event }) => ({
  fervour: context.fervour + (context.nearFalls < 2 ? 5 - context.stamina[opponentOf(event.wrestler)] : -3),
  nearFalls: context.nearFalls + 1,
}));

/** Tension and fervour, in their own region: a reaction at the root would be masked (technical.md §2). */
const crowd = match.createStateConfig({
  on: {
    strike: { actions: score("strike") },
    slam: { actions: score("slam") },
    taunt: { actions: score("taunt") },
    finisher: { actions: [score("finisher"), firstFinisher] },
    comeback: { actions: releaseTension },
    pin: [
      {
        guard: ({ context, event }) => context.stamina[opponentOf(event.wrestler)] === 0,
        actions: threeCount,
      },
      { actions: nearFall },
    ],
  },
});

/** The match of product.md §2, advanced only with `initialTransition` and `transition` (ADR-0003). */
export const matchMachine = match.createMachine({
  type: "parallel",
  context: {
    stamina: { hero: 6, villain: 6 },
    tension: 0,
    fervour: 0,
    firstFinisherDue: { hero: true, villain: true },
    nearFalls: 0,
  },
  // The crowd comes first: regions act in document order, and a near fall scores the stamina before the regain.
  states: {
    crowd,
    hero: wrestler("hero"),
    villain: wrestler("villain"),
    referee: { initial: "watching", states: { watching: {} } },
  },
});
