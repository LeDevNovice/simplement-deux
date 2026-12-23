import { describe, expect, it } from "vitest";

import { type Card, type Move, listContracts, viewBoard } from "../modules/match/index.ts";
import { hostText } from "./host.ts";
import { isRaised, reduceTable, startTable, type TableState } from "./table-state.ts";

/** Cards written as in product.md §4: "V: strike, H: slam". */
const cards = (text: string): Card[] =>
  text.split(", ").map((each) => {
    const [letter, move] = each.split(": ");
    return { wrestler: letter === "H" ? "hero" : "villain", move: move as Move };
  });

const contractNamed = (name: string) => {
  const contract = listContracts().find((each) => each.name === name);
  if (contract === undefined) throw new Error(`no contract named ${name}`);
  return contract;
};

/** The table once the contract is picked and each card tapped, in order. */
const tapped = (name: string, text?: string): TableState =>
  (text === undefined ? [] : cards(text)).reduce(
    (table, card) => reduceTable(table, { type: "tap", card }),
    startTable(contractNamed(name)),
  );

const perfectFirstNight = "V: strike, H: strike, H: finisher, H: pin, H: strike, H: slam, H: pin";

describe("tap the cards of the hand", () => {
  it("REQ-59 REQ-67 AC-52 starts on an empty board, beat 1 chosen", () => {
    expect(viewBoard(tapped("Premier soir").board)).toEqual({ beats: [], toMend: [], nextBeat: 1 });
  });

  it("REQ-67 AC-27 lays each tapped card on the first empty beat", () => {
    const { board } = tapped("Premier soir", perfectFirstNight);
    expect(viewBoard(board).beats.map(({ card }) => card)).toEqual(cards(perfectFirstNight));
  });

  it("REQ-65 AC-60 raises the cards that can be laid at the chosen beat, and no other", () => {
    const table = tapped("Premier soir", "V: strike");
    const hand = "H: strike, H: slam, H: taunt, H: finisher, H: pin, V: strike, V: taunt";
    expect(cards(hand).filter((card) => isRaised(table, card))).toEqual(cards("H: strike, V: taunt"));
  });

  it("REQ-66 AC-60 leaves the board unchanged when the tapped card is refused", () => {
    const { board, said } = tapped("Premier soir", "V: strike, H: slam");
    expect(board).toEqual(tapped("Premier soir", "V: strike").board);
    expect(said).toMatchObject({ tag: "refused", reason: "wrestlerDazed" });
  });

  it("REQ-60 empties the board when a contract is picked", () => {
    const contract = contractNamed("Le comeback");
    const picked = reduceTable(tapped("Premier soir", "V: strike"), { type: "pick", contract });
    expect(picked).toEqual(startTable(contract));
  });
});

describe("what the host says", () => {
  it.each([
    [
      "Premier soir",
      "Bienvenue ! Les cartes relevées sont jouables. Le finisher et le faux tombé font hurler la salle. Garde assez de temps pour finir.",
    ],
    ["Le comeback", "Laisse le méchant dominer, puis lâche le comeback au bon moment."],
  ])("REQ-50 gives the hint of « %s » once picked", (name, sentence) => {
    expect(hostText(tapped(name))).toBe(sentence);
  });

  const comeback = "V: strike, V: slam, V: taunt, H: comeback";
  const twoFinishers = "V: strike, V: finisher, V: taunt, V: strike, V: finisher";
  const twoNearFalls = "V: strike, V: slam, V: pin, V: strike, V: slam, V: pin";
  it.each([
    ["Premier soir", "H: strike", "Et le héros frappe ! Le méchant voit des étoiles."],
    [
      "Premier soir",
      "V: strike",
      "Et le méchant frappe ! Le héros voit des étoiles. Ça gronde : tension 1 !",
    ],
    ["Premier soir", "H: strike, H: slam", "Quelle projection ! Le méchant est au tapis."],
    ["Premier soir", "H: strike, H: taunt", "Le héros nargue la salle… et le méchant se relève !"],
    ["Premier soir", "H: strike, H: finisher", "Finisher ! Le méchant s'écroule, la salle est debout !"],
    [
      "La loi du plus fort",
      twoFinishers,
      "Encore ce finisher ? La salle l'a déjà vu. Ça gronde : tension 6 !",
    ],
    // The tension stays at 6 (REQ-30): nothing is added.
    [
      "La loi du plus fort",
      `${twoFinishers}, V: taunt`,
      "Le méchant nargue la salle… et le héros se relève !",
    ],
    ["Le comeback", comeback, "Le comeback ! 4 de tension d'un coup : +8 de ferveur !"],
  ])("REQ-53 AC-48 « %s », %s", (name, script, sentence) => {
    expect(hostText(tapped(name, script))).toBe(sentence);
  });

  it.each([
    ["Premier soir", "H: strike, H: slam, H: pin", "Un… deux… Simplement deux !"],
    ["Premier soir", "H: strike, H: slam, H: pin, H: strike, H: slam, H: pin", "Un… deux… Simplement deux !"],
    [
      "La loi du plus fort",
      `${twoNearFalls}, H: strike, H: slam, H: pin`,
      "Un… deux… Simplement deux ! La salle n'y croit plus.",
    ],
    ["Premier soir", perfectFirstNight, "Un… deux… trois ! C'est fini, le héros gagne !"],
  ])("REQ-48 REQ-53 « %s », %s", (name, script, sentence) => {
    expect(hostText(tapped(name, script))).toBe(sentence);
  });

  it.each([
    ["Premier soir", "V: strike, V: strike", "Impossible : le héros doit être debout."],
    ["Premier soir", "H: slam", "Impossible : le méchant doit être sonné."],
    ["Premier soir", "H: taunt", "Impossible : le méchant doit être sonné ou au sol."],
    ["Premier soir", "H: pin", "Impossible : le méchant doit être au sol."],
    ["Le comeback", "V: strike, H: comeback", "Impossible : il faut au moins 3 de tension."],
    ["Le comeback", "V: strike, V: slam, H: strike", "Le héros est au sol : il ne peut rien faire."],
    [
      "Premier soir",
      "V: strike, H: slam",
      "Le héros est sonné : il ne peut que frapper ou faire un comeback.",
    ],
    [
      "Premier soir",
      "H: strike, H: finisher, H: taunt, H: strike, H: finisher",
      "Il ne reste plus de carte « finisher » pour le héros.",
    ],
    [
      "Premier soir",
      "H: strike, H: finisher, H: pin, H: strike, H: slam, H: pin, H: strike",
      "Le match est déjà fini.",
    ],
    [
      "Premier soir",
      "H: strike, H: slam, H: pin, H: strike, H: slam, H: pin, H: strike, H: slam",
      "Tous les temps sont remplis. Lance le match, ou retire une carte.",
    ],
  ])("REQ-66 « %s », %s: says why the last card is refused", (name, script, sentence) => {
    expect(hostText(tapped(name, script))).toBe(sentence);
  });
});
