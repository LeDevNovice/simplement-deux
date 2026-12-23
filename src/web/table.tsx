import { useReducer } from "react";

import {
  type Board,
  type BoardView,
  type Contract,
  listContracts,
  viewBoard,
} from "../modules/match/index.ts";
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
  const view = viewBoard(table.board);
  const { fervour, tension } = view.beats.at(-1)?.view ?? { fervour: 0, tension: 0 };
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
      <div className="goal">
        <h1>{`${wrestlerText[winner]} doit gagner au temps ${beats}. Amène le pion jusqu'à ${target} !`}</h1>
        <Flames tension={tension} />
      </div>
      <Track contract={contract} fervour={fervour} />
      <BoardPlaces board={table.board} view={view} />
      <div className="host">
        <img src={hostArt} alt="Le présentateur" />
        <p role="status">{hostText(table)}</p>
      </div>
      <Hand table={table} onTap={(card) => dispatch({ type: "tap", card })} />
    </main>
  );
}

/** One place per beat, with its card or its number; the chosen beat has the white frame (REQ-67). */
function BoardPlaces({ board, view }: { readonly board: Board; readonly view: BoardView }) {
  const { beats, nextBeat: chosenBeat } = view;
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
        const { card, view: after, gain } = laid;
        const name = [
          `Temps ${beat} : ${nameText[card.wrestler].toLowerCase()}, ${moveText[card.move]}`,
          `souffle héros ${after.hero.stamina}, méchant ${after.villain.stamina}`,
          ...(gain === 0 ? [] : [`ferveur ${gainText(gain)}`]),
        ].join(" ; ");
        return (
          <li key={beat}>
            <span role="img" aria-label={name}>
              <CardFace card={card} nearFall={after[opponentOf(card.wrestler)].condition !== "defeated"} />
              <span className="token hero">{after.hero.stamina}</span>
              <span className="token villain">{after.villain.stamina}</span>
              {gain !== 0 && <span className="gain">{gainText(gain)}</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/** The fervour won or lost on a beat, as printed on its card: `+3`, `−3`. */
const gainText = (gain: number) => (gain > 0 ? `+${gain}` : `−${-gain}`);

type TrackProps = { readonly contract: Contract; readonly fervour: number };

/** From 0 to the maximum; every fifth place has its number, like the target and the maximum (REQ-69). */
function Track({ contract: { target, maximum }, fervour }: TrackProps) {
  const kindOf = (place: number) =>
    place === target ? "target" : place === maximum ? "maximum" : place % 5 === 0 ? "numbered" : "blank";
  const pawnPlace = Math.min(fervour, maximum);
  return (
    <div
      className="track"
      role="img"
      aria-label={`Ferveur ${fervour} : objectif ${target}, maximum ${maximum}`}
    >
      {countFrom(0, maximum).map((place) => (
        <span key={place} className={kindOf(place)}>
          {kindOf(place) !== "blank" && place}
          {place === pawnPlace && <i className="pawn" />}
        </span>
      ))}
    </div>
  );
}

const flameCount = 6;

/** The tension as flames out of six, the lit ones first (REQ-69). */
function Flames({ tension }: { readonly tension: number }) {
  return (
    <p className="flames" role="img" aria-label={`Tension ${tension} sur ${flameCount}`}>
      Tension
      {countFrom(1, flameCount).map((flame) => (
        <i key={flame} className={flame <= tension ? "flame lit" : "flame"} />
      ))}
    </p>
  );
}

const countFrom = (first: number, last: number) =>
  Array.from({ length: last - first + 1 }, (_, index) => first + index);
