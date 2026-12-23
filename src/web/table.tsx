import { useEffect, useReducer, useState } from "react";

import {
  type BoardView,
  type Card,
  type Contract,
  listContracts,
  viewBoard,
} from "../modules/match/index.ts";
import hostArt from "./art/host.svg";
import { CardFace } from "./card.tsx";
import { Hand } from "./hand.tsx";
import { hostText, opponentOf, outcomeText } from "./host.ts";
import { keepRecord, readRecords } from "./records.ts";
import { Rulebook } from "./rulebook.tsx";
import { judgedRun, nextContract, reduceTable, startTable, type TableState } from "./table-state.ts";
import { conditionText, contractText, moveText, nameText, wrestlerText } from "./text.ts";

/** The table behind the lid: the contracts and their records, `Annuler`, `Règles` and the goal, the track, the board, the host and the hand (REQ-60). */
export function Table({ firstContract }: { readonly firstContract: Contract }) {
  const [table, dispatch] = useReducer(reduceTable, firstContract, startTable);
  const { contract } = table.board.draft;
  const { name, winner, beats, target } = contract;
  const view = viewBoard(table.board);
  const { fervour, tension } = view.beats.at(-1)?.view ?? { fervour: 0, tension: 0 };
  const next = nextContract(table);
  const [records, setRecords] = useState(() => readRecords(deviceStorage));
  const [rulesOpen, setRulesOpen] = useState(false);
  useEffect(() => {
    const outcome = judgedRun(table)?.outcome;
    if (outcome?.tag === "fulfilled") setRecords(keepRecord(deviceStorage, name, outcome.fervour));
  }, [table, name]);
  return (
    <main className="table">
      <div className="top">
        <nav className="contracts" aria-label="Contrats">
          {listContracts().map((each) => (
            <button
              key={each.name}
              type="button"
              aria-pressed={each.name === name}
              onClick={() => dispatch({ type: "pick", contract: each })}
            >
              {each.name}
              {records[each.name] === undefined ? (
                <small className="level">{contractText[each.name]?.level}</small>
              ) : (
                <small>{`Record ${records[each.name]}`}</small>
              )}
            </button>
          ))}
        </nav>
        <div className="tools">
          <button
            type="button"
            className="tool"
            disabled={table.previous === undefined}
            onClick={() => dispatch({ type: "undo" })}
          >
            Annuler
          </button>
          <button type="button" className="tool" onClick={() => setRulesOpen(true)}>
            Règles
          </button>
        </div>
        <div className="goal">
          <h1>{`${wrestlerText[winner]} doit gagner au temps ${beats}. Amène le pion jusqu'à ${target} !`}</h1>
          <Flames tension={tension} />
        </div>
      </div>
      <Track contract={contract} fervour={fervour} />
      <BoardPlaces table={table} view={view} onChoose={(beat) => dispatch({ type: "choose", beat })} />
      <div className="host">
        <img src={hostArt} alt="Le présentateur" />
        <div className="bubble">
          <p role="status">
            {hostText(table)}
            {outcomeText(table).map((sentence) => (
              <span key={sentence} className="outcome">{` ${sentence}`}</span>
            ))}
          </p>
          {next !== undefined && (
            <button type="button" className="main" onClick={() => dispatch({ type: "pick", contract: next })}>
              Défi suivant
            </button>
          )}
          <button type="button" className="tool" onClick={() => dispatch({ type: "clear" })}>
            Ranger les cartes
          </button>
        </div>
      </div>
      <Hand table={table} onTap={(card) => dispatch({ type: "tap", card })} />
      {rulesOpen && <Rulebook contract={contract} onClose={() => setRulesOpen(false)} />}
    </main>
  );
}

/** The device's storage; getting it throws where the device refuses it (REQ-75). */
const deviceStorage = () => window.localStorage;

type BoardPlacesProps = {
  readonly table: TableState;
  readonly view: BoardView;
  readonly onChoose: (beat: number) => void;
};

/** One place per beat, with its card or its number, that a tap chooses; the chosen beat has the white frame (REQ-67). */
function BoardPlaces({ table: { board, chosenBeat }, view, onChoose }: BoardPlacesProps) {
  const lastBeat = board.draft.contract.beats;
  return (
    <ol className="board" aria-label="Plateau">
      {countFrom(1, lastBeat).map((beat) => (
        <li key={beat} aria-current={beat === chosenBeat ? "step" : undefined}>
          <button type="button" onClick={() => onChoose(beat)}>
            <Place beat={beat} lastBeat={lastBeat} view={view} />
          </button>
        </li>
      ))}
    </ol>
  );
}

type PlaceProps = { readonly beat: number; readonly lastBeat: number; readonly view: BoardView };

/** A card of the match, named with the condition and the stamina of both wrestlers after it (REQ-44), a card to mend
 * (REQ-64), or the number of an empty beat. */
function Place({ beat, lastBeat, view: { beats, toMend, mendReason } }: PlaceProps) {
  const laid = beats[beat - 1];
  const cardName = (card: Card) =>
    `Temps ${beat} : ${nameText[card.wrestler].toLowerCase()}, ${moveText[card.move]}`;
  if (laid === undefined) {
    const mended = toMend[beat - 1 - beats.length];
    if (mended === undefined)
      return (
        <>
          {beat}
          {beat === lastBeat && <small>Fin</small>}
        </>
      );
    const { state, tag, name } =
      mendReason === "matchOver" ? leftOver : beat === beats.length + 1 ? blocked : waiting;
    return (
      <span role="img" className={`to-mend ${state}`} aria-label={`${cardName(mended)} ; ${name}`}>
        <CardFace card={mended} />
        <span className="mend">{tag}</span>
      </span>
    );
  }
  const { card, view: after, gain } = laid;
  const name = [
    cardName(card),
    ...wrestlers.map(
      (wrestler) =>
        `${nameText[wrestler].toLowerCase()} ${conditionText[after[wrestler].condition]}, souffle ${after[wrestler].stamina}`,
    ),
    ...(gain === 0 ? [] : [`ferveur ${gainText(gain)}`]),
  ].join(" ; ");
  return (
    <span role="img" aria-label={name}>
      <CardFace card={card} nearFall={after[opponentOf(card.wrestler)].condition !== "defeated"} />
      <span className="token hero">{after.hero.stamina}</span>
      <span className="token villain">{after.villain.stamina}</span>
      {gain !== 0 && <span className="gain">{gainText(gain)}</span>}
    </span>
  );
}

const wrestlers = ["hero", "villain"] as const;

/** The first card to mend, the next ones, or all of them once the match is over (design.md › Card on the board); the
 * accessible name says the state in full. */
const blocked = { state: "blocked", tag: "Bloquée", name: "bloquée" };
const waiting = { state: "waiting", tag: "Attend", name: "en attente" };
const leftOver = { state: "left-over", tag: "En trop", name: "en trop" };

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
