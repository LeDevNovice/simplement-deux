import type { CSSProperties } from "react";

import { type Card, type Move, type Wrestler, viewDraft } from "../modules/match/index.ts";
import { CardFace } from "./card.tsx";
import { isRaised, type TableState } from "./table-state.ts";
import { moveText, nameText } from "./text.ts";

type HandProps = { readonly table: TableState; readonly onTap: (card: Card) => void };

const wrestlers: readonly Wrestler[] = ["hero", "villain"];

/** A pile per card of the contract, hero then villain; its place stays once none is left (REQ-65, REQ-66). */
export function Hand({ table, onTap }: HandProps) {
  const { draft } = table.board;
  const left = viewDraft(draft).hand;
  return (
    <section className="hand" aria-label="Cartes en main">
      {wrestlers.map((wrestler) => (
        <div key={wrestler}>
          {(Object.keys(draft.contract.hand[wrestler]) as Move[]).map((move) => (
            <Pile
              key={move}
              card={{ wrestler, move }}
              copies={left[wrestler][move] ?? 0}
              raised={isRaised(table, { wrestler, move })}
              onTap={onTap}
            />
          ))}
        </div>
      ))}
    </section>
  );
}

type PileProps = Pick<HandProps, "onTap"> & {
  readonly card: Card;
  readonly copies: number;
  readonly raised: boolean;
};

function Pile({ card, copies, raised, onTap }: PileProps) {
  const count = copies === 0 ? "aucune carte" : copies === 1 ? "1 carte" : `${copies} cartes`;
  return (
    <button
      type="button"
      className={copies === 0 ? "used-up" : raised ? "raised" : "dimmed"}
      style={{ "--under": copies - 1 } as CSSProperties}
      aria-label={`${nameText[card.wrestler]}, ${moveText[card.move]} : ${count}${raised ? ", jouable" : ""}`}
      onClick={() => onTap(card)}
    >
      {copies > 0 && <CardFace card={card} />}
      {copies > 1 && <span className="copies">{`×${copies}`}</span>}
    </button>
  );
}
