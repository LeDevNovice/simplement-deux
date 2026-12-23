import { Readable } from "node:stream";

import { describe, expect, it } from "vitest";

import { playInTerminal } from "./terminal.ts";

/** Plays the typed lines as piped input and returns the blocks printed, which one blank line separates. */
async function play(...typed: string[]): Promise<string[][]> {
  const printed: string[] = [];
  await playInTerminal(Readable.from(typed.map((line) => `${line}\n`)), (line) => printed.push(line));
  return printed
    .join("\n")
    .split("\n\n")
    .map((block) => block.split("\n"));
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

const commands =
  "Commandes : 1, 2 ou 3, m (méchant) ou h (héros) suivi d'une action comme « m frappe », aide, contrats, quitter.";
const notUnderstood = `Je n'ai pas compris. ${commands}`;

describe("terminal", () => {
  it("REQ-01 AC-01 shows the list of contracts first", async () => {
    expect(await play()).toEqual([contractList]);
  });

  it("REQ-02 AC-02 shows the winner, finish, beats, hand and target of the picked contract, not its maximum", async () => {
    const printed = await play("1");

    expect(printed.slice(1, 3)).toEqual([
      ["PREMIER SOIR", "Le héros doit gagner par tombé, exactement au temps 7. Objectif : 13 de ferveur."],
      [
        "Cartes du héros : frappe 3, projection 3, provocation 2, finisher 1, tombé 3",
        "Cartes du méchant : frappe 2, provocation 1",
      ],
    ]);
    expect(printed.flat().join("\n")).not.toContain("15");
  });

  it("REQ-02 shows a contract the villain must win, with its hand in the order of product.md §2.5", async () => {
    expect((await play("3")).slice(1, 3)).toEqual([
      [
        "LE MÉCHANT GAGNE",
        "Le méchant doit gagner par tombé, exactement au temps 9. Objectif : 13 de ferveur.",
      ],
      [
        "Cartes du héros : frappe 2, projection 2, provocation 2, tombé 2",
        "Cartes du méchant : frappe 4, projection 2, finisher 2, provocation 2, tombé 3",
      ],
    ]);
  });

  it("REQ-46 AC-37 follows the contract with one sentence per move of its hand, none for the comeback", async () => {
    expect((await play("1"))[3]).toEqual(firstNightMoves);
  });

  it("REQ-46 AC-37 shows the same sentences and the commands when the player asks for help", async () => {
    expect((await play("1", "aide")).slice(-2)).toEqual([firstNightMoves, [commands]]);
  });

  it("REQ-46 shows the commands alone when help is asked before any contract is picked", async () => {
    expect(await play("aide")).toEqual([contractList, [commands]]);
  });

  it("REQ-01 shows the list again when the player types contrats", async () => {
    expect((await play("1", "contrats")).at(-1)).toEqual(contractList);
  });

  it("REQ-46 forgets the contract picked when the player types contrats", async () => {
    expect((await play("1", "contrats", "aide")).slice(-2)).toEqual([contractList, [commands]]);
  });

  it("REQ-02 picks another contract once back on the list", async () => {
    expect((await play("1", "contrats", "2")).flat()).toContain("LE COMEBACK");
  });

  it("REQ-44 shows the empty script after the moves of the picked contract", async () => {
    expect((await play("2")).slice(4)).toEqual([
      [
        "Script vide — 9 temps à remplir",
        "Héros debout (souffle 6) | Méchant debout (souffle 6) | Tension 0",
        "Cartes du héros : frappe 2, projection 2, comeback 2, finisher 2, tombé 3",
        "Cartes du méchant : frappe 3, projection 2, provocation 2, tombé 2",
      ],
    ]);
  });

  it("REQ-44 REQ-45 AC-36 shows the script after each card, without the fervour", async () => {
    const printed = await play("2", "m frappe", "m projection");

    expect(printed.slice(5)).toEqual([
      [
        "Temps 1 sur 9 — Méchant : frappe",
        "Héros sonné (souffle 5) | Méchant debout (souffle 6) | Tension 1",
        "Cartes du héros : frappe 2, projection 2, comeback 2, finisher 2, tombé 3",
        "Cartes du méchant : frappe 2, projection 2, provocation 2, tombé 2",
      ],
      [
        "Temps 2 sur 9 — Méchant : projection",
        "Héros au sol (souffle 3) | Méchant debout (souffle 6) | Tension 2",
        "Cartes du héros : frappe 2, projection 2, comeback 2, finisher 2, tombé 3",
        "Cartes du méchant : frappe 2, projection 1, provocation 2, tombé 2",
      ],
    ]);
    expect(printed.flat().join("\n")).not.toContain("Ferveur");
  });

  it("REQ-44 says the match is over after a three count", async () => {
    const threeCount = ["h frappe", "h projection", "h tombé", "h frappe", "h finisher", "h tombé"];

    expect((await play("1", ...threeCount)).at(-1)).toEqual([
      "Temps 6 sur 7 — Héros : tombé",
      "Héros debout (souffle 6) | Méchant vaincu (souffle 0) | Tension 0",
      "Le match est fini. Tape « lancer » pour le voir.",
      "Cartes du héros : frappe 1, projection 2, provocation 2, tombé 1",
      "Cartes du méchant : frappe 2, provocation 1",
    ]);
  });

  it("REQ-44 says the match is over when the hero is defeated", async () => {
    const threeCount = ["m frappe", "m projection", "m tombé", "m frappe", "m finisher", "m tombé"];

    expect((await play("3", ...threeCount)).at(-1)?.slice(0, 3)).toEqual([
      "Temps 6 sur 9 — Méchant : tombé",
      "Héros vaincu (souffle 0) | Méchant debout (souffle 6) | Tension 4",
      "Le match est fini. Tape « lancer » pour le voir.",
    ]);
  });

  it("REQ-44 shows aucune for a wrestler with no card left", async () => {
    expect((await play("1", "m frappe", "m provocation", "m frappe")).at(-1)?.at(-1)).toBe(
      "Cartes du méchant : aucune",
    );
  });

  it.each([
    ["REQ-05", "1", ["h frappe", "h frappe"], "Impossible : le méchant doit être debout."],
    ["REQ-05", "1", ["h projection"], "Impossible : le méchant doit être sonné."],
    ["REQ-05", "1", ["h provocation"], "Impossible : le méchant doit être sonné ou au sol."],
    ["REQ-05", "1", ["h tombé"], "Impossible : le méchant doit être au sol."],
    ["REQ-05", "2", ["m tombé"], "Impossible : le héros doit être au sol."],
    ["REQ-05", "2", ["h comeback"], "Impossible : il faut au moins 3 de tension."],
    ["REQ-06", "2", ["m frappe", "m projection", "h frappe"], "Le héros est au sol : il ne peut rien faire."],
    [
      "REQ-06",
      "1",
      ["h frappe", "h projection", "m frappe"],
      "Le méchant est au sol : il ne peut rien faire.",
    ],
    [
      "REQ-07",
      "1",
      ["m frappe", "h projection"],
      "Le héros est sonné : il ne peut que frapper ou faire un comeback.",
    ],
    ["REQ-08", "1", ["h comeback"], "Il ne reste plus de carte « comeback » pour le héros."],
    ["REQ-08", "1", ["m tombé"], "Il ne reste plus de carte « tombé » pour le méchant."],
    [
      "REQ-09",
      "1",
      ["h frappe", "h projection", "h tombé", "h frappe", "h finisher", "h tombé", "h frappe"],
      "Le match est déjà fini.",
    ],
    [
      "REQ-10",
      "1",
      [
        "h frappe",
        "h projection",
        "h provocation",
        "h frappe",
        "h projection",
        "h provocation",
        "h frappe",
        "m frappe",
      ],
      "Tous les temps sont remplis. Lance le match, ou retire une carte.",
    ],
  ])(
    "REQ-05 REQ-06 REQ-07 REQ-08 REQ-09 REQ-10 refuses a card: %s, contract %s, %j",
    async (_, contract, cards, refusal) => {
      expect((await play(contract, ...cards)).at(-1)).toEqual([refusal]);
    },
  );

  it("REQ-05 leaves the script as it was after a refusal", async () => {
    expect((await play("1", "h tombé", "m frappe")).at(-1)?.[0]).toBe("Temps 1 sur 7 — Méchant : frappe");
  });

  it.each(["H TOMBE", "h tombe", "H Tombé", " h  tombé ", "h tombe\u0301"])(
    "REQ-47 understands %j as h tombé",
    async (typed) => {
      expect((await play("1", "h frappe", "h projection", typed)).at(-1)?.[0]).toBe(
        "Temps 3 sur 7 — Héros : tombé",
      );
    },
  );

  it("REQ-47 AC-38 leaves the script as it was when it does not understand", async () => {
    const printed = await play("1", "m frappe", "bonjour", "h frappe");

    expect(printed.at(-2)).toEqual([notUnderstood]);
    expect(printed.at(-1)?.[0]).toBe("Temps 2 sur 7 — Héros : frappe");
  });

  it.each(["m", "frappe", "x frappe", "m bonjour", "m frappe frappe", "m fr^appe"])(
    "REQ-47 does not understand %j as a card",
    async (typed) => {
      expect((await play("1", typed)).at(-1)).toEqual([notUnderstood]);
    },
  );

  it("REQ-47 does not understand a card before a contract is picked", async () => {
    expect(await play("m frappe")).toEqual([contractList, [notUnderstood]]);
  });

  it.each(["1", "2", "3"])("REQ-01 picks no contract with %s while one is picked", async (typed) => {
    expect(await play("1", typed)).toEqual([
      ...(await play("1")),
      ["Tu as déjà un contrat en cours. Tape « contrats » pour en changer."],
    ]);
  });

  it("REQ-47 AC-38 does not understand 4 once a contract is picked", async () => {
    expect((await play("1", "4")).at(-1)).toEqual([notUnderstood]);
  });

  it.each(["", "  "])("REQ-47 ignores the empty line %j", async (typed) => {
    expect(await play(typed)).toEqual([contractList]);
  });

  it("REQ-47 stops at quitter and reads no further line", async () => {
    expect(await play("quitter", "1")).toEqual([contractList]);
  });

  it("REQ-46 REQ-47 takes commands typed in capitals", async () => {
    expect(await play("AIDE", "Contrats", "QUITTER", "1")).toEqual([contractList, [commands], contractList]);
  });

  it.each(["bonjour", "4", "0", "^", "¨", "^1"])(
    "REQ-47 AC-38 says it does not understand %j and lists the commands",
    async (typed) => {
      expect(await play(typed)).toEqual([contractList, [notUnderstood]]);
    },
  );

  it("REQ-47 AC-38 answers the same once a contract is picked", async () => {
    expect((await play("1", "bonjour")).at(-1)).toEqual([notUnderstood]);
  });
});
