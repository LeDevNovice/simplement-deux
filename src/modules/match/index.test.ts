import { describe, expect, it } from "vitest";

import {
  type Board,
  type Card,
  type Draft,
  type MatchRun,
  layCard,
  listContracts,
  listLayable,
  listPlayable,
  placeCard,
  runMatch,
  startBoard,
  startScript,
  takeBack,
  viewBoard,
  viewDraft,
} from "./index.ts";

const hero = (move: Card["move"]): Card => ({ wrestler: "hero", move });
const villain = (move: Card["move"]): Card => ({ wrestler: "villain", move });

/** Every card there is, in a hand or not. */
const anyCard = (["strike", "slam", "taunt", "finisher", "comeback", "pin"] as const).flatMap((move) => [
  hero(move),
  villain(move),
]);

/** A draft of the contract named `name`, with `cards` placed; every one of them must be accepted. */
function aDraft(name: string, ...cards: Card[]): Draft {
  const contract = listContracts().find((each) => each.name === name);
  if (contract === undefined) throw new Error(`no contract named ${name}`);
  return cards.reduce((draft, card) => {
    const placed = placeCard(draft, card);
    if (placed.tag === "refused") throw new Error(`${card.wrestler} ${card.move}: ${placed.reason}`);
    return placed;
  }, startScript(contract));
}

describe("build a script", () => {
  it("REQ-44 REQ-45 AC-36 shows conditions, staminas, tension, the hand left and the fervour", () => {
    expect(viewDraft(aDraft("Le comeback", villain("strike"), villain("slam")))).toEqual({
      hero: { condition: "down", stamina: 3 },
      villain: { condition: "standing", stamina: 6 },
      tension: 2,
      fervour: 0,
      hand: {
        hero: { strike: 2, slam: 2, comeback: 2, finisher: 2, pin: 3 },
        villain: { strike: 2, slam: 1, taunt: 2, pin: 2 },
      },
    });
  });

  it("REQ-44 leaves a move with no copy left out of the hand", () => {
    expect(viewDraft(aDraft("Premier soir", hero("strike"), hero("finisher"))).hand).toEqual({
      hero: { strike: 2, slam: 3, taunt: 2, pin: 3 },
      villain: { strike: 2, taunt: 1 },
    });
  });

  it("REQ-45 shows the fervour reached by the cards placed", () => {
    expect(viewDraft(aDraft("Premier soir", hero("strike"), hero("slam"))).fervour).toBe(3);
  });

  it("REQ-51 AC-44 lists every card that can be placed, with its copies left and the view once placed", () => {
    const draft = aDraft("Le comeback", villain("strike"), villain("slam"), villain("taunt"));
    const standing = { condition: "standing", stamina: 3 };
    expect(listPlayable(draft)).toMatchObject([
      {
        card: villain("strike"),
        copiesLeft: 2,
        view: { hero: { condition: "dazed", stamina: 2 }, tension: 5, fervour: 0 },
      },
      {
        card: hero("strike"),
        copiesLeft: 2,
        view: { hero: standing, villain: { condition: "dazed", stamina: 5 }, tension: 4, fervour: 1 },
      },
      {
        card: hero("comeback"),
        copiesLeft: 2,
        view: { hero: standing, villain: { condition: "dazed", stamina: 4 }, tension: 0, fervour: 8 },
      },
    ]);
  });

  it.each([
    { name: "Premier soir", cards: [villain("strike")], listed: [villain("taunt"), hero("strike")] },
    {
      name: "La loi du plus fort",
      cards: [villain("strike")],
      listed: [villain("slam"), villain("taunt"), villain("finisher"), hero("strike")],
    },
    {
      name: "La loi du plus fort",
      cards: [villain("strike"), villain("slam")],
      listed: [villain("taunt"), villain("pin")],
    },
  ])("REQ-51 AC-46 lists the villain's cards first, then the hero's: $name, $cards.length", (example) => {
    const playable = listPlayable(aDraft(example.name, ...example.cards));
    expect(playable.map(({ card }) => card)).toEqual(example.listed);
  });

  it("REQ-55 AC-47 lists no card when none can be placed before the last beat", () => {
    const strikes = [hero("strike"), villain("strike"), hero("strike"), villain("strike"), hero("strike")];
    expect(listPlayable(aDraft("Premier soir", ...strikes, hero("taunt")))).toEqual([]);
  });

  it("REQ-05 AC-05 refuses a pin while the opponent is not down", () => {
    expect(placeCard(aDraft("Premier soir"), hero("pin"))).toEqual({
      tag: "refused",
      reason: "opponentNotDown",
    });
  });

  it.each([
    { cards: [hero("strike")], card: hero("strike"), reason: "opponentNotStanding" },
    { cards: [], card: hero("slam"), reason: "opponentNotDazed" },
    { cards: [], card: hero("finisher"), reason: "opponentNotDazed" },
    { cards: [hero("strike"), hero("slam")], card: hero("finisher"), reason: "opponentNotDazed" },
    { cards: [], card: villain("taunt"), reason: "opponentNotDazedOrDown" },
  ])("REQ-05 refuses $card.wrestler $card.move with $reason", ({ cards, card, reason }) => {
    expect(placeCard(aDraft("Premier soir", ...cards), card)).toEqual({ tag: "refused", reason });
  });

  it("REQ-04 REQ-05 AC-04 refuses a comeback while the tension is below 3", () => {
    expect(placeCard(aDraft("Le comeback", villain("strike")), hero("comeback"))).toEqual({
      tag: "refused",
      reason: "tensionBelow3",
    });
  });

  it("REQ-08 AC-08 refuses a card with no copy left", () => {
    const draft = aDraft("Premier soir", hero("strike"), hero("finisher"), hero("taunt"), hero("strike"));
    expect(placeCard(draft, hero("finisher"))).toEqual({ tag: "refused", reason: "noneLeft" });
  });

  it("REQ-08 REQ-42 AC-32 gives none left before the move's condition", () => {
    expect(placeCard(aDraft("Premier soir"), villain("comeback"))).toEqual({
      tag: "refused",
      reason: "noneLeft",
    });
  });

  it("REQ-07 REQ-42 AC-06 refuses a slam by a dazed wrestler, before the slam's condition", () => {
    expect(placeCard(aDraft("Premier soir", villain("strike")), hero("slam"))).toEqual({
      tag: "refused",
      reason: "wrestlerDazed",
    });
  });

  it("REQ-07 REQ-42 gives a dazed wrestler before none left", () => {
    expect(placeCard(aDraft("Premier soir", hero("strike")), villain("slam"))).toEqual({
      tag: "refused",
      reason: "wrestlerDazed",
    });
  });

  it("REQ-07 lets a dazed hero strike, or make a comeback", () => {
    const dazed = [villain("strike"), villain("slam"), villain("taunt"), villain("strike")];
    expect(placeCard(aDraft("Le comeback", ...dazed), hero("strike"))).toMatchObject({ tag: "draft" });
    expect(placeCard(aDraft("Le comeback", ...dazed), hero("comeback"))).toMatchObject({ tag: "draft" });
  });

  it("REQ-06 AC-07 refuses any card of a down wrestler", () => {
    expect(placeCard(aDraft("Le comeback", villain("strike"), villain("slam")), hero("strike"))).toEqual({
      tag: "refused",
      reason: "wrestlerDown",
    });
  });

  it("REQ-06 REQ-42 gives a down wrestler before none left", () => {
    expect(placeCard(aDraft("Premier soir", hero("strike"), hero("slam")), villain("pin"))).toEqual({
      tag: "refused",
      reason: "wrestlerDown",
    });
  });

  it.each(anyCard)("REQ-10 REQ-42 AC-10 refuses $wrestler $move once every beat is filled", (card) => {
    const near = [hero("strike"), hero("slam"), hero("pin")];
    const draft = aDraft("Premier soir", ...near, ...near, hero("strike"));
    expect(placeCard(draft, card)).toEqual({ tag: "refused", reason: "everyBeatFilled" });
  });

  it("REQ-10 REQ-42 gives every beat filled before a down wrestler", () => {
    const raised = [hero("strike"), hero("slam"), hero("taunt")];
    const cards = [...raised, hero("strike"), hero("taunt"), hero("strike"), hero("slam")];
    expect(placeCard(aDraft("Premier soir", ...cards), villain("strike"))).toEqual({
      tag: "refused",
      reason: "everyBeatFilled",
    });
  });

  it.each(anyCard)("REQ-09 REQ-42 AC-09 refuses $wrestler $move once the hero has won", (card) => {
    const cards = [hero("strike"), hero("finisher"), hero("pin"), hero("strike"), hero("slam"), hero("pin")];
    expect(placeCard(aDraft("Premier soir", ...cards), card)).toEqual({
      tag: "refused",
      reason: "matchOver",
    });
  });

  it.each(anyCard)("REQ-09 REQ-42 refuses $wrestler $move once the villain has won", (card) => {
    const cards = (["strike", "finisher", "taunt", "strike", "slam", "pin"] as const).map(villain);
    expect(placeCard(aDraft("La loi du plus fort", ...cards), card)).toEqual({
      tag: "refused",
      reason: "matchOver",
    });
  });

  it.each(anyCard)(
    "REQ-09 REQ-42 AC-33 gives the match over before every beat filled, for $wrestler $move",
    (card) => {
      const cards = [
        ...(["strike", "slam", "taunt"] as const).map(villain),
        ...(["comeback", "finisher", "pin", "strike", "slam", "pin"] as const).map(hero),
      ];
      expect(placeCard(aDraft("Le comeback", ...cards), card)).toEqual({
        tag: "refused",
        reason: "matchOver",
      });
    },
  );

  it("REQ-05 refuses a comeback at tension 2 and accepts it at tension 3", () => {
    const at2 = aDraft("Le comeback", villain("strike"), hero("strike"), villain("strike"));
    expect(viewDraft(at2).tension).toBe(2);
    expect(placeCard(at2, hero("comeback"))).toEqual({ tag: "refused", reason: "tensionBelow3" });
    const at3 = aDraft("Le comeback", villain("strike"), villain("taunt"));
    expect(viewDraft(at3).tension).toBe(3);
    expect(placeCard(at3, hero("comeback"))).toMatchObject({ tag: "draft" });
  });

  it("REQ-05 refuses a comeback while the villain is not standing", () => {
    const raised = [villain("strike"), villain("slam"), villain("taunt")];
    expect(placeCard(aDraft("Le comeback", ...raised, hero("strike")), hero("comeback"))).toEqual({
      tag: "refused",
      reason: "opponentNotStanding",
    });
  });
});

/** The draft once taken back, which must be accepted. */
function takenBack(draft: Draft, toBeat?: number): Draft {
  const result = takeBack(draft, toBeat);
  if (result.tag === "refused") throw new Error(result.reason);
  return result;
}

describe("take back cards", () => {
  /** The AC-17 script of "Le comeback", with its comeback placed. */
  const comebackPlaced = [villain("strike"), villain("slam"), villain("taunt"), hero("comeback")];

  it("REQ-11 AC-11 takes back the last card without a beat", () => {
    const draft = takenBack(aDraft("Le comeback", villain("strike"), villain("slam")));
    expect(draft.script).toEqual([villain("strike")]);
    expect(viewDraft(draft)).toMatchObject({
      hero: { condition: "dazed", stamina: 5 },
      hand: { villain: { slam: 2 } },
    });
  });

  it("REQ-11 AC-35 takes back every card from the given beat", () => {
    const draft = takenBack(aDraft("Le comeback", ...comebackPlaced), 2);
    expect(draft.script).toEqual([villain("strike")]);
    expect(viewDraft(draft)).toMatchObject({
      tension: 1,
      hand: { villain: { slam: 2, taunt: 2 }, hero: { comeback: 2 } },
    });
  });

  it("REQ-11 takes back the whole script from beat 1", () => {
    expect(takenBack(aDraft("Le comeback", ...comebackPlaced), 1)).toEqual(aDraft("Le comeback"));
  });

  it("REQ-11 leaves the script as it is from a beat with no card yet", () => {
    const draft = aDraft("Le comeback", ...comebackPlaced);
    expect(takenBack(draft, 5)).toEqual(draft);
  });

  it("REQ-11 opens the match again when the three count is taken back", () => {
    const cards = [hero("strike"), hero("finisher"), hero("pin"), hero("strike"), hero("slam")];
    const over = aDraft("Premier soir", ...cards, hero("pin"));
    expect(placeCard(takenBack(over), hero("taunt"))).toMatchObject({ tag: "draft" });
  });

  it.each([undefined, 1, 2])("REQ-43 AC-34 refuses to take back from an empty script, beat %s", (toBeat) => {
    expect(takeBack(aDraft("Le comeback"), toBeat)).toEqual({ tag: "refused", reason: "scriptEmpty" });
  });
});

/** The AC-19 script of "Le comeback". */
const perfectComeback = [
  ...(["strike", "slam", "taunt"] as const).map(villain),
  ...(["comeback", "finisher", "pin", "strike", "slam", "pin"] as const).map(hero),
];

/** The AC-09 script of "Premier soir": three count at beat 6 out of 7. */
const earlyWin = (["strike", "finisher", "pin", "strike", "slam", "pin"] as const).map(hero);

const standing = (stamina: number) => ({ condition: "standing", stamina });
const dazed = (stamina: number) => ({ condition: "dazed", stamina });
const down = (stamina: number) => ({ condition: "down", stamina });
const defeated = { condition: "defeated", stamina: 0 };

/** The run of a draft, which must be accepted. */
function runOf(draft: Draft): MatchRun {
  const run = runMatch(draft);
  if (run.tag === "refused") throw new Error(run.reason);
  return run;
}

describe("run the match", () => {
  it.each([0, 3, 8])("REQ-12 AC-12 refuses the run after %s cards out of 9, the match not over", (placed) => {
    const draft = aDraft("Le comeback", ...perfectComeback.slice(0, placed));
    expect(runMatch(draft)).toEqual({ tag: "refused", reason: "beatsEmpty" });
  });

  it("REQ-31 AC-19 AC-23 plays one entry per beat, with the card, both wrestlers, the tension and the fervour", () => {
    expect(runOf(aDraft("Le comeback", ...perfectComeback)).playByPlay).toEqual([
      { card: villain("strike"), hero: dazed(5), villain: standing(6), tension: 1, fervour: 0 },
      { card: villain("slam"), hero: down(3), villain: standing(6), tension: 2, fervour: 0 },
      { card: villain("taunt"), hero: standing(3), villain: standing(6), tension: 4, fervour: 0 },
      { card: hero("comeback"), hero: standing(3), villain: dazed(4), tension: 0, fervour: 8 },
      { card: hero("finisher"), hero: standing(3), villain: down(1), tension: 0, fervour: 11 },
      { card: hero("pin"), hero: standing(3), villain: standing(2), tension: 0, fervour: 15 },
      { card: hero("strike"), hero: standing(3), villain: dazed(1), tension: 0, fervour: 16 },
      { card: hero("slam"), hero: standing(3), villain: down(0), tension: 0, fervour: 18 },
      { card: hero("pin"), hero: standing(3), villain: defeated, tension: 0, fervour: 22 },
    ]);
  });

  it("REQ-31 tells a run from a refusal by its tag", () => {
    expect(runMatch(aDraft("Le comeback", ...perfectComeback)).tag).toBe("run");
  });

  it("REQ-32 AC-24 plays the same match from the same script", () => {
    const draft = aDraft("Le comeback", ...perfectComeback);
    expect(runOf(draft)).toEqual(runOf(draft));
  });

  it("REQ-33 REQ-37 AC-19 declares the contract fulfilled and the match perfect at the maximum", () => {
    expect(runOf(aDraft("Le comeback", ...perfectComeback)).outcome).toEqual({
      tag: "fulfilled",
      fervour: 22,
      targetReached: true,
      perfectMatch: true,
    });
  });

  it("REQ-33 REQ-36 AC-20 declares the contract fulfilled without the target below it", () => {
    const cards = [
      ...(["strike", "slam", "taunt"] as const).map(villain),
      ...(["strike", "finisher", "pin", "strike", "slam", "pin"] as const).map(hero),
    ];
    expect(runOf(aDraft("Le comeback", ...cards)).outcome).toEqual({
      tag: "fulfilled",
      fervour: 18,
      targetReached: false,
      perfectMatch: false,
    });
  });

  it.each([
    { moves: ["strike", "finisher", "pin", "strike", "slam", "pin"], fervour: 15, perfect: true },
    { moves: ["strike", "slam", "pin", "strike", "finisher", "pin"], fervour: 14, perfect: false },
    { moves: ["strike", "slam", "taunt", "strike", "finisher", "pin"], fervour: 13, perfect: false },
  ] as const)(
    "REQ-36 REQ-37 AC-27 reaches the target 13 with fervour $fervour, perfect: $perfect",
    ({ moves, fervour, perfect }) => {
      expect(runOf(aDraft("Premier soir", villain("strike"), ...moves.map(hero))).outcome).toEqual({
        tag: "fulfilled",
        fervour,
        targetReached: true,
        perfectMatch: perfect,
      });
    },
  );

  it("REQ-34 AC-25 plays a match that ends early, and fails it for the last beat", () => {
    const run = runOf(aDraft("Premier soir", ...earlyWin));
    expect(run.playByPlay).toHaveLength(6);
    expect(run.outcome).toEqual({ tag: "failed", missing: [{ part: "endedEarly", beat: 6 }] });
  });

  it("REQ-34 AC-26 fails a match that did not end, and only for that", () => {
    const cards = (["strike", "slam", "pin", "strike", "slam", "pin", "strike"] as const).map(hero);
    expect(runOf(aDraft("Premier soir", ...cards)).outcome).toEqual({
      tag: "failed",
      missing: [{ part: "didNotEnd" }],
    });
  });

  it("REQ-34 AC-39 fails a match won by the wrong wrestler at the last beat", () => {
    const cards = [
      ...(["strike", "taunt", "strike"] as const).map(villain),
      ...(["strike", "slam", "taunt", "strike", "slam", "pin"] as const).map(hero),
    ];
    expect(runOf(aDraft("La loi du plus fort", ...cards)).outcome).toEqual({
      tag: "failed",
      missing: [{ part: "wrongWinner" }],
    });
  });

  it("REQ-34 AC-40 gives both missing parts, the winner first", () => {
    const cards = (["strike", "slam", "taunt", "strike", "slam", "pin"] as const).map(hero);
    expect(runOf(aDraft("La loi du plus fort", villain("strike"), ...cards)).outcome).toEqual({
      tag: "failed",
      missing: [{ part: "wrongWinner" }, { part: "endedEarly", beat: 7 }],
    });
  });

  it("REQ-34 does not blame the winner when the villain wins as required, but too early", () => {
    const cards = (["strike", "finisher", "taunt", "strike", "slam", "pin"] as const).map(villain);
    expect(runOf(aDraft("La loi du plus fort", ...cards)).outcome).toEqual({
      tag: "failed",
      missing: [{ part: "endedEarly", beat: 6 }],
    });
  });

  it("REQ-57 AC-51 names the beat that raised the fervour the most, and by how much", () => {
    expect(runOf(aDraft("Le comeback", ...perfectComeback)).strongestMoment).toEqual({ beat: 4, raise: 8 });
  });

  it("REQ-57 names the first beat when it is the strongest", () => {
    const contract = { ...listContracts()[0]!, beats: 1 };
    const placed = placeCard(startScript(contract), hero("strike"));
    if (placed.tag === "refused") throw new Error(placed.reason);
    expect(runOf(placed).strongestMoment).toEqual({ beat: 1, raise: 1 });
  });

  it("REQ-57 names the earliest beat when several raised the fervour as much", () => {
    const raises = [hero("strike"), hero("taunt"), hero("strike"), hero("taunt")];
    const cards = [villain("strike"), ...raises, villain("strike"), villain("taunt")];
    expect(runOf(aDraft("Premier soir", ...cards)).strongestMoment).toEqual({ beat: 2, raise: 1 });
  });

  it("REQ-57 names no beat when none raised the fervour", () => {
    const contract = { ...listContracts()[0]!, beats: 1 };
    const placed = placeCard(startScript(contract), villain("strike"));
    if (placed.tag === "refused") throw new Error(placed.reason);
    expect(runOf(placed).strongestMoment).toBeUndefined();
  });

  it("REQ-38 AC-28 leaves the draft as it was, ready to be changed", () => {
    const draft = aDraft("Premier soir", ...earlyWin);
    runOf(draft);
    expect(draft).toEqual(aDraft("Premier soir", ...earlyWin));
    expect(takenBack(draft).script).toEqual(earlyWin.slice(0, 5));
  });
});

/** The board after a card laid on a beat, which must be accepted. */
function laid(board: Board, beat: number, card: Card): Board {
  const next = layCard(board, beat, card);
  if (next.tag === "refused")
    throw new Error(`${card.wrestler} ${card.move} on beat ${beat}: ${next.reason}`);
  return next;
}

/** A board of the contract named `name`, with `cards` laid from beat 1. */
const aBoard = (name: string, ...cards: Card[]): Board =>
  cards.reduce((board, card, index) => laid(board, index + 1, card), startBoard(aDraft(name).contract));

/** The AC-27 script of "Premier soir". */
const perfectFirstNight = [
  villain("strike"),
  ...(["strike", "finisher", "pin", "strike", "slam", "pin"] as const).map(hero),
];

describe("change one card on the board", () => {
  it("REQ-61 starts with an empty match, nothing to mend and beat 1 to fill", () => {
    const draft = aDraft("Premier soir");
    expect(startBoard(draft.contract)).toEqual({ tag: "board", draft, toMend: [] });
    expect(viewBoard(aBoard("Premier soir"))).toEqual({ beats: [], toMend: [], nextBeat: 1 });
  });

  it("REQ-61 shows each card laid with the match after it and the fervour it brought", () => {
    const board = aBoard("Premier soir", ...perfectFirstNight.slice(0, 4));
    const { beats, ...rest } = viewBoard(board);
    expect(rest).toEqual({ toMend: [], nextBeat: 5 });
    expect(beats.map(({ card }) => card)).toEqual(perfectFirstNight.slice(0, 4));
    expect(beats.map(({ gain }) => gain)).toEqual([0, 1, 3, 3]);
    expect(beats[2]?.view).toEqual(viewDraft(aDraft("Premier soir", ...perfectFirstNight.slice(0, 3))));
    expect(beats[2]?.view).toMatchObject({ hero: standing(5), villain: down(2), tension: 1, fervour: 4 });
  });

  it("REQ-61 REQ-62 AC-54 replaces one card and keeps the 8 others", () => {
    const script = perfectComeback.with(3, hero("strike"));
    const before = aBoard("Le comeback", ...script);
    expect(runOf(before.draft).outcome).toMatchObject({ tag: "fulfilled", fervour: 18 });
    const board = laid(before, 4, hero("comeback"));
    expect(board.draft.script).toEqual(perfectComeback);
    expect(viewBoard(board).toMend).toEqual([]);
    expect(runOf(board.draft)).toMatchObject({
      outcome: { tag: "fulfilled", fervour: 22, perfectMatch: true },
      strongestMoment: { beat: 4, raise: 8 },
    });
    expect(viewBoard(before).beats[3]?.card).toEqual(hero("strike"));
  });

  it("REQ-62 AC-55 puts aside the first kept card refused and all those after it", () => {
    const board = laid(aBoard("Premier soir", ...perfectFirstNight), 3, hero("taunt"));
    const { beats, ...rest } = viewBoard(board);
    expect(beats.map(({ card }) => card)).toEqual([villain("strike"), hero("strike"), hero("taunt")]);
    expect(beats[2]?.view).toMatchObject({ fervour: 2, tension: 1, villain: standing(5) });
    expect(rest).toEqual({
      toMend: perfectFirstNight.slice(3),
      mendReason: "opponentNotDown",
      nextBeat: 4,
    });
  });

  it("REQ-61 REQ-62 AC-56 mends the match with one card, and the cards put aside follow again", () => {
    const askew = laid(aBoard("Premier soir", ...perfectFirstNight), 3, hero("taunt"));
    const board = laid(askew, 4, villain("strike"));
    const { beats, ...rest } = viewBoard(board);
    expect(rest).toEqual({ toMend: [] });
    expect(beats.slice(4).map(({ card }) => card)).toEqual([hero("strike"), hero("slam"), hero("pin")]);
    expect(beats[6]?.view.fervour).toBe(8);
    expect(runOf(board.draft).outcome).toEqual({ tag: "failed", missing: [{ part: "didNotEnd" }] });
  });

  it("REQ-62 AC-57 puts aside a later card whose last copy is now used earlier", () => {
    const later = (["strike", "slam", "pin", "strike", "finisher", "pin"] as const).map(hero);
    const before = aBoard("Premier soir", villain("strike"), ...later);
    expect(viewDraft(before.draft).fervour).toBe(14);
    const { beats, ...rest } = viewBoard(laid(before, 3, hero("finisher")));
    expect(beats).toHaveLength(5);
    expect(beats[4]?.view.fervour).toBe(8);
    expect(rest).toEqual({ toMend: [hero("finisher"), hero("pin")], mendReason: "noneLeft", nextBeat: 6 });
  });

  it("REQ-62 REQ-72 AC-58 judges the match that ended, with the card after it to mend", () => {
    const before = aBoard("Premier soir", ...earlyWin.with(5, hero("taunt")), villain("strike"));
    expect(viewDraft(before.draft).fervour).toBe(11);
    const board = laid(before, 6, hero("pin"));
    const { beats, ...rest } = viewBoard(board);
    expect(beats[5]?.view).toMatchObject({ fervour: 14, villain: defeated });
    expect(rest).toEqual({ toMend: [villain("strike")], mendReason: "matchOver" });
    expect(runOf(board.draft).outcome).toEqual({ tag: "failed", missing: [{ part: "endedEarly", beat: 6 }] });
  });

  it("REQ-62 keeps the cards already to mend when an earlier beat changes again", () => {
    const askew = laid(aBoard("Premier soir", ...perfectFirstNight), 3, hero("taunt"));
    const board = laid(askew, 3, hero("finisher"));
    expect(board).toEqual(aBoard("Premier soir", ...perfectFirstNight));
  });

  it("REQ-63 AC-59 refuses a card on a beat after the first one empty", () => {
    const refused = { tag: "refused", reason: "earlierBeatFirst" };
    expect(layCard(aBoard("Premier soir"), 3, hero("strike"))).toEqual(refused);
    expect(layCard(aBoard("Premier soir"), 2, hero("strike"))).toEqual(refused);
  });

  it("REQ-63 refuses a card on a beat after the first one to mend", () => {
    const askew = laid(aBoard("Premier soir", ...perfectFirstNight), 3, hero("taunt"));
    expect(layCard(askew, 5, villain("strike"))).toEqual({ tag: "refused", reason: "earlierBeatFirst" });
  });

  it("REQ-62 refuses the new card by the match before its beat, not after it", () => {
    const board = aBoard("Premier soir", ...perfectFirstNight);
    expect(layCard(board, 2, hero("slam"))).toEqual({ tag: "refused", reason: "wrestlerDazed" });
  });

  it.each([
    { cards: perfectFirstNight, beat: 8, reason: "matchOver" },
    {
      cards: [...earlyWin.slice(0, 5), hero("taunt"), villain("strike")],
      beat: 8,
      reason: "everyBeatFilled",
    },
  ])("REQ-62 refuses a card after the last beat with $reason", ({ cards, beat, reason }) => {
    expect(layCard(aBoard("Premier soir", ...cards), beat, hero("strike"))).toEqual({
      tag: "refused",
      reason,
    });
  });

  it("REQ-65 AC-61 lists the cards a filled beat accepts, seen right after that beat", () => {
    const board = aBoard("Le comeback", ...perfectComeback);
    expect(viewBoard(board).nextBeat).toBeUndefined();
    const layable = listLayable(board, 4);
    expect(layable.map(({ card }) => card)).toEqual([villain("strike"), hero("strike"), hero("comeback")]);
    expect(layable[2]).toMatchObject({ copiesLeft: 2, view: { fervour: 8, tension: 0 } });
  });

  it("REQ-65 lists the cards of the first beat to mend, and none for a later beat", () => {
    const askew = laid(aBoard("Premier soir", ...perfectFirstNight), 3, hero("taunt"));
    expect(listLayable(askew, 4).map(({ card }) => card)).toEqual([villain("strike"), hero("strike")]);
    expect(listLayable(askew, 5)).toEqual([]);
  });
});
