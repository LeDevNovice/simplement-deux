import { type Board, type Card, type Refusal, type Wrestler, viewBoard } from "../modules/match/index.ts";
import { isSameCard, isStuck, type TableState } from "./table-state.ts";
import { cardText, contractText, moveText, wrestlerText } from "./text.ts";

/** What the host says of the last thing the player did (design.md › What the host says). */
export function hostText(table: TableState): string {
  const { board, said } = table;
  switch (said.tag) {
    case "picked": {
      const { name } = board.draft.contract;
      const welcome = name === "Premier soir" ? "Bienvenue ! Les cartes relevées sont jouables. " : "";
      return `${welcome}${contractText[name]?.hint}`;
    }
    case "laid": {
      const firstToMend = board.toMend.length > 0 && board.draft.script.length + 1;
      const mend = firstToMend ? ` Mais la suite coince au temps ${firstToMend}.` : "";
      return `${laidText(board, said.beat)}${mend}${isStuck(table) ? ` ${stuckText}` : ""}`;
    }
    case "refused":
      return refusalText[said.reason](said.card, board);
    case "chosen": {
      const { draft, toMend } = board;
      const held = [...draft.script, ...toMend][said.beat - 1];
      if (held === undefined) throw new Error(`no card on beat ${said.beat}`);
      return `Temps ${said.beat} : quelle carte à la place de « ${cardText[held.move]} » ? La suite reste sur le plateau.`;
    }
    case "earlierBeatFirst":
      return earlierBeatFirst(board);
    case "stuck":
      return stuckText;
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

/** No card fits the chosen beat while the match is not written (REQ-55). */
const stuckText = "Aucune carte ne passe ici. Change un temps plus tôt.";

/** Once the match is over or every beat is filled (design.md › What the host says). */
const written = "Le match est écrit. Touche une carte du plateau pour la changer.";

/** Why a card is refused (design.md › Refusals); the page never asks for what the two last ones refuse. */
const refusalText: Record<Refusal["reason"], (card: Card, board: Board) => string> = {
  matchOver: () => written,
  everyBeatFilled: () => written,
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
  earlierBeatFirst: (_, board) => earlierBeatFirst(board),
  beatsEmpty: (_, { draft }) => `Il reste ${draft.contract.beats - draft.script.length} temps à remplir.`,
  scriptEmpty: () => "Le script est vide.",
};

/** The first beat empty or to mend comes first (REQ-63). */
const earlierBeatFirst = ({ draft }: Board): string => `Le temps ${draft.script.length + 1} vient d'abord.`;

const opponentMustBe = ({ wrestler }: Card, condition: string): string =>
  `Impossible : ${wrestlerText[opponentOf(wrestler)].toLowerCase()} doit être ${condition}.`;

export const opponentOf = (wrestler: Wrestler): Wrestler => (wrestler === "hero" ? "villain" : "hero");
