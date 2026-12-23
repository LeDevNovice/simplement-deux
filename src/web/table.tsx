import { useReducer } from "react";

import { type Board, type Contract, listContracts, viewBoard } from "../modules/match/index.ts";
import hostArt from "./art/host.svg";
import { CardFace } from "./card.tsx";
import { Hand } from "./hand.tsx";
import { hostText, opponentOf } from "./host.ts";
import { reduceTable, startTable } from "./table-state.ts";
import { contractText, moveText, nameText, wrestlerText } from "./text.ts";

/** The table behind the lid: the contracts, the goal, the track, the board, the host and the hand (REQ-60). */
export function Table({ firstContract }: { readonly firstContract: Contract }) {
  const [table, dispatch] = useReducer(reduceTable, firstContract, startTable);
  const { contract } = table.board.draft;
  const { name, winner, beats, target } = contract;
  return (
    <main className="table">
      <nav className="contracts" aria-label="Contrats">
        {listContracts().map((each) => (
          <button
            key={each.name}
            type="button"
            aria-pressed={each.name === name}
            onClick={() => dispatch({ type: "pick", contract: each })}
          >
            {each.name}
            <small>{contractText[each.name]?.level}</small>
          </button>
        ))}
      </nav>
      <h1>{`${wrestlerText[winner]} doit gagner au temps ${beats}. Amène le pion jusqu'à ${target} !`}</h1>
      <Track contract={contract} />
      <BoardPlaces board={table.board} />
      <div className="host">
        <img src={hostArt} alt="Le présentateur" />
        <p role="status">{hostText(table)}</p>
      </div>
      <Hand table={table} onTap={(card) => dispatch({ type: "tap", card })} />
    </main>
  );
}

/** One place per beat, with its card or its number; the chosen beat has the white frame (REQ-67). */
function BoardPlaces({ board }: { readonly board: Board }) {
  const { beats, nextBeat: chosenBeat } = viewBoard(board);
  const lastBeat = board.draft.contract.beats;
  return (
    <ol className="board" aria-label="Plateau">
      {countFrom(1, lastBeat).map((beat) => {
        const laid = beats[beat - 1];
        if (laid === undefined)
          return (
            <li key={beat} aria-current={beat === chosenBeat ? "step" : undefined}>
              {beat}
              {beat === lastBeat && <small>Fin</small>}
            </li>
          );
        const { card, view } = laid;
        const name = `Temps ${beat} : ${nameText[card.wrestler].toLowerCase()}, ${moveText[card.move]}`;
        return (
          <li key={beat}>
            <span role="img" aria-label={name}>
              <CardFace card={card} nearFall={view[opponentOf(card.wrestler)].condition !== "defeated"} />
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/** From 0 to the maximum; every fifth place has its number, like the target and the maximum. */
function Track({ contract: { target, maximum } }: { readonly contract: Contract }) {
  const kindOf = (place: number) =>
    place === target ? "target" : place === maximum ? "maximum" : place % 5 === 0 ? "numbered" : undefined;
  return (
    <div className="track" role="img" aria-label={`Ferveur : objectif ${target}, maximum ${maximum}`}>
      {countFrom(0, maximum).map((place) => (
        <span key={place} className={kindOf(place)}>
          {kindOf(place) && place}
        </span>
      ))}
    </div>
  );
}

const countFrom = (first: number, last: number) =>
  Array.from({ length: last - first + 1 }, (_, index) => first + index);
