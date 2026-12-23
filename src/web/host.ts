import { type Board, type Card, type Refusal, type Wrestler, viewBoard } from "../modules/match/index.ts";
import { isSameCard, type TableState } from "./table-state.ts";
import { contractText, moveText, wrestlerText } from "./text.ts";

/** What the host says of the last thing the player did (design.md › What the host says). */
export function hostText({ board, said }: TableState): string {
  switch (said.tag) {
    case "picked": {
      const { name } = board.draft.contract;
      const welcome = name === "Premier soir" ? "Bienvenue ! Les cartes relevées sont jouables. " : "";
      return `${welcome}${contractText[name]?.hint}`;
    }
    case "laid":
      return laidText(board, said.beat);
    case "refused":
      return refusalText[said.reason](said.card, board);
  }
}

/** What the card of a beat does in the ring, then the tension if it rose. */
function laidText(board: Board, beat: number): string {
  const beats = viewBoard(board).beats.slice(0, beat);
  const laid = beats.pop();
  if (laid === undefined) throw new Error(`no card laid on beat ${beat}`);
  const { card, view, gain } = laid;
  const actor = wrestlerText[card.wrestler];
  const other = wrestlerText[opponentOf(card.wrestler)];
  const tensionBefore = beats.at(-1)?.view.tension ?? 0;
  const ringText = () => {
    switch (card.move) {
      case "strike":
        return `Et ${actor.toLowerCase()} frappe ! ${other} voit des étoiles.`;
      case "slam":
        return `Quelle projection ! ${other} est au tapis.`;
      case "taunt":
        return `${actor} nargue la salle… et ${other.toLowerCase()} se relève !`;
      case "finisher":
        return beats.some((earlier) => isSameCard(earlier.card, card))
          ? "Encore ce finisher ? La salle l'a déjà vu."
          : `Finisher ! ${other} s'écroule, la salle est debout !`;
      case "comeback":
        return `Le comeback ! ${tensionBefore} de tension d'un coup : +${gain} de ferveur !`;
      case "pin": {
        if (view[opponentOf(card.wrestler)].condition === "defeated")
          return `Un… deux… trois ! C'est fini, ${actor.toLowerCase()} gagne !`;
        return `Un… deux… Simplement deux !${gain < 0 ? " La salle n'y croit plus." : ""}`;
      }
    }
  };
  return view.tension > tensionBefore ? `${ringText()} Ça gronde : tension ${view.tension} !` : ringText();
}

/** Why a card is refused (design.md › Refusals); the page never asks for what the two last ones refuse. */
const refusalText: Record<Refusal["reason"], (card: Card, board: Board) => string> = {
  matchOver: () => "Le match est déjà fini.",
  everyBeatFilled: () => "Tous les temps sont remplis. Lance le match, ou retire une carte.",
  wrestlerDown: ({ wrestler }) => `${wrestlerText[wrestler]} est au sol : il ne peut rien faire.`,
  wrestlerDazed: ({ wrestler }) =>
    `${wrestlerText[wrestler]} est sonné : il ne peut que frapper ou faire un comeback.`,
  noneLeft: ({ wrestler, move }) =>
    `Il ne reste plus de carte « ${moveText[move]} » pour ${wrestlerText[wrestler].toLowerCase()}.`,
  opponentNotStanding: (card) => opponentMustBe(card, "debout"),
  opponentNotDazed: (card) => opponentMustBe(card, "sonné"),
  opponentNotDazedOrDown: (card) => opponentMustBe(card, "sonné ou au sol"),
  opponentNotDown: (card) => opponentMustBe(card, "au sol"),
  tensionBelow3: () => "Impossible : il faut au moins 3 de tension.",
  earlierBeatFirst: (_, { draft }) => `Le temps ${draft.script.length + 1} vient d'abord.`,
  beatsEmpty: (_, { draft }) => `Il reste ${draft.contract.beats - draft.script.length} temps à remplir.`,
  scriptEmpty: () => "Le script est vide.",
};

const opponentMustBe = ({ wrestler }: Card, condition: string): string =>
  `Impossible : ${wrestlerText[opponentOf(wrestler)].toLowerCase()} doit être ${condition}.`;

export const opponentOf = (wrestler: Wrestler): Wrestler => (wrestler === "hero" ? "villain" : "hero");
