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

const introduction = [
  ["SIMPLEMENT DEUX"],
  [
    "TON RÔLE",
    "  Tu écris un match de catch truqué. Le vainqueur est décidé d'avance.",
    "  À chaque temps, tu choisis ce qui se passe, pour le héros comme pour le méchant.",
  ],
  [
    "TON BUT",
    "  1. Finir le match comme le contrat le demande, au dernier temps exactement.",
    "  2. Rendre le public fou : c'est la FERVEUR, ton score.",
  ],
  [
    "CE QU'IL FAUT SAVOIR",
    "  SOUFFLE   L'énergie d'un catcheur. À 0, un tombé le bat. Sinon, il se dégage.",
    "  TENSION   Monte quand le méchant domine. Elle ne rapporte rien toute seule...",
    "  COMEBACK  ...mais il transforme toute la tension en ferveur, multipliée par 2.",
    "  FERVEUR   Monte aussi quand le héros attaque, et aux deux premiers tombés manqués.",
  ],
];

const contractList = [
  "CHOISIS UN MATCH",
  "  0. Voir un exemple commenté (à regarder en premier)",
  "  1. Premier soir — le héros doit gagner en 7 temps — objectif 13",
  "  2. Le comeback — le héros doit gagner en 9 temps — objectif 20",
  "  3. La loi du plus fort — le méchant doit gagner en 9 temps — objectif 13",
];

/** What is printed before anything is typed. */
const start = [...introduction, contractList];

const firstNightMoves = [
  "Frappe : si l'autre est debout, il est sonné et perd 1 souffle.",
  "Projection : si l'autre est sonné, il tombe au sol et perd 2 souffles.",
  "Provocation : si l'autre est sonné ou au sol, il se relève, et le public réagit.",
  "Finisher : si l'autre est sonné, il tombe au sol et perd 3 souffles. Le public n'explose qu'au premier de chaque catcheur.",
  "Tombé : si l'autre est au sol. À 0 souffle, c'est fini. Sinon il se dégage et reprend 1 souffle.",
  "La tension monte quand le méchant domine. Un catcheur sonné ne peut que frapper ou faire un comeback.",
];

const commands =
  "Commandes : un numéro de la liste, m (méchant) ou h (héros) suivi d'une action comme « m frappe », r (retirer la dernière carte) ou « r 4 » (retirer tout depuis le temps 4), lancer (revoir le match), a (aide), c (contrats), q (quitter).";
const notListed = "Tape un numéro de la liste.";
const notUnderstood = `Je n'ai pas compris. ${commands}`;

const invitation =
  "Tape « r 4 » pour changer la suite, « lancer » pour revoir le match, « c » pour un autre contrat.";

/** The script of AC-27: the perfect match of « Premier soir ». */
const perfectMatch = ["m frappe", "h frappe", "h finisher", "h tombé", "h frappe", "h projection", "h tombé"];
const perfectOutcome = [
  "Match parfait ! Ferveur 15, objectif 13, maximum 15.",
  "Moment le plus fort : temps 7, tombé du héros (ferveur +5).",
  invitation,
];

describe("terminal", () => {
  it("REQ-01 REQ-49 AC-01 AC-42 explains the role, the goal and the words to know, then lists the contracts", async () => {
    expect(await play()).toEqual(start);
  });

  it("REQ-02 REQ-50 AC-02 shows the picked contract with its hand and hint, not its maximum", async () => {
    const printed = (await play("1")).slice(start.length);

    expect(printed[0]).toEqual([
      "PREMIER SOIR",
      "Le héros doit gagner par tombé, exactement au temps 7. Objectif : 13 de ferveur.",
      "Cartes du héros : frappe 3, projection 3, provocation 2, finisher 1, tombé 3",
      "Cartes du méchant : frappe 2, provocation 1",
      "Conseil : Le finisher et le faux tombé font hurler la salle. Garde assez de temps pour finir.",
    ]);
    expect(printed.flat().join("\n")).not.toContain("15");
  });

  it("REQ-02 REQ-50 shows a contract the villain must win, with its hand in the order of product.md §2.5", async () => {
    expect((await play("3"))[start.length]).toEqual([
      "LA LOI DU PLUS FORT",
      "Le méchant doit gagner par tombé, exactement au temps 9. Objectif : 13 de ferveur.",
      "Cartes du héros : frappe 2, projection 2, provocation 2, tombé 2",
      "Cartes du méchant : frappe 4, projection 2, finisher 2, provocation 2, tombé 3",
      "Conseil : Le méchant gagne, mais ce sont les faux espoirs du héros qui font vibrer.",
    ]);
  });

  it("REQ-50 AC-43 shows the hint of the picked contract and no other", async () => {
    expect((await play("2")).flat().filter((line) => line.startsWith("Conseil"))).toEqual([
      "Conseil : Laisse le méchant dominer, puis lâche le comeback au bon moment.",
    ]);
  });

  it.each(["a", "aide"])(
    "REQ-46 AC-37 answers %s with the introduction, one sentence per move of the hand, and the commands",
    async (typed) => {
      expect((await play("1", typed)).slice(-6)).toEqual([...introduction, firstNightMoves, [commands]]);
    },
  );

  it("REQ-46 shows no move sentence until the player asks for help", async () => {
    expect((await play("1")).flat()).not.toContain(firstNightMoves[0]);
  });

  it("REQ-46 REQ-49 shows the introduction and the commands when help is asked before any contract is picked", async () => {
    expect(await play("aide")).toEqual([...start, ...introduction, [commands]]);
  });

  it.each(["c", "contrats"])("REQ-01 shows the list alone again when the player types %s", async (typed) => {
    expect(await play("1", typed)).toEqual([...(await play("1")), contractList]);
  });

  it("REQ-46 forgets the contract picked when the player types contrats", async () => {
    expect((await play("1", "contrats", "aide")).slice(-6)).toEqual([
      contractList,
      ...introduction,
      [commands],
    ]);
  });

  it("REQ-02 picks another contract once back on the list", async () => {
    expect((await play("1", "contrats", "2")).flat()).toContain("LE COMEBACK");
  });

  it("REQ-44 REQ-45 REQ-51 shows the ring and the choices of the empty script after the contract", async () => {
    expect((await play("2")).slice(start.length + 1)).toEqual([
      [
        "  Héros    ██████  souffle 6  debout",
        "  Méchant  ██████  souffle 6  debout",
        "  Tension  ░░░░░░  0",
        "  FERVEUR  0  (objectif 20)",
      ],
      [
        "TEMPS 1 SUR 9 — que se passe-t-il ?",
        "   1. méchant : frappe → le héros sonné, souffle −1, tension +1 [reste 3]",
        "   2. héros : frappe → le méchant sonné, souffle −1, ferveur +1 [reste 2]",
      ],
    ]);
  });

  it("REQ-44 REQ-45 REQ-51 AC-36 shows the ring and the choices after each card", async () => {
    expect((await play("2", "m frappe", "m projection")).slice(-2)).toEqual([
      [
        "  Héros    ███░░░  souffle 3  au sol",
        "  Méchant  ██████  souffle 6  debout",
        "  Tension  ██░░░░  2",
        "  FERVEUR  0  (objectif 20)",
      ],
      [
        "TEMPS 3 SUR 9 — que se passe-t-il ?",
        "   1. méchant : provocation → le héros se relève, tension +2 [reste 2]",
        "   2. méchant : tombé → le héros se dégage à deux, souffle +1, ferveur +2 [reste 2]",
      ],
    ]);
  });

  it("REQ-45 shows the fervour won by the cards placed", async () => {
    expect((await play("1", "h frappe", "h projection")).at(-2)?.at(-1)).toBe("  FERVEUR  3  (objectif 13)");
  });

  it("REQ-51 AC-46 lists the cards that can be placed, and no other", async () => {
    expect((await play("1", "m frappe")).at(-1)).toEqual([
      "TEMPS 2 SUR 7 — que se passe-t-il ?",
      "   1. méchant : provocation → le héros se relève, tension +2 [reste 1]",
      "   2. héros : frappe → le méchant sonné, souffle −1, ferveur +1 [reste 3]",
    ]);
  });

  it("REQ-51 AC-44 says that a comeback releases all the tension", async () => {
    expect((await play("2", "m frappe", "m projection", "m provocation")).at(-1)).toEqual([
      "TEMPS 4 SUR 9 — que se passe-t-il ?",
      "   1. méchant : frappe → le héros sonné, souffle −1, tension +1 [reste 2]",
      "   2. héros : frappe → le méchant sonné, souffle −1, ferveur +1 [reste 2]",
      "   3. héros : comeback → le méchant sonné, souffle −2, toute la tension explose, ferveur +8 [reste 2]",
    ]);
  });

  it("REQ-51 shows a finisher putting the opponent down, and leaves out a fervour that does not change", async () => {
    const choices = (await play("3", "m frappe", "m finisher", "m provocation", "m frappe")).at(-1);

    expect(choices).toContain("   3. méchant : finisher → le héros au sol, souffle −1, tension +1 [reste 1]");
  });

  it("REQ-44 REQ-51 lists nothing for a wrestler with no card left", async () => {
    expect((await play("1", "m frappe", "m provocation", "m frappe")).at(-1)).toEqual([
      "TEMPS 4 SUR 7 — que se passe-t-il ?",
      "   1. héros : frappe → le méchant sonné, souffle −1, ferveur +1 [reste 3]",
    ]);
  });

  it("REQ-51 announces a three count", async () => {
    const cards = ["h frappe", "h projection", "h tombé", "h frappe", "h finisher"];

    expect((await play("1", ...cards)).at(-1)).toContain(
      "   2. héros : tombé → compte de trois, FIN DU MATCH, ferveur +4 [reste 2]",
    );
  });

  it("REQ-51 announces that a third near fall lowers the fervour, and warns at the last beat", async () => {
    const nearFall = ["m frappe", "m projection", "m tombé"];

    expect((await play("3", ...nearFall, ...nearFall, "h frappe", "h projection")).at(-1)).toEqual([
      "TEMPS 9 SUR 9 — que se passe-t-il ?",
      "Dernier temps : le match doit finir maintenant !",
      "   1. héros : provocation → le méchant se relève, ferveur +1 [reste 2]",
      "   2. héros : tombé → le méchant se dégage à deux, souffle +1, ferveur −3 [reste 2]",
    ]);
  });

  it.each([
    ["1", ["m frappe"], "Le méchant frappe ! Le héros est sonné. Le public gronde : tension 1."],
    ["1", ["h frappe"], "Le héros frappe ! Le méchant est sonné. Ferveur +1."],
    ["1", ["h frappe", "h projection"], "Le héros projette le méchant au sol ! Ferveur +2."],
    [
      "2",
      ["m frappe", "m projection"],
      "Le méchant projette le héros au sol ! Le public gronde : tension 2.",
    ],
    [
      "1",
      ["m frappe", "m provocation"],
      "Le méchant provoque la foule, le héros a le temps de se relever. Le public gronde : tension 3.",
    ],
    ["1", ["h frappe", "h finisher"], "FINISHER du héros ! Le méchant s'écroule. Ferveur +3."],
    [
      "3",
      ["m frappe", "m finisher"],
      "FINISHER du méchant ! Le héros s'écroule. Le public gronde : tension 2. Ferveur +3.",
    ],
  ])("REQ-53 tells what happens in the ring and what the crowd does: contract %s, %j", async (...example) => {
    const [contract, cards, sentence] = example;

    expect((await play(contract, ...cards)).at(-3)).toEqual([sentence]);
  });

  it.each([
    [
      "2",
      ["h frappe", "h finisher", "h tombé", "h frappe", "h finisher"],
      "FINISHER du héros ! Le méchant s'écroule. Déjà vu : la ferveur ne monte pas.",
    ],
    [
      "3",
      ["m frappe", "m finisher", "m provocation", "m frappe", "m finisher"],
      "FINISHER du méchant ! Le héros s'écroule. Déjà vu : la ferveur ne monte pas. Le public gronde : tension 6.",
    ],
  ])("REQ-53 says that a second finisher wins no fervour: contract %s, %j", async (...example) => {
    const [contract, cards, sentence] = example;

    expect((await play(contract, ...cards)).at(-3)).toEqual([sentence]);
  });

  it("REQ-53 leaves the tension out when it is already at its highest", async () => {
    const cards = ["m frappe", "m provocation", "m frappe", "m provocation", "m frappe"];

    expect((await play("2", ...cards)).at(-3)).toEqual(["Le méchant frappe ! Le héros est sonné."]);
  });

  it("REQ-53 AC-48 says how much tension a comeback turns into fervour", async () => {
    const cards = ["m frappe", "m projection", "m provocation", "h comeback"];

    expect((await play("2", ...cards)).at(-3)).toEqual([
      "COMEBACK DU HÉROS ! 4 de tension explosent d'un coup. Ferveur +8 !",
    ]);
  });

  it("REQ-48 REQ-53 cries « SIMPLEMENT DEUX ! » at a near fall", async () => {
    expect((await play("1", "h frappe", "h projection", "h tombé")).at(-3)).toEqual([
      "Le héros tente le tombé. Un… deux… SIMPLEMENT DEUX ! Le méchant se dégage. Ferveur +2.",
    ]);
  });

  it("REQ-48 REQ-53 says that the crowd no longer believes in a third near fall", async () => {
    const nearFall = ["m frappe", "m projection", "m tombé"];
    const cards = [...nearFall, ...nearFall, "h frappe", "h projection", "h tombé"];

    expect((await play("3", ...cards)).at(-3)).toEqual([
      "Le héros tente le tombé. Un… deux… SIMPLEMENT DEUX ! Le méchant se dégage. Le public n'y croit plus : ferveur −3.",
    ]);
  });

  it("REQ-53 announces the winner at a three count", async () => {
    const cards = ["h frappe", "h projection", "h tombé", "h frappe", "h finisher", "h tombé"];

    expect((await play("1", ...cards)).at(-3)).toEqual([
      "Le héros tente le tombé. Un… deux… TROIS ! C'est fini, le héros gagne ! Ferveur +4.",
    ]);
  });

  it("REQ-53 announces the villain as the winner at a three count", async () => {
    const cards = ["m frappe", "m finisher", "m provocation", "m frappe", "m projection", "m tombé"];

    expect((await play("3", ...cards)).at(-3)).toEqual([
      "Le méchant tente le tombé. Un… deux… TROIS ! C'est fini, le méchant gagne ! Ferveur +4.",
    ]);
  });

  it("REQ-53 comments no refused card", async () => {
    expect(await play("1", "h tombé")).toEqual([
      ...(await play("1")),
      ["Impossible : le méchant doit être au sol."],
    ]);
  });

  it("REQ-55 AC-47 says that nothing can be placed and suggests taking cards back", async () => {
    const strikes = ["h frappe", "m frappe", "h frappe", "m frappe", "h frappe"];

    expect((await play("1", ...strikes, "h provocation")).at(-1)).toEqual([
      "TEMPS 7 SUR 7 — que se passe-t-il ?",
      "Dernier temps : le match doit finir maintenant !",
      "Aucune action possible. Retire des cartes.",
    ]);
  });

  it("REQ-52 AC-45 places the card whose number is typed", async () => {
    const cards = ["m frappe", "m projection", "m provocation"];

    expect(await play("2", ...cards, "3")).toEqual(await play("2", ...cards, "h comeback"));
  });

  it.each(["0", "4", "9"])("REQ-47 REQ-52 AC-45 places nothing when %s is not in the list", async (typed) => {
    const cards = ["m frappe", "m projection", "m provocation"];

    expect(await play("2", ...cards, typed)).toEqual([...(await play("2", ...cards)), [notListed]]);
  });

  it("REQ-44 REQ-51 shows the beaten wrestler and no choice after a three count", async () => {
    const threeCount = ["h frappe", "h projection", "h tombé", "h frappe", "h finisher", "h tombé"];

    expect((await play("1", ...threeCount)).at(-2)).toEqual([
      "  Héros    ██████  souffle 6  debout",
      "  Méchant  ░░░░░░  souffle 0  battu",
      "  Tension  ░░░░░░  0",
      "  FERVEUR  13  (objectif 13)",
    ]);
  });

  it("REQ-44 REQ-51 shows the hero beaten and no choice when the villain wins", async () => {
    const threeCount = ["m frappe", "m projection", "m tombé", "m frappe", "m finisher", "m tombé"];

    expect((await play("3", ...threeCount)).at(-2)?.[0]).toBe("  Héros    ░░░░░░  souffle 0  battu");
  });

  it("REQ-44 REQ-51 shows no choice once every beat is filled", async () => {
    const raised = ["h frappe", "h projection", "h provocation"];

    expect((await play("1", ...raised, ...raised, "h frappe")).at(-2)?.[1]).toBe(
      "  Méchant  ░░░░░░  souffle 0  sonné",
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
    expect((await play("1", "h tombé", "m frappe")).slice(-2)).toEqual(
      (await play("1", "m frappe")).slice(-2),
    );
  });

  it.each(["H TOMBE", "h tombe", "H Tombé", " h  tombé ", "h tombe\u0301"])(
    "REQ-47 understands %j as h tombé",
    async (typed) => {
      const cards = ["h frappe", "h projection"];

      expect(await play("1", ...cards, typed)).toEqual(await play("1", ...cards, "h tombé"));
    },
  );

  it("REQ-47 AC-38 leaves the script as it was when it does not understand", async () => {
    const printed = await play("1", "m frappe", "bonjour", "h frappe");

    expect(printed.at(-4)).toEqual([notUnderstood]);
    expect(printed.slice(-3)).toEqual((await play("1", "m frappe", "h frappe")).slice(-3));
  });

  it.each(["m", "frappe", "x frappe", "m bonjour", "m frappe frappe", "m fr^appe"])(
    "REQ-47 does not understand %j as a card",
    async (typed) => {
      expect((await play("1", typed)).at(-1)).toEqual([notUnderstood]);
    },
  );

  it("REQ-47 does not understand a card before a contract is picked", async () => {
    expect(await play("m frappe")).toEqual([...start, [notUnderstood]]);
  });

  it("REQ-01 REQ-52 picks no other contract with a number while one is picked", async () => {
    expect(await play("1", "2")).toEqual(await play("1", "h frappe"));
  });

  it("REQ-01 REQ-47 asks for a number of the list when 4 names no contract", async () => {
    expect(await play("4")).toEqual([...start, [notListed]]);
  });

  it("REQ-48 REQ-54 AC-49 tells the example beat by beat, then lists the contracts", async () => {
    expect(await play("0")).toEqual([
      ...start,
      [
        "EXEMPLE : le héros doit gagner en 8 temps",
        "  1. Le méchant frappe ! Le héros est sonné. Le public gronde : tension 1.",
        "     On commence par faire souffrir le héros.",
        "  2. Le méchant provoque la foule, le héros a le temps de se relever. Le public gronde : tension 3.",
        "     Le méchant nargue le public : l'envie de revanche monte.",
        "  3. COMEBACK DU HÉROS ! 3 de tension explosent d'un coup. Ferveur +6 !",
        "     C'est le moment ! La tension se transforme en ferveur.",
        "  4. Le héros projette le méchant au sol ! Ferveur +2.",
        "     On enchaîne tant que le méchant est sonné.",
        "  5. Le héros tente le tombé. Un… deux… SIMPLEMENT DEUX ! Le méchant se dégage. Ferveur +3.",
        "     Il lui reste du souffle : il se dégage. Le public y a cru, ça rapporte.",
        "  6. Le héros frappe ! Le méchant est sonné. Ferveur +1.",
        "     On repart à l'attaque.",
        "  7. Le héros projette le méchant au sol ! Ferveur +2.",
        "     Plus de souffle : le méchant est à 0.",
        "  8. Le héros tente le tombé. Un… deux… TROIS ! C'est fini, le héros gagne ! Ferveur +4.",
        "     Cette fois, il ne peut plus se dégager.",
      ],
      ["Résultat : le héros gagne au temps 8, ferveur 18. À toi !"],
      contractList,
    ]);
  });

  it("REQ-01 REQ-54 picks a contract as usual after the example", async () => {
    expect((await play("0", "1")).slice(-3)).toEqual((await play("1")).slice(-3));
  });

  it.each(["", "  "])("REQ-47 ignores the empty line %j", async (typed) => {
    expect(await play(typed)).toEqual(start);
  });

  it.each(["q", "quitter"])("REQ-47 stops at %s and reads no further line", async (typed) => {
    expect(await play(typed, "1")).toEqual(start);
  });

  it("REQ-46 REQ-47 takes commands typed in capitals", async () => {
    expect(await play("AIDE", "Contrats", "QUITTER", "1")).toEqual([
      ...start,
      ...introduction,
      [commands],
      contractList,
    ]);
  });

  it.each(["bonjour", "^", "¨", "^1"])(
    "REQ-47 AC-38 says it does not understand %j and lists the commands",
    async (typed) => {
      expect(await play(typed)).toEqual([...start, [notUnderstood]]);
    },
  );

  it("REQ-47 AC-38 answers the same once a contract is picked", async () => {
    expect((await play("1", "bonjour")).at(-1)).toEqual([notUnderstood]);
  });

  it.each(["r", "retirer", "R", " Retirer "])(
    "REQ-11 REQ-44 AC-11 shows the ring and the choices as they were before the last card, on %j",
    async (typed) => {
      const before = await play("2", "m frappe");

      expect((await play("2", "m frappe", "m projection", typed)).slice(-2)).toEqual(before.slice(-2));
      expect(before.slice(-2).flat()).toEqual(
        expect.arrayContaining([
          "  Héros    █████░  souffle 5  sonné",
          "  Tension  █░░░░░  1",
          expect.stringMatching(/méchant : projection .*\[reste 2\]$/),
        ]),
      );
    },
  );

  it.each(["r 2", "retirer 2", "r  2"])(
    "REQ-11 AC-35 takes back every card from beat 2 on %j",
    async (typed) => {
      const cards = ["m frappe", "m projection", "m provocation", "h comeback"];

      expect((await play("2", ...cards, typed)).slice(-2)).toEqual((await play("2", "m frappe")).slice(-2));
    },
  );

  it("REQ-11 prints no commentary for a card taken back", async () => {
    const placed = await play("2", "m frappe");

    expect(await play("2", "m frappe", "r")).toEqual([...placed, ...(await play("2")).slice(-2)]);
  });

  it.each(["2", "8", "10"])("REQ-11 says that beat %s has no card yet", async (beat) => {
    const placed = await play("2", "m frappe");

    expect(await play("2", "m frappe", `r ${beat}`)).toEqual([
      ...placed,
      [`Il n'y a pas encore de carte au temps ${beat}.`],
    ]);
  });

  it.each(["r", "r 1", "r 8"])("REQ-43 AC-34 refuses %s on an empty script", async (typed) => {
    expect(await play("2", typed)).toEqual([...(await play("2")), ["Le script est vide."]]);
  });

  it.each(["r 0", "r x", "r 1 2", "r1", "r -1", "retirer tout"])(
    "REQ-47 does not understand %j and leaves the script as it was",
    async (typed) => {
      const placed = await play("2", "m frappe");

      expect(await play("2", "m frappe", typed)).toEqual([...placed, [notUnderstood]]);
    },
  );

  it("REQ-47 does not understand r before a contract is picked", async () => {
    expect(await play("r")).toEqual([...start, [notUnderstood]]);
  });

  it("REQ-35 REQ-56 REQ-57 AC-50 shows the outcome by itself after the last card", async () => {
    expect((await play("1", ...perfectMatch)).at(-1)).toEqual(perfectOutcome);
  });

  it.each([
    [
      "the target reached",
      "1",
      ["m frappe", "h frappe", "h projection", "h tombé", "h frappe", "h finisher", "h tombé"],
      [
        "Objectif atteint ! Ferveur 14, objectif 13, maximum 15.",
        "Moment le plus fort : temps 7, tombé du héros (ferveur +5).",
      ],
    ],
    [
      "AC-20, the target not reached",
      "2",
      [
        "m frappe",
        "m projection",
        "m provocation",
        "h frappe",
        "h finisher",
        "h tombé",
        "h frappe",
        "h projection",
        "h tombé",
      ],
      [
        "Contrat rempli. Ferveur 18, objectif 20, maximum 22. Le public en voulait plus.",
        "Moment le plus fort : temps 9, tombé du héros (ferveur +8).",
      ],
    ],
    [
      "AC-25, ended early",
      "1",
      ["h frappe", "h finisher", "h tombé", "h frappe", "h projection", "h tombé"],
      [
        "Contrat manqué : le match finit au temps 6, il devait finir au temps 7.",
        "Moment le plus fort : temps 6, tombé du héros (ferveur +4).",
      ],
    ],
    [
      "AC-26, no end",
      "1",
      ["h frappe", "h projection", "h tombé", "h frappe", "h projection", "h tombé", "h frappe"],
      [
        "Contrat manqué : le match n'est pas fini.",
        "Moment le plus fort : temps 6, tombé du héros (ferveur +4).",
      ],
    ],
    [
      "AC-40, two reasons",
      "3",
      ["m frappe", "h frappe", "h projection", "h provocation", "h frappe", "h projection", "h tombé"],
      [
        "Contrat manqué : le méchant devait gagner.",
        "Contrat manqué : le match finit au temps 7, il devait finir au temps 9.",
        "Moment le plus fort : temps 7, tombé du héros (ferveur +5).",
      ],
    ],
    [
      "the hero had to win",
      "2",
      ["m frappe", "m projection", "m provocation", "m frappe", "m projection", "m tombé"],
      [
        "Contrat manqué : le héros devait gagner.",
        "Contrat manqué : le match finit au temps 6, il devait finir au temps 9.",
        "Moment le plus fort : temps 6, tombé du méchant (ferveur +4).",
      ],
    ],
  ])("REQ-34 REQ-35 REQ-56 REQ-57 words the outcome: %s", async (_, contract, cards, outcome) => {
    expect((await play(contract, ...cards)).at(-1)).toEqual([...outcome, invitation]);
  });

  it.each(["0", "1", "9"])("REQ-09 REQ-52 answers %s once the match is over", async (typed) => {
    expect(await play("1", ...perfectMatch, typed)).toEqual([
      ...(await play("1", ...perfectMatch)),
      ["Le match est déjà fini."],
    ]);
  });

  it.each(["0", "1", "9"])("REQ-10 REQ-52 answers %s once every beat is filled", async (typed) => {
    const raised = ["h frappe", "h projection", "h provocation"];

    expect((await play("1", ...raised, ...raised, "h frappe", typed)).at(-1)).toEqual([
      "Tous les temps sont remplis. Lance le match, ou retire une carte.",
    ]);
  });

  it.each(["0", "1", "9"])("REQ-52 REQ-55 answers %s when nothing can be placed", async (typed) => {
    const strikes = ["h frappe", "m frappe", "h frappe", "m frappe", "h frappe"];

    expect((await play("1", ...strikes, "h provocation", typed)).at(-1)).toEqual([
      "Aucune action possible. Retire des cartes.",
    ]);
  });

  it("REQ-31 REQ-35 REQ-48 REQ-57 plays the match again beat by beat, then shows the outcome", async () => {
    expect(await play("1", ...perfectMatch, "lancer")).toEqual([
      ...(await play("1", ...perfectMatch)),
      [
        "Temps 1 — Méchant : frappe | héros sonné (5) | méchant debout (6) | tension 1 | ferveur 0",
        "Temps 2 — Héros : frappe | héros debout (5) | méchant sonné (5) | tension 1 | ferveur 1",
        "Temps 3 — Héros : finisher | héros debout (5) | méchant au sol (2) | tension 1 | ferveur 4",
        "Temps 4 — Héros : tombé | héros debout (5) | méchant debout (3) | tension 1 | ferveur 7",
        "Un… deux… Simplement deux !",
        "Temps 5 — Héros : frappe | héros debout (5) | méchant sonné (2) | tension 1 | ferveur 8",
        "Temps 6 — Héros : projection | héros debout (5) | méchant au sol (0) | tension 1 | ferveur 10",
        "Temps 7 — Héros : tombé | héros debout (5) | méchant battu (0) | tension 1 | ferveur 15",
        "Un… deux… trois ! Le héros gagne.",
      ],
      perfectOutcome,
    ]);
  });

  it("REQ-31 REQ-48 AC-23 AC-41 shows the comeback at beat 4 and « Simplement deux ! » after beat 6 only", async () => {
    const cards = ["m frappe", "m projection", "m provocation", "h comeback", "h finisher", "h tombé"];
    const run = (await play("2", ...cards, "h frappe", "h projection", "h tombé", "lancer")).at(-2) ?? [];

    expect(run).toContain(
      "Temps 4 — Héros : comeback | héros debout (3) | méchant sonné (4) | tension 0 | ferveur 8",
    );
    expect(
      run.flatMap((line, index) => (line === "Un… deux… Simplement deux !" ? [run[index - 1]] : [])),
    ).toEqual([expect.stringMatching(/^Temps 6 — Héros : tombé /)]);
  });

  it("REQ-31 announces the villain at the three count of a run", async () => {
    const cards = ["m frappe", "m finisher", "m provocation", "m frappe", "m projection", "m tombé"];

    expect((await play("3", ...cards, "lancer")).at(-2)?.at(-1)).toBe("Un… deux… trois ! Le méchant gagne.");
  });

  it("REQ-31 plays a match without an end to its last beat", async () => {
    const raised = ["h frappe", "h projection", "h provocation"];

    expect((await play("1", ...raised, ...raised, "h frappe", "lancer")).at(-2)?.at(-1)).toMatch(
      /^Temps 7 — /,
    );
  });

  it.each([
    [[], 9],
    [["m frappe", "m projection", "m provocation"], 6],
  ])("REQ-12 AC-12 says how many beats are empty after %j", async (cards, left) => {
    expect(await play("2", ...cards, "lancer")).toEqual([
      ...(await play("2", ...cards)),
      [`Il reste ${left} temps à remplir.`],
    ]);
  });

  it("REQ-38 AC-28 keeps the script after a run", async () => {
    expect((await play("1", ...perfectMatch, "lancer", "r")).slice(-2)).toEqual(
      (await play("1", ...perfectMatch, "r")).slice(-2),
    );
  });

  it("REQ-47 does not understand lancer before a contract is picked", async () => {
    expect(await play("lancer")).toEqual([...start, [notUnderstood]]);
  });
});
