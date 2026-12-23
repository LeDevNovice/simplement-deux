import { describe, expect, it } from "vitest";

import { type Card, type Move, listContracts, viewBoard } from "../modules/match/index.ts";
import { hostText, outcomeText } from "./host.ts";
import {
  copiesLeft,
  isRaised,
  nextContract,
  reduceTable,
  startTable,
  type TableState,
} from "./table-state.ts";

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

const comebackRun =
  "V: strike, V: slam, V: taunt, H: comeback, H: finisher, H: pin, H: strike, H: slam, H: pin";

describe("choose a beat of the board", () => {
  it("REQ-67 AC-61 chooses no beat once the match is written, then raises what fits the beat tapped", () => {
    const written = tapped("Le comeback", comebackRun);
    expect(written.chosenBeat).toBeUndefined();
    const chosen = reduceTable(written, { type: "choose", beat: 4 });
    expect(chosen.chosenBeat).toBe(4);
    const hand = "H: strike, H: slam, H: comeback, H: finisher, H: pin, V: strike, V: slam, V: taunt, V: pin";
    expect(cards(hand).filter((card) => isRaised(chosen, card))).toEqual(
      cards("H: strike, H: comeback, V: strike"),
    );
  });

  it("REQ-67 names the card of the beat chosen, and keeps the board", () => {
    const written = tapped("Le comeback", comebackRun);
    const chosen = reduceTable(written, { type: "choose", beat: 4 });
    expect(chosen.board).toEqual(written.board);
    expect(hostText(chosen)).toBe(
      "Temps 4 : quelle carte à la place de « Comeback » ? La suite reste sur le plateau.",
    );
  });

  it("REQ-63 refuses a beat after the first empty one, and keeps the chosen beat", () => {
    const table = tapped("Premier soir", "V: strike");
    const refused = reduceTable(table, { type: "choose", beat: 3 });
    expect(refused.chosenBeat).toBe(2);
    expect(hostText(refused)).toBe("Le temps 2 vient d'abord.");
  });

  it("REQ-67 lets the first empty beat be chosen again without a word", () => {
    const table = tapped("Premier soir", "V: strike");
    expect(reduceTable(table, { type: "choose", beat: 2 })).toEqual(table);
  });
});

/** The table once the cards are tapped, then a card laid on a chosen beat. */
const changed = (name: string, text: string, beat: number, card: string): TableState =>
  reduceTable(reduceTable(tapped(name, text), { type: "choose", beat }), {
    type: "tap",
    card: cards(card)[0] as Card,
  });

const fervourOf = ({ board }: TableState) => viewBoard(board).beats.at(-1)?.view.fervour;

describe("change a card of the board", () => {
  const ac20 = "V: strike, V: slam, V: taunt, H: strike, H: finisher, H: pin, H: strike, H: slam, H: pin";

  it("REQ-61 AC-54 keeps the 8 other cards when H: comeback replaces beat 4", () => {
    const table = changed("Le comeback", ac20, 4, "H: comeback");
    expect(viewBoard(table.board).beats.map(({ card }) => card)).toEqual(cards(comebackRun));
    expect(table.board.toMend).toEqual([]);
    expect(fervourOf(table)).toBe(22);
    expect(table.chosenBeat).toBeUndefined();
  });

  it("REQ-62 REQ-64 AC-55 AC-75 sets the cards that no longer follow to mend, and says why the first one is refused", () => {
    const table = changed("Premier soir", perfectFirstNight, 3, "H: taunt");
    const { beats, toMend, mendReason } = viewBoard(table.board);
    expect(beats.map(({ card }) => card)).toEqual(cards("V: strike, H: strike, H: taunt"));
    expect(beats.at(-1)?.view).toMatchObject({
      fervour: 2,
      tension: 1,
      villain: { condition: "standing", stamina: 5 },
    });
    expect(toMend).toEqual(cards("H: pin, H: strike, H: slam, H: pin"));
    expect(mendReason).toBe("opponentNotDown");
    expect(table.chosenBeat).toBe(4);
    expect(hostText(table)).toBe(
      "Le héros nargue la salle… et le méchant se relève ! Mais au temps 4, le tombé ne passe plus : le méchant n'est pas au sol.",
    );
  });

  it("REQ-61 AC-56 mends the match when V: strike is laid on beat 4", () => {
    const ac55 = changed("Premier soir", perfectFirstNight, 3, "H: taunt");
    const table = reduceTable(ac55, { type: "tap", card: { wrestler: "villain", move: "strike" } });
    expect(table.board.toMend).toEqual([]);
    expect(
      viewBoard(table.board)
        .beats.slice(-3)
        .map(({ card }) => card),
    ).toEqual(cards("H: strike, H: slam, H: pin"));
    expect(fervourOf(table)).toBe(8);
  });

  it("REQ-62 REQ-64 AC-57 AC-75 sets beats 6 and 7 to mend once no hero finisher is left", () => {
    const script = "V: strike, H: strike, H: slam, H: pin, H: strike, H: finisher, H: pin";
    const table = changed("Premier soir", script, 3, "H: finisher");
    expect(viewBoard(table.board).beats).toHaveLength(5);
    expect(fervourOf(table)).toBe(8);
    expect(table.board.toMend).toEqual(cards("H: finisher, H: pin"));
    expect(hostText(table)).toMatch(
      / Mais au temps 6, le finisher ne passe plus : il n'en reste plus en main\.$/,
    );
  });

  it("REQ-62 REQ-64 AC-58 AC-75 ends the match at beat 6 and sets beat 7 to mend; no beat is chosen", () => {
    const script = "H: strike, H: finisher, H: pin, H: strike, H: slam, H: taunt, V: strike";
    const table = changed("Premier soir", script, 6, "H: pin");
    expect(fervourOf(table)).toBe(14);
    expect(table.board.toMend).toEqual(cards("V: strike"));
    expect(table.chosenBeat).toBeUndefined();
  });
});

describe("why the first card to mend is refused", () => {
  it.each([
    [
      "Le comeback",
      "V: strike, V: taunt, H: strike",
      2,
      "V: slam",
      "Mais au temps 3, la frappe ne passe plus : le héros est au sol.",
    ],
    [
      "Premier soir",
      "H: strike, H: slam",
      1,
      "V: strike",
      "Mais au temps 2, la projection ne passe plus : le héros est sonné.",
    ],
    [
      "Premier soir",
      "H: strike, H: taunt, H: strike",
      2,
      "H: slam",
      "Mais au temps 3, la frappe ne passe plus : le méchant n'est pas debout.",
    ],
    [
      "Premier soir",
      "V: strike, H: strike, V: strike, H: strike, H: slam",
      4,
      "V: taunt",
      "Mais au temps 5, la projection ne passe plus : le méchant n'est pas sonné.",
    ],
    [
      "Premier soir",
      "H: strike, H: slam, H: taunt",
      2,
      "H: taunt",
      "Mais au temps 3, la provoc' ne passe plus : le méchant n'est ni sonné ni au sol.",
    ],
    [
      "Le comeback",
      "V: strike, V: taunt, H: strike, H: slam, H: pin, H: comeback",
      3,
      "H: comeback",
      "Mais au temps 6, le comeback ne passe plus : il faut 3 de tension.",
    ],
  ])(
    "REQ-64 on « %s » with %s, laying on beat %i %s ends with « %s »",
    (name, script, beat, card, sentence) => {
      expect(hostText(changed(name, script, beat, card)).endsWith(` ${sentence}`)).toBe(true);
    },
  );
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
  ])("REQ-66 « %s », %s: says why the last card is refused", (name, script, sentence) => {
    expect(hostText(tapped(name, script))).toBe(sentence);
  });

  it.each([
    ["REQ-09", "H: strike, H: finisher, H: pin, H: strike, H: slam, H: pin, H: strike"],
    ["REQ-10", "H: strike, H: slam, H: pin, H: strike, H: slam, H: pin, H: strike, H: slam"],
  ])("%s says the match is written, and how to change it, for « %s »", (_, script) => {
    expect(hostText(tapped("Premier soir", script))).toBe(
      "Le match est écrit. Touche une carte du plateau pour la changer.",
    );
  });

  it("REQ-55 suggests an earlier beat when no card fits the chosen one, and keeps the board", () => {
    const stuck = tapped("Premier soir", "H: strike, V: strike, H: strike, V: strike, H: strike, H: taunt");
    const table = reduceTable(stuck, { type: "tap", card: { wrestler: "hero", move: "pin" } });
    expect(table.board).toEqual(stuck.board);
    expect(hostText(table)).toBe("Aucune carte ne passe ici. Change un temps plus tôt.");
  });

  it("REQ-55 says it as soon as the card laid leaves nothing to play on the chosen beat", () => {
    const stuck = tapped("Premier soir", "H: strike, V: strike, H: strike, V: strike, H: strike, H: taunt");
    expect(hostText(stuck)).toBe(
      "Le héros nargue la salle… et le méchant se relève ! Aucune carte ne passe ici. Change un temps plus tôt.",
    );
  });

  it("REQ-55 says it when the beat chosen again leaves nothing to play", () => {
    const stuck = tapped("Premier soir", "H: strike, V: strike, H: strike, V: strike, H: strike, H: taunt");
    const chosen = reduceTable(reduceTable(stuck, { type: "choose", beat: 2 }), { type: "choose", beat: 7 });
    expect(hostText(chosen)).toBe("Aucune carte ne passe ici. Change un temps plus tôt.");
  });

  it("REQ-55 says nothing of it once the match is over, on a beat to mend", () => {
    const script = "H: strike, H: finisher, H: pin, H: strike, H: slam, H: taunt, V: strike";
    const table = changed("Premier soir", script, 6, "H: pin");
    const chosen = reduceTable(table, { type: "choose", beat: 7 });
    expect(hostText(chosen)).toBe(
      "Temps 7 : quelle carte à la place de « Frappe » ? La suite reste sur le plateau.",
    );
  });
});

const undo = (table: TableState) => reduceTable(table, { type: "undo" });
const clear = (table: TableState) => reduceTable(table, { type: "clear" });

describe("undo and clear the board", () => {
  const ac20 = "V: strike, V: slam, V: taunt, H: strike, H: finisher, H: pin, H: strike, H: slam, H: pin";

  it("REQ-70 AC-63 brings back the AC-20 board, fervour 18, when the AC-54 change is undone", () => {
    const undone = undo(changed("Le comeback", ac20, 4, "H: comeback"));
    expect(undone.board).toEqual(tapped("Le comeback", ac20).board);
    expect(fervourOf(undone)).toBe(18);
  });

  it("REQ-71 AC-63 clears to an empty board for the same contract, and undoing brings the board back", () => {
    const ac54 = changed("Le comeback", ac20, 4, "H: comeback");
    const cleared = clear(ac54);
    expect(cleared.board).toEqual(tapped("Le comeback").board);
    expect(cleared.chosenBeat).toBe(1);
    expect(undo(cleared).board).toEqual(ac54.board);
  });

  it("REQ-70 undoes as many times as there are changes since the contract was picked, and no more", () => {
    const table = clear(tapped("Premier soir", "V: strike, H: strike"));
    expect(undo(table).board).toEqual(tapped("Premier soir", "V: strike, H: strike").board);
    expect(undo(undo(table)).board).toEqual(tapped("Premier soir", "V: strike").board);
    const atStart = undo(undo(undo(table)));
    expect(atStart.board).toEqual(tapped("Premier soir").board);
    expect(undo(atStart)).toEqual(atStart);
  });

  it("REQ-70 brings back the chosen beat and the host's sentence with the board", () => {
    const chosen = reduceTable(tapped("Premier soir", perfectFirstNight), { type: "choose", beat: 3 });
    const laid = reduceTable(chosen, { type: "tap", card: { wrestler: "hero", move: "taunt" } });
    expect(undo(laid)).toEqual(chosen);
  });

  it("REQ-70 does not count a refused card or a chosen beat as a change", () => {
    const table = tapped("Premier soir", "V: strike, H: slam");
    const chosen = reduceTable(table, { type: "choose", beat: 1 });
    expect(undo(chosen).board).toEqual(tapped("Premier soir").board);
  });

  it("REQ-60 REQ-70 forgets the changes of the previous contract when one is picked", () => {
    const contract = contractNamed("Le comeback");
    const picked = reduceTable(tapped("Premier soir", "V: strike"), { type: "pick", contract });
    expect(undo(picked)).toEqual(picked);
  });
});

describe("the copies of each pile", () => {
  it("REQ-82 AC-74 counts the cards before the chosen beat", () => {
    const ac20 = "V: strike, V: slam, V: taunt, H: strike, H: finisher, H: pin, H: strike, H: slam, H: pin";
    const chosen = reduceTable(tapped("Le comeback", ac20), { type: "choose", beat: 4 });
    expect(copiesLeft(chosen)).toEqual({
      hero: { strike: 2, slam: 2, comeback: 2, finisher: 2, pin: 3 },
      villain: { strike: 2, slam: 1, taunt: 1, pin: 2 },
    });
  });

  it("REQ-82 counts every card of the match once no beat is chosen", () => {
    const written = tapped("Premier soir", perfectFirstNight);
    expect(copiesLeft(written)).toEqual({
      hero: { strike: 1, slam: 2, taunt: 2, pin: 1 },
      villain: { strike: 1, taunt: 1 },
    });
  });
});

describe("the outcome", () => {
  const ac20 = "V: strike, V: slam, V: taunt, H: strike, H: finisher, H: pin, H: strike, H: slam, H: pin";

  it("REQ-37 REQ-56 REQ-57 AC-54 declares a perfect match and names beat 4, the comeback, +8", () => {
    expect(outcomeText(changed("Le comeback", ac20, 4, "H: comeback"))).toEqual([
      "Match parfait, on ne fera jamais mieux !",
      "Le plus beau moment : temps 4, comeback du héros, +8.",
    ]);
  });

  it("REQ-36 declares the target reached with 14 on « Premier soir », and says the maximum", () => {
    const script = "V: strike, H: strike, H: slam, H: pin, H: strike, H: finisher, H: pin";
    expect(outcomeText(tapped("Premier soir", script))).toEqual([
      "14 de ferveur, objectif atteint ! Le maximum est 15.",
      "Le plus beau moment : temps 7, tombé du héros, +5.",
    ]);
  });

  it("REQ-35 AC-20 says the contract is fulfilled with 18, short of the target 20", () => {
    expect(outcomeText(tapped("Le comeback", ac20))[0]).toBe(
      "Contrat rempli avec 18, mais la salle en voulait 20. Change une carte !",
    );
  });

  it("REQ-34 AC-56 says nobody won when the mended match fills every beat without an end", () => {
    const ac55 = changed("Premier soir", perfectFirstNight, 3, "H: taunt");
    const ac56 = reduceTable(ac55, { type: "tap", card: { wrestler: "villain", move: "strike" } });
    expect(outcomeText(ac56)[0]).toBe("Aïe, personne n'a gagné.");
  });

  it("REQ-34 says every missing part: the winner, then the last beat", () => {
    const heroWins = "H: strike, H: slam, H: taunt, H: strike, H: slam, H: pin";
    expect(outcomeText(tapped("La loi du plus fort", heroWins)).slice(0, 2)).toEqual([
      "Aïe, c'est le méchant qui devait gagner.",
      "Trop tôt : il fallait finir au temps 9, pas au temps 6.",
    ]);
  });

  it("REQ-72 AC-58 AC-75 judges the match that ended at beat 6, though beat 7 is left over", () => {
    const script = "H: strike, H: finisher, H: pin, H: strike, H: slam, H: taunt, V: strike";
    const table = changed("Premier soir", script, 6, "H: pin");
    expect(hostText(table)).toBe("Un… deux… trois ! C'est fini, le héros gagne !");
    expect(outcomeText(table)).toEqual([
      "Trop tôt : il fallait finir au temps 7, pas au temps 6.",
      "Le plus beau moment : temps 6, tombé du héros, +4.",
    ]);
  });

  it("REQ-57 names no moment when no beat raised the fervour", () => {
    const oneBeat = { ...contractNamed("Premier soir"), beats: 1 };
    const table = reduceTable(startTable(oneBeat), {
      type: "tap",
      card: { wrestler: "villain", move: "strike" },
    });
    expect(outcomeText(table)).toEqual(["Aïe, personne n'a gagné."]);
  });

  it("REQ-56 says no outcome while the match is not written, nor once a beat of it is chosen", () => {
    expect(outcomeText(tapped("Premier soir", "H: strike, H: slam"))).toEqual([]);
    const written = tapped("Premier soir", perfectFirstNight);
    expect(outcomeText(reduceTable(written, { type: "choose", beat: 3 }))).toEqual([]);
  });
});

describe("the next challenge", () => {
  const ac20 = "V: strike, V: slam, V: taunt, H: strike, H: finisher, H: pin, H: strike, H: slam, H: pin";

  it("offers « La loi du plus fort » once « Le comeback » is fulfilled", () => {
    expect(nextContract(changed("Le comeback", ac20, 4, "H: comeback"))?.name).toBe("La loi du plus fort");
    expect(nextContract(tapped("Le comeback", ac20))?.name).toBe("La loi du plus fort");
  });

  it("offers none while the contract is failed, or not judged", () => {
    const ac55 = changed("Premier soir", perfectFirstNight, 3, "H: taunt");
    expect(nextContract(ac55)).toBeUndefined();
    expect(
      nextContract(reduceTable(ac55, { type: "tap", card: { wrestler: "villain", move: "strike" } })),
    ).toBeUndefined();
  });

  it("offers none after the last contract, even fulfilled", () => {
    const villainWins =
      "V: strike, V: slam, V: pin, V: strike, V: slam, V: pin, V: strike, V: finisher, V: pin";
    const table = tapped("La loi du plus fort", villainWins);
    expect(outcomeText(table)).toEqual([
      "13 de ferveur, objectif atteint ! Le maximum est 15.",
      "Le plus beau moment : temps 6, tombé du méchant, +4.",
    ]);
    expect(nextContract(table)).toBeUndefined();
  });
});
