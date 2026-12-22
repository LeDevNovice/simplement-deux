import { createInterface } from "node:readline/promises";

import {
  type Contract,
  type Finish,
  type Move,
  type Wrestler,
  listContracts,
  pickContract,
} from "../application/contracts.ts";

const winnerText: Record<Wrestler, string> = { hero: "le héros gagne", villain: "le méchant gagne" };
const wrestlerText: Record<Wrestler, string> = { hero: "Le héros", villain: "Le méchant" };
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
const commandsText = "Commandes : 1, 2 ou 3, aide, contrats, quitter.";
const afterMoves =
  "La tension monte quand le méchant domine. Un catcheur sonné ne peut que frapper ou faire un comeback.";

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

function handText(contract: Contract, wrestler: Wrestler): string {
  const cards = Object.entries(contract.hand[wrestler]).map(
    ([move, copies]) => `${moveText[move as Move]} ${copies}`,
  );
  return `${cardsOfText[wrestler]} : ${cards.join(", ")}`;
}

function movesText(contract: Contract): string[] {
  const inHand = (move: Move) => move in contract.hand.hero || move in contract.hand.villain;
  return [
    ...(Object.keys(moveSentences) as Move[]).filter(inHand).map((move) => moveSentences[move]),
    afterMoves,
  ];
}

function contractText(contract: Contract): string[] {
  return [
    contract.name.toUpperCase(),
    `${wrestlerText[contract.winner]} doit gagner ${finishText[contract.finish]}, exactement au temps ${contract.beats}. Objectif : ${contract.target} de ferveur.`,
    handText(contract, "hero"),
    handText(contract, "villain"),
    ...movesText(contract),
  ];
}

/** Plays the game on `input`, one typed line at a time, until `quitter` or the end of the input. */
export async function playInTerminal(
  input: NodeJS.ReadableStream,
  print: (line: string) => void,
): Promise<void> {
  const printAll = (texts: string[]) => texts.forEach((text) => print(text));
  const lines = createInterface({ input, crlfDelay: Infinity });
  printAll(contractListText());
  let contract: Contract | undefined;
  // Lines are read with `for await`: consecutive `question` calls lose piped lines (ADR-0004).
  for await (const line of lines) {
    const command = line.toLowerCase();
    if (command === "quitter") break;
    const picked = /^\d+$/.test(command) ? pickContract(Number(command)) : undefined;
    if (picked !== undefined && !("tag" in picked)) {
      contract = picked;
      printAll(contractText(contract));
    } else if (command === "contrats") {
      printAll(contractListText());
    } else if (command === "aide") {
      printAll(contract === undefined ? [commandsText] : [...movesText(contract), commandsText]);
    } else {
      print(`Je n'ai pas compris. ${commandsText}`);
    }
  }
}
