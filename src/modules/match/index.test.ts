import { describe, expect, it } from "vitest";

import {
  type Card,
  type Draft,
  listContracts,
  listPlayable,
  placeCard,
  startScript,
  takeBack,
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
