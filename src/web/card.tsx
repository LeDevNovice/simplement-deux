import type { Card } from "../modules/match/index.ts";
import { cardText } from "./text.ts";

/** The given illustrations, by file: one per wrestler and move, two for the pin (design.md › Look). */
const art = import.meta.glob<string>("./art/{hero,villain}-*.svg", { eager: true, import: "default" });

type CardFaceProps = { readonly card: Card; readonly nearFall?: boolean };

/** The picture and the name of a card; whoever shows it gives its accessible name. */
export function CardFace({ card: { wrestler, move }, nearFall = false }: CardFaceProps) {
  const picture = move === "pin" ? (nearFall ? "pin-near-fall" : "pin-three-count") : move;
  return (
    <span className={`card ${wrestler}`}>
      <img src={art[`./art/${wrestler}-${picture}.svg`]} alt="" />
      <b>{cardText[move]}</b>
    </span>
  );
}
