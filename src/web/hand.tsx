import type { CSSProperties } from "react";

import type { Card, Move, Wrestler } from "../modules/match/index.ts";
import { CardFace } from "./card.tsx";
import { copiesLeft, isRaised, type TableState } from "./table-state.ts";
import { moveText, nameText } from "./text.ts";

type HandProps = { readonly table: TableState; readonly onTap: (card: Card) => void };

const wrestlers: readonly Wrestler[] = ["hero", "villain"];

/** A pile per card of the contract, hero then villain, counted before the chosen beat; its place stays once none is left
 * (REQ-65, REQ-66, REQ-82). */
export function Hand({ table, onTap }: HandProps) {
  const { draft } = table.board;
  const left = copiesLeft(table);
  return (
    <section
      className="hand"
      aria-label="Cartes en main"
      style={
        {
          "--piles": wrestlers.flatMap((wrestler) => Object.keys(draft.contract.hand[wrestler])).length,
        } as CSSProperties
      }
    >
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
