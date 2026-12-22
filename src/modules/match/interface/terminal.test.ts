import { Readable } from "node:stream";

import { describe, expect, it } from "vitest";

import { playInTerminal } from "./terminal.ts";

/** Plays the typed lines as piped input and returns everything printed, line by line. */
async function play(...typed: string[]): Promise<string[]> {
  const printed: string[] = [];
  await playInTerminal(Readable.from(typed.map((line) => `${line}\n`)), (line) => printed.push(line));
  return printed;
}

const contractList = [
  "SIMPLEMENT DEUX",
  "1. Premier soir — le héros gagne — 7 temps — objectif 13",
  "2. Le comeback — le héros gagne — 9 temps — objectif 20",
  "3. Le méchant gagne — le méchant gagne — 9 temps — objectif 13",
  "Choisis un contrat (1, 2 ou 3).",
];

const firstNightMoves = [
  "Frappe : si l'autre est debout, il est sonné et perd 1 souffle.",
  "Projection : si l'autre est sonné, il tombe au sol et perd 2 souffles.",
  "Provocation : si l'autre est sonné ou au sol, il se relève, et le public réagit.",
  "Finisher : si l'autre est sonné, il tombe au sol et perd 3 souffles. Le public n'explose qu'au premier de chaque catcheur.",
  "Tombé : si l'autre est au sol. À 0 souffle, c'est fini. Sinon il se dégage et reprend 1 souffle.",
  "La tension monte quand le méchant domine. Un catcheur sonné ne peut que frapper ou faire un comeback.",
];

const commands = "Commandes : 1, 2 ou 3, aide, contrats, quitter.";
const notUnderstood = `Je n'ai pas compris. ${commands}`;

describe("terminal", () => {
  it("REQ-01 AC-01 shows the list of contracts first", async () => {
    expect(await play()).toEqual(contractList);
  });

  it("REQ-02 AC-02 shows the winner, finish, beats, hand and target of the picked contract, not its maximum", async () => {
    const printed = await play("1");

    expect(printed.slice(contractList.length, contractList.length + 4)).toEqual([
      "PREMIER SOIR",
      "Le héros doit gagner par tombé, exactement au temps 7. Objectif : 13 de ferveur.",
      "Cartes du héros : frappe 3, projection 3, provocation 2, finisher 1, tombé 3",
      "Cartes du méchant : frappe 2, provocation 1",
    ]);
    expect(printed.join("\n")).not.toContain("15");
  });

  it("REQ-02 shows a contract the villain must win, with its hand in the order of product.md §2.5", async () => {
    expect((await play("3")).slice(contractList.length, contractList.length + 4)).toEqual([
      "LE MÉCHANT GAGNE",
      "Le méchant doit gagner par tombé, exactement au temps 9. Objectif : 13 de ferveur.",
      "Cartes du héros : frappe 2, projection 2, provocation 2, tombé 2",
      "Cartes du méchant : frappe 4, projection 2, finisher 2, provocation 2, tombé 3",
    ]);
  });

  it("REQ-46 AC-37 follows the contract with one sentence per move of its hand, none for the comeback", async () => {
    expect((await play("1")).slice(contractList.length + 4)).toEqual(firstNightMoves);
  });

  it("REQ-46 AC-37 shows the same sentences and the commands when the player asks for help", async () => {
    expect((await play("1", "aide")).slice(-firstNightMoves.length - 1)).toEqual([
      ...firstNightMoves,
      commands,
    ]);
  });

  it("REQ-46 shows the commands alone when help is asked before any contract is picked", async () => {
    expect((await play("aide")).slice(contractList.length)).toEqual([commands]);
  });

  it("REQ-01 shows the list again when the player types contrats", async () => {
    expect((await play("1", "contrats")).slice(-contractList.length)).toEqual(contractList);
  });

  it("REQ-47 stops at quitter and reads no further line", async () => {
    expect(await play("quitter", "1")).toEqual(contractList);
  });

  it("REQ-46 REQ-47 takes commands typed in capitals", async () => {
    expect(await play("AIDE", "Contrats", "QUITTER", "1")).toEqual([
      ...contractList,
      commands,
      ...contractList,
    ]);
  });

  it.each(["bonjour", "4", "0", ""])(
    "REQ-47 AC-38 says it does not understand %j and lists the commands",
    async (typed) => {
      expect((await play(typed)).slice(contractList.length)).toEqual([notUnderstood]);
    },
  );

  it("REQ-47 AC-38 answers the same once a contract is picked", async () => {
    expect((await play("1", "bonjour")).slice(-1)).toEqual([notUnderstood]);
  });
});
