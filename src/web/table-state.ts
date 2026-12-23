import {
  type Board,
  type Card,
  type Contract,
  type DraftView,
  type MatchRun,
  type Refusal,
  layCard,
  listContracts,
  listLayable,
  runMatch,
  startBoard,
  takeBack,
  viewBoard,
  viewDraft,
} from "../modules/match/index.ts";

/** What the host talks about: the contract just picked, the card just laid or refused, the beat just chosen or refused,
 * or that no card fits the chosen beat. */
type Said =
  | { readonly tag: "picked" }
  | { readonly tag: "laid"; readonly beat: number }
  | { readonly tag: "refused"; readonly card: Card; readonly reason: Refusal["reason"] }
  | { readonly tag: "chosen"; readonly beat: number }
  | { readonly tag: "earlierBeatFirst" }
  | { readonly tag: "stuck" };

/** The board, where a tapped card goes (none once the match is written), what the host says, and the table before the
 * last card laid or the last clearing, back to the contract picked (REQ-70). */
export type TableState = {
  readonly board: Board;
  readonly chosenBeat?: number;
  readonly said: Said;
  readonly previous?: TableState;
};

export type TableAction =
  | { readonly type: "pick"; readonly contract: Contract }
  | { readonly type: "tap"; readonly card: Card }
  | { readonly type: "choose"; readonly beat: number }
  | { readonly type: "undo" }
  | { readonly type: "clear" };

export function startTable(contract: Contract): TableState {
  return withBoard(startBoard(contract), { tag: "picked" });
}

export function reduceTable(table: TableState, action: TableAction): TableState {
  switch (action.type) {
    case "pick":
      return startTable(action.contract);
    case "choose":
      return choose(table, action.beat);
    case "undo":
      return table.previous ?? table;
    case "clear":
      return { ...startTable(table.board.draft.contract), previous: table };
    case "tap": {
      const { card } = action;
      const beat = beatToLay(table);
      const laid = layCard(table.board, beat, card);
      if (laid.tag !== "refused") return { ...withBoard(laid, { tag: "laid", beat }), previous: table };
      return {
        ...table,
        said: isStuck(table) ? { tag: "stuck" } : { tag: "refused", card, reason: laid.reason },
      };
    }
  }
}

/** Any beat up to the first one empty or to mend (REQ-63, REQ-67); the host names the card it holds, or says that none
 * fits there (REQ-55). */
function choose(table: TableState, beat: number): TableState {
  const { draft, toMend } = table.board;
  if (beat > draft.script.length + 1) return { ...table, said: { tag: "earlierBeatFirst" } };
  const chosen = { ...table, chosenBeat: beat };
  if (isStuck(chosen)) return { ...chosen, said: { tag: "stuck" } };
  const held = beat <= draft.script.length + toMend.length;
  return held ? { ...chosen, said: { tag: "chosen", beat } } : chosen;
}

/** Whether no card fits the chosen beat while the match is not written (REQ-55). */
export const isStuck = (table: TableState): boolean =>
  viewBoard(table.board).nextBeat !== undefined && listLayable(table.board, beatToLay(table)).length === 0;

/** The match played again once the card just laid ends it or fills the last beat (REQ-56, REQ-72); none otherwise. */
export function judgedRun({ board, said }: TableState): MatchRun | undefined {
  if (said.tag !== "laid") return undefined;
  const run = runMatch(board.draft);
  return run.tag === "run" ? run : undefined;
}

/** The contract after a fulfilled one, for `Défi suivant`; none after the last (design.md › What the host says). */
export function nextContract(table: TableState): Contract | undefined {
  if (judgedRun(table)?.outcome.tag !== "fulfilled") return undefined;
  const contracts = listContracts();
  const { name } = table.board.draft.contract;
  return contracts[contracts.findIndex((contract) => contract.name === name) + 1];
}

/** Whether a tap would lay the card (REQ-65). */
export function isRaised(table: TableState, card: Card): boolean {
  return listLayable(table.board, beatToLay(table)).some((layable) => isSameCard(layable.card, card));
}

/** The copies of each card left before the chosen beat (REQ-82). */
export function copiesLeft(table: TableState): DraftView["hand"] {
  const { draft } = table.board;
  const before = takeBack(draft, beatToLay(table));
  return viewDraft(before.tag === "refused" ? draft : before).hand;
}

export const isSameCard = (one: Card, other: Card): boolean =>
  one.wrestler === other.wrestler && one.move === other.move;

/** The game chooses the first beat empty or to mend by itself (REQ-67). */
function withBoard(board: Board, said: Said): TableState {
  const { nextBeat } = viewBoard(board);
  return { board, ...(nextBeat !== undefined && { chosenBeat: nextBeat }), said };
}

/** The chosen beat; once none is, the beat after the match, where every card is refused with the reason. */
const beatToLay = ({ board, chosenBeat }: TableState): number => chosenBeat ?? board.draft.script.length + 1;
