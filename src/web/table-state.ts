import {
  type Board,
  type Card,
  type Contract,
  type Refusal,
  layCard,
  listLayable,
  startBoard,
} from "../modules/match/index.ts";

/** What the host talks about: the contract just picked, the card just laid, or the one just refused. */
type Said =
  | { readonly tag: "picked" }
  | { readonly tag: "laid"; readonly beat: number }
  | { readonly tag: "refused"; readonly card: Card; readonly reason: Refusal["reason"] };

export type TableState = { readonly board: Board; readonly said: Said };

export type TableAction =
  { readonly type: "pick"; readonly contract: Contract } | { readonly type: "tap"; readonly card: Card };

export function startTable(contract: Contract): TableState {
  return { board: startBoard(contract), said: { tag: "picked" } };
}

export function reduceTable(table: TableState, action: TableAction): TableState {
  if (action.type === "pick") return startTable(action.contract);
  const { card } = action;
  const beat = beatToLay(table);
  const laid = layCard(table.board, beat, card);
  return laid.tag === "refused"
    ? { ...table, said: { tag: "refused", card, reason: laid.reason } }
    : { board: laid, said: { tag: "laid", beat } };
}

/** Whether a tap would lay the card (REQ-65). */
export function isRaised(table: TableState, card: Card): boolean {
  return listLayable(table.board, beatToLay(table)).some((layable) => isSameCard(layable.card, card));
}

export const isSameCard = (one: Card, other: Card): boolean =>
  one.wrestler === other.wrestler && one.move === other.move;

/** The beat after the match so far; once the match has no next beat, every card is refused there with the reason. */
const beatToLay = ({ board }: TableState): number => board.draft.script.length + 1;
