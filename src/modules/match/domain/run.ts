import type { Contract, Wrestler } from "./contract.ts";
import {
  type Card,
  type Draft,
  type MatchView,
  matchStart,
  playCard,
  type Refusal,
  viewMatch,
  viewSnapshot,
} from "./draft.ts";

/** One beat of the play-by-play: the card played, and the match after it. */
export type PlayedBeat = MatchView & { readonly card: Card };

/** What a failed run lacks (product.md §2.6). */
export type MissingPart =
  | { readonly part: "wrongWinner" }
  | { readonly part: "endedEarly"; readonly beat: number }
  | { readonly part: "didNotEnd" };

export type Outcome =
  | {
      readonly tag: "fulfilled";
      readonly fervour: number;
      readonly targetReached: boolean;
      readonly perfectMatch: boolean;
    }
  | { readonly tag: "failed"; readonly missing: readonly MissingPart[] };

/** The beat that raised the fervour the most, counting from 1, and by how much. */
export type StrongestMoment = { readonly beat: number; readonly raise: number };

export type MatchRun = {
  readonly tag: "run";
  readonly playByPlay: readonly PlayedBeat[];
  readonly outcome: Outcome;
  /** Undefined when no beat raised the fervour. */
  readonly strongestMoment: StrongestMoment | undefined;
};

/** Plays the whole script again; refused while the match is not over and a beat is empty. */
export function runMatch({ contract, script }: Draft): MatchRun | Refusal {
  const end = viewMatch(script);
  const winner = winnerOf(end);
  if (winner === undefined && script.length < contract.beats) return { tag: "refused", reason: "beatsEmpty" };
  const playByPlay = playEachBeat(script);
  return {
    tag: "run",
    playByPlay,
    outcome: judge(contract, end, script.length),
    strongestMoment: strongestMomentOf(playByPlay),
  };
}

/** The winner first, then the last beat (REQ-34); without an end, there is no winner to blame. */
function missingParts(contract: Contract, winner: Wrestler | undefined, lastBeat: number): MissingPart[] {
  if (winner === undefined) return [{ part: "didNotEnd" }];
  return [
    ...(winner === contract.winner ? [] : [{ part: "wrongWinner" } as const]),
    ...(lastBeat === contract.beats ? [] : [{ part: "endedEarly", beat: lastBeat } as const]),
  ];
}

function playEachBeat(script: readonly Card[]): readonly PlayedBeat[] {
  let snapshot = matchStart;
  return script.map((card) => {
    snapshot = playCard(snapshot, card);
    return { card, ...viewSnapshot(snapshot) };
  });
}

/** The outcome of a match that stops at `lastBeat`, seen after it. */
export function judge(contract: Contract, end: MatchView, lastBeat: number): Outcome {
  const { target, maximum } = contract;
  const { fervour } = end;
  const missing = missingParts(contract, winnerOf(end), lastBeat);
  if (missing.length > 0) return { tag: "failed", missing };
  return {
    tag: "fulfilled",
    fervour,
    targetReached: fervour >= target,
    perfectMatch: fervour === maximum,
  };
}

function winnerOf({ hero, villain }: MatchView): Wrestler | undefined {
  if (villain.condition === "defeated") return "hero";
  if (hero.condition === "defeated") return "villain";
  return undefined;
}

/** The earliest beat if several are equal (REQ-57). */
function strongestMomentOf(playByPlay: readonly PlayedBeat[]): StrongestMoment | undefined {
  const raises = playByPlay.map(({ fervour }, index) => fervour - (playByPlay[index - 1]?.fervour ?? 0));
  const raise = Math.max(...raises);
  return raise > 0 ? { beat: raises.indexOf(raise) + 1, raise } : undefined;
}
