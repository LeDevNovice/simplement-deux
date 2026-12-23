import { describe, expect, it } from "vitest";

import { type Board, layCard, listLayable, viewBoard } from "./board.ts";
import { contracts } from "./contract.ts";
import { type Card, everyCard, placeCard, startScript, viewDraft } from "./draft.ts";
import { solve } from "./solver.ts";

const firstNight = contracts[0]!;

/** The oracle: the cards placed one by one, up to the first one refused. */
function placedOneByOne(cards: readonly Card[]) {
  let draft = startScript(firstNight);
  for (const [index, card] of cards.entries()) {
    const placed = placeCard(draft, card);
    if (placed.tag === "refused") return { draft, toMend: cards.slice(index), mendReason: placed.reason };
    draft = placed;
  }
  return { draft, toMend: [], mendReason: undefined };
}

/** Every script that fulfils "Premier soir", on its board; one test each, so that none nears the time limit. */
const everyScript = solve(firstNight).map(({ script }, index) => {
  const { draft, toMend } = placedOneByOne(script);
  const board: Board = { tag: "board", draft, toMend };
  return { number: index + 1, script, board };
});

const beats = Array.from({ length: firstNight.beats }, (_, index) => index + 1);

describe("board of every script fulfilling Premier soir", () => {
  it("REQ-39 AC-29 covers its 14 scripts", () => {
    expect(everyScript).toHaveLength(14);
  });

  it.each(everyScript)(
    "REQ-61 REQ-62 script $number: each beat, each layable card, gives the match of the cards placed one by one",
    ({ script, board }) => {
      for (const beat of beats) {
        const layable = listLayable(board, beat);
        expect(layable.map(({ card }) => card)).toContainEqual(script[beat - 1]);
        for (const { card, view } of layable) {
          const { draft, toMend, mendReason } = placedOneByOne(script.with(beat - 1, card));
          const changed = layCard(board, beat, card);
          expect(changed).toEqual({ tag: "board", draft, toMend });
          if (changed.tag === "refused") continue;
          const seen = viewBoard(changed);
          expect(seen.mendReason).toBe(mendReason);
          expect(seen.beats.at(-1)?.view).toEqual(viewDraft(draft));
          expect(seen.beats[beat - 1]?.view).toEqual(view);
          expect(seen.beats.reduce((sum, { gain }) => sum + gain, 0)).toBe(viewDraft(draft).fervour);
        }
      }
    },
  );

  it.each(everyScript)(
    "REQ-65 script $number: lists, for each beat, every card that can be laid and no other",
    ({ board }) => {
      for (const beat of beats) {
        const accepted = everyCard.filter((card) => layCard(board, beat, card).tag === "board");
        expect(listLayable(board, beat).map(({ card }) => card)).toEqual(accepted);
      }
    },
  );
});
