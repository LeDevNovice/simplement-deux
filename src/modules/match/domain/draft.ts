import { initialTransition, type SnapshotFrom, transition } from "xstate";

import type { Contract, Hand, Move, Wrestler } from "./contract.ts";
import { matchMachine, type MatchEvent, opponentOf } from "./match.ts";

export type Card = { readonly wrestler: Wrestler; readonly move: Move };

/** A script being built. The hand left and the match state are derived from the cards placed. */
export type Draft = {
  readonly tag: "draft";
  readonly contract: Contract;
  readonly script: readonly Card[];
};

/** The state of the match machine between two beats; it stays inside `domain/`. */
export type MatchSnapshot = SnapshotFrom<typeof matchMachine>;

type Condition = MatchSnapshot["value"][Wrestler];

type WrestlerView = {
  readonly condition: Condition;
  readonly stamina: number;
};

/** The match after a beat: both wrestlers, the tension and the fervour. */
export type MatchView = Readonly<Record<Wrestler, WrestlerView>> & {
  readonly tension: number;
  readonly fervour: number;
};

/** What the player sees while building. */
export type DraftView = MatchView & { readonly hand: Hand };

/** A card the game would accept now, with its copies left before it is placed and the view after. */
export type PlayableCard = {
  readonly card: Card;
  readonly copiesLeft: number;
  readonly view: DraftView;
};

/** Why a card, taking one back or a run is refused; for REQ-05, the condition of the move that does not hold. */
export type Reason =
  | "matchOver"
  | "everyBeatFilled"
  | "wrestlerDown"
  | "wrestlerDazed"
  | "noneLeft"
  | "opponentNotStanding"
  | "opponentNotDazed"
  | "opponentNotDazedOrDown"
  | "opponentNotDown"
  | "tensionBelow3"
  | "scriptEmpty"
  | "beatsEmpty"
  | "earlierBeatFirst";

export type Refusal = { readonly tag: "refused"; readonly reason: Reason };

export function startScript(contract: Contract): Draft {
  return { tag: "draft", contract, script: [] };
}

export function placeCard(draft: Draft, card: Card): Draft | Refusal {
  const reason = refusalReason(draft, matchAfter(draft.script), card);
  if (reason !== undefined) return { tag: "refused", reason };
  return { ...draft, script: [...draft.script, card] };
}

/** The draft before `toBeat`, counting from 1; without it, before the last card. */
export function takeBack(draft: Draft, toBeat = draft.script.length): Draft | Refusal {
  if (draft.script.length === 0) return { tag: "refused", reason: "scriptEmpty" };
  return { ...draft, script: draft.script.filter((_, index) => index + 1 < toBeat) };
}

export function viewDraft(draft: Draft): DraftView {
  return {
    ...viewMatch(draft.script),
    hand: { hero: copiesLeft(draft, "hero"), villain: copiesLeft(draft, "villain") },
  };
}

export function viewMatch(script: readonly Card[]): MatchView {
  return viewSnapshot(matchAfter(script));
}

export function viewSnapshot({ value, context }: MatchSnapshot): MatchView {
  return {
    hero: { condition: value.hero, stamina: context.stamina.hero },
    villain: { condition: value.villain, stamina: context.stamina.villain },
    tension: context.tension,
    fervour: context.fervour,
  };
}

const wrestlers: readonly Wrestler[] = ["villain", "hero"];
const moves: readonly Move[] = ["strike", "slam", "taunt", "finisher", "comeback", "pin"];

/** Every card there is, in the order of the list of playable cards (technical.md §4). */
export const everyCard: readonly Card[] = wrestlers.flatMap((wrestler) =>
  moves.map((move) => ({ wrestler, move })),
);

/** Every card `placeCard` would accept, and no other. */
export function listPlayable(draft: Draft): readonly PlayableCard[] {
  const { hand } = viewDraft(draft);
  return everyCard.flatMap((card) => {
    const placed = placeCard(draft, card);
    if (placed.tag === "refused") return [];
    return [{ card, copiesLeft: hand[card.wrestler][card.move] ?? 0, view: viewDraft(placed) }];
  });
}

/** The condition each move needs the opponent in (product.md §2.3), and the reason given otherwise. */
const opponentNeeded: Record<
  Move,
  { readonly conditions: readonly Condition[]; readonly otherwise: Reason }
> = {
  strike: { conditions: ["standing"], otherwise: "opponentNotStanding" },
  slam: { conditions: ["dazed"], otherwise: "opponentNotDazed" },
  taunt: { conditions: ["dazed", "down"], otherwise: "opponentNotDazedOrDown" },
  finisher: { conditions: ["dazed"], otherwise: "opponentNotDazed" },
  comeback: { conditions: ["standing"], otherwise: "opponentNotStanding" },
  pin: { conditions: ["down"], otherwise: "opponentNotDown" },
};

/** The first rule broken, in the order of REQ-42; the snapshot is the match after the draft's script. */
export function refusalReason(
  draft: Draft,
  { value, context }: MatchSnapshot,
  { wrestler, move }: Card,
): Reason | undefined {
  const opponent = value[opponentOf(wrestler)];
  if (value.hero === "defeated" || value.villain === "defeated") return "matchOver";
  if (draft.script.length === draft.contract.beats) return "everyBeatFilled";
  if (value[wrestler] === "down") return "wrestlerDown";
  if (value[wrestler] === "dazed" && move !== "strike" && move !== "comeback") return "wrestlerDazed";
  if (copiesLeft(draft, wrestler)[move] === undefined) return "noneLeft";
  const { conditions, otherwise } = opponentNeeded[move];
  if (!conditions.includes(opponent)) return otherwise;
  if (move === "comeback" && context.tension < 3) return "tensionBelow3";
  return undefined;
}

/** The match before its first beat. */
export const matchStart: MatchSnapshot = initialTransition(matchMachine)[0];

export function playCard(snapshot: MatchSnapshot, card: Card): MatchSnapshot {
  return transition(matchMachine, snapshot, eventOf(card))[0];
}

export function matchAfter(script: readonly Card[]): MatchSnapshot {
  return script.reduce(playCard, matchStart);
}

/** No hand holds a villain's comeback, so none is ever placed: every card of a script is a match event. */
const eventOf = ({ wrestler, move }: Card) => ({ type: move, wrestler }) as MatchEvent;

/** The copies left per move; as in a contract's hand, a move with no copy is absent. */
function copiesLeft({ contract, script }: Draft, wrestler: Wrestler): Hand[Wrestler] {
  const placed = (move: string) =>
    script.filter((card) => card.wrestler === wrestler && card.move === move).length;
  return Object.fromEntries(
    Object.entries(contract.hand[wrestler])
      .map(([move, copies]) => [move, copies - placed(move)] as const)
      .filter(([, left]) => left > 0),
  );
}
