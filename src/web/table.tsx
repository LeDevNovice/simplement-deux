import { type Contract, listContracts } from "../modules/match/index.ts";
import hostArt from "./art/host.svg";
import { contractText, wrestlerText } from "./text.ts";

type TableProps = { readonly contract: Contract; readonly onPick: (contract: Contract) => void };

/** The table behind the lid: the contracts, the goal, the track, the board and the host (REQ-60). */
export function Table({ contract, onPick }: TableProps) {
  const { name, winner, beats, target } = contract;
  return (
    <main className="table">
      <nav className="contracts" aria-label="Contrats">
        {listContracts().map((each) => (
          <button
            key={each.name}
            type="button"
            aria-pressed={each.name === name}
            onClick={() => onPick(each)}
          >
            {each.name}
            <small>{contractText[each.name]?.level}</small>
          </button>
        ))}
      </nav>
      <h1>{`${wrestlerText[winner]} doit gagner au temps ${beats}. Amène le pion jusqu'à ${target} !`}</h1>
      <Track contract={contract} />
      <ol className="board" aria-label="Plateau">
        {countFrom(1, beats).map((beat) => (
          <li key={beat}>
            {beat}
            {beat === beats && <small>Fin</small>}
          </li>
        ))}
      </ol>
      <div className="host">
        <img src={hostArt} alt="Le présentateur" />
        <p role="status">{contractText[name]?.hint}</p>
      </div>
    </main>
  );
}

/** From 0 to the maximum; every fifth place has its number, like the target and the maximum. */
function Track({ contract: { target, maximum } }: Pick<TableProps, "contract">) {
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
