import type { Contract } from "./contract.ts";
import {
  type Card,
  type Draft,
  type DraftView,
  everyCard,
  listPlayable,
  matchAfter,
  type MatchSnapshot,
  placeCard,
  type PlayableCard,
  type Reason,
  refusalReason,
  type Refusal,
  startScript,
  takeBack,
  viewDraft,
} from "./draft.ts";

/** What the page plays on: the match, then the kept cards that no longer follow it, in order. */
export type Board = {
  readonly tag: "board";
  readonly draft: Draft;
  readonly toMend: readonly Card[];
};

/** A card of the match, with the match after it and the change of the fervour at its beat. */
type BoardBeat = { readonly card: Card; readonly view: DraftView; readonly gain: number };

export type BoardView = {
  readonly beats: readonly BoardBeat[];
  readonly toMend: readonly Card[];
  /** Why the first card to mend is refused; absent if there is none. */
  readonly mendReason?: Reason;
  /** The first beat empty or to mend, counting from 1; absent if there is none or the match is over. */
  readonly nextBeat?: number;
};

export function startBoard(contract: Contract): Board {
  return { tag: "board", draft: startScript(contract), toMend: [] };
}

/** Replaces the card of a beat, or fills the first empty one; the cards of the later beats are kept. */
export function layCard({ draft, toMend }: Board, beat: number, card: Card): Board | Refusal {
  if (comesTooLate(draft, beat)) return { tag: "refused", reason: "earlierBeatFirst" };
  const placed = placeCard(draftBefore(draft, beat), card);
  if (placed.tag === "refused") return placed;
  return follow(placed, [...draft.script, ...toMend].slice(beat));
}

/** Every card `layCard` would accept on a beat, and no other, each seen right after that beat. */
export function listLayable({ draft }: Board, beat: number): readonly PlayableCard[] {
  return comesTooLate(draft, beat) ? [] : listPlayable(draftBefore(draft, beat));
}

/** Whether the beat is after the first one empty or to mend (REQ-63). */
const comesTooLate = (draft: Draft, beat: number): boolean => beat > draft.script.length + 1;

/** The kept cards placed again, in order, up to the first one refused. */
function follow(draft: Draft, kept: readonly Card[]): Board {
  const [card, ...rest] = kept;
  if (card === undefined) return { tag: "board", draft, toMend: [] };
  const placed = placeCard(draft, card);
  if (placed.tag === "refused") return { tag: "board", draft, toMend: kept };
  return follow(placed, rest);
}

export function viewBoard({ draft, toMend }: Board): BoardView {
  const beats = draft.script.map((card, index) => {
    const view = viewDraft(draftBefore(draft, index + 2));
    return { card, view, gain: view.fervour - viewDraft(draftBefore(draft, index + 1)).fervour };
  });
  const [firstToMend] = toMend;
  const matchSoFar = matchAfter(draft.script);
  const mendReason = firstToMend && refusalReason(draft, matchSoFar, firstToMend);
  return {
    beats,
    toMend,
    ...(mendReason && { mendReason }),
    ...(canGoOn(draft, matchSoFar) && { nextBeat: draft.script.length + 1 }),
  };
}

/** The draft before a beat; `takeBack` refuses an empty script only, which has nothing to take back. */
function draftBefore(draft: Draft, beat: number): Draft {
  const taken = takeBack(draft, beat);
  return taken.tag === "refused" ? draft : taken;
}

/** Whether the match has a next beat; the two reasons against it hold for any card and come first (REQ-42). */
function canGoOn(draft: Draft, matchSoFar: MatchSnapshot): boolean {
  const reasons = everyCard.map((card) => refusalReason(draft, matchSoFar, card));
  return !reasons.includes("matchOver") && !reasons.includes("everyBeatFilled");
}
