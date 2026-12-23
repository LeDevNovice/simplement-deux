import { createInterface } from "node:readline/promises";

import {
  type Contract,
  type Finish,
  type Hand,
  type Move,
  type Wrestler,
  listContracts,
  pickContract,
} from "../application/contracts.ts";
import {
  type Card,
  type Draft,
  type DraftView,
  type Reason,
  placeCard,
  startScript,
  viewDraft,
} from "../application/draft.ts";

const winnerText: Record<Wrestler, string> = { hero: "le héros gagne", villain: "le méchant gagne" };
const wrestlerText: Record<Wrestler, string> = { hero: "Le héros", villain: "Le méchant" };
const nameText: Record<Wrestler, string> = { hero: "Héros", villain: "Méchant" };
const cardsOfText: Record<Wrestler, string> = { hero: "Cartes du héros", villain: "Cartes du méchant" };
const finishText: Record<Finish, string> = { pinfall: "par tombé" };
const moveText: Record<Move, string> = {
  strike: "frappe",
  slam: "projection",
  taunt: "provocation",
  finisher: "finisher",
  comeback: "comeback",
  pin: "tombé",
};
const conditionText: Record<DraftView[Wrestler]["condition"], string> = {
  standing: "debout",
  dazed: "sonné",
  down: "au sol",
  defeated: "vaincu",
};
/** One sentence per move, in the order of design.md › Moves. */
const moveSentences: Record<Move, string> = {
  strike: "Frappe : si l'autre est debout, il est sonné et perd 1 souffle.",
  slam: "Projection : si l'autre est sonné, il tombe au sol et perd 2 souffles.",
  taunt: "Provocation : si l'autre est sonné ou au sol, il se relève, et le public réagit.",
  finisher:
    "Finisher : si l'autre est sonné, il tombe au sol et perd 3 souffles. Le public n'explose qu'au premier de chaque catcheur.",
  comeback:
    "Comeback : réservé au héros. Avec 3 de tension et le méchant debout, il le sonne, et toute la tension explose.",
  pin: "Tombé : si l'autre est au sol. À 0 souffle, c'est fini. Sinon il se dégage et reprend 1 souffle.",
};
/** Why a card is refused (design.md › Refusals). */
const refusalText: Record<Reason, (card: Card) => string> = {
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
};
const commandsText =
  "Commandes : 1, 2 ou 3, m (méchant) ou h (héros) suivi d'une action comme « m frappe », aide, contrats, quitter.";
const afterMoves =
  "La tension monte quand le méchant domine. Un catcheur sonné ne peut que frapper ou faire un comeback.";

function opponentMustBe({ wrestler }: Card, condition: string): string {
  const opponent = wrestlerText[wrestler === "hero" ? "villain" : "hero"].toLowerCase();
  return `Impossible : ${opponent} doit être ${condition}.`;
}

function contractListText(): string[] {
  return [
    "SIMPLEMENT DEUX",
    ...listContracts().map(
      (contract, index) =>
        `${index + 1}. ${contract.name} — ${winnerText[contract.winner]} — ${contract.beats} temps — objectif ${contract.target}`,
    ),
    "Choisis un contrat (1, 2 ou 3).",
  ];
}

function handText(hand: Hand, wrestler: Wrestler): string {
  const cards = Object.entries(hand[wrestler]).map(([move, copies]) => `${moveText[move as Move]} ${copies}`);
  return `${cardsOfText[wrestler]} : ${cards.join(", ") || "aucune"}`;
}

function movesText(contract: Contract): string[] {
  const inHand = (move: Move) => move in contract.hand.hero || move in contract.hand.villain;
  return [
    ...(Object.keys(moveSentences) as Move[]).filter(inHand).map((move) => moveSentences[move]),
    afterMoves,
  ];
}

function contractBlocks(contract: Contract): string[][] {
  return [
    [
      contract.name.toUpperCase(),
      `${wrestlerText[contract.winner]} doit gagner ${finishText[contract.finish]}, exactement au temps ${contract.beats}. Objectif : ${contract.target} de ferveur.`,
    ],
    [handText(contract.hand, "hero"), handText(contract.hand, "villain")],
    movesText(contract),
  ];
}

/** The script so far, without the fervour (REQ-45). */
function draftText(draft: Draft): string[] {
  const view = viewDraft(draft);
  const { beats } = draft.contract;
  const lastCard = draft.script.at(-1);
  const matchOver = view.hero.condition === "defeated" || view.villain.condition === "defeated";
  const wrestlerState = (wrestler: Wrestler) =>
    `${nameText[wrestler]} ${conditionText[view[wrestler].condition]} (souffle ${view[wrestler].stamina})`;
  return [
    lastCard === undefined
      ? `Script vide — ${beats} temps à remplir`
      : `Temps ${draft.script.length} sur ${beats} — ${nameText[lastCard.wrestler]} : ${moveText[lastCard.move]}`,
    `${wrestlerState("hero")} | ${wrestlerState("villain")} | Tension ${view.tension}`,
    ...(matchOver ? ["Le match est fini. Tape « lancer » pour le voir."] : []),
    handText(view.hand, "hero"),
    handText(view.hand, "villain"),
  ];
}

/** What was typed, without capitals, accents or spaces around. */
const plain = (typed: string) => typed.normalize("NFD").replace(/\p{M}/gu, "").trim().toLowerCase();

/** The card typed as `m frappe` or `h tombe`, in the form given by `plain`. */
function readCard(command: string): Card | undefined {
  const [letter, typedMove, ...rest] = command.split(/\s+/);
  const wrestler = letter === "h" ? "hero" : letter === "m" ? "villain" : undefined;
  const move = (Object.keys(moveText) as Move[]).find((each) => plain(moveText[each]) === typedMove);
  if (wrestler === undefined || move === undefined || rest.length > 0) return undefined;
  return { wrestler, move };
}

/** Plays the game on `input`, one typed line at a time, until `quitter` or the end of the input. */
export async function playInTerminal(
  input: NodeJS.ReadableStream,
  print: (line: string) => void,
): Promise<void> {
  /** Prints each block after a blank line. */
  const answer = (...blocks: string[][]) =>
    blocks.forEach((block) => ["", ...block].forEach((text) => print(text)));
  const lines = createInterface({ input, crlfDelay: Infinity });
  contractListText().forEach((text) => print(text));
  let draft: Draft | undefined;
  // Lines are read with `for await`: consecutive `question` calls lose piped lines (ADR-0004).
  for await (const line of lines) {
    const command = plain(line);
    if (command === "") continue;
    if (command === "quitter") break;
    const picked = /^\d+$/.test(command) ? pickContract(Number(command)) : undefined;
    const card = readCard(command);
    if (picked !== undefined && !("tag" in picked)) {
      if (draft === undefined) {
        draft = startScript(picked);
        answer(...contractBlocks(picked), draftText(draft));
      } else {
        answer(["Tu as déjà un contrat en cours. Tape « contrats » pour en changer."]);
      }
    } else if (command === "contrats") {
      draft = undefined;
      answer(contractListText());
    } else if (command === "aide") {
      answer(...(draft === undefined ? [] : [movesText(draft.contract)]), [commandsText]);
    } else if (draft !== undefined && card !== undefined) {
      const placed = placeCard(draft, card);
      if (placed.tag === "draft") {
        draft = placed;
        answer(draftText(draft));
      } else {
        answer([refusalText[placed.reason](card)]);
      }
    } else {
      answer([`Je n'ai pas compris. ${commandsText}`]);
    }
  }
}
