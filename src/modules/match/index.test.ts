import { describe, expect, it } from "vitest";

import { type Card, type Draft, listContracts, placeCard, startScript, viewDraft } from "./index.ts";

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
  it("REQ-44 REQ-45 AC-36 shows conditions, staminas, tension and the hand left, and no fervour", () => {
    expect(viewDraft(aDraft("Le comeback", villain("strike"), villain("slam")))).toEqual({
      hero: { condition: "down", stamina: 3 },
      villain: { condition: "standing", stamina: 6 },
      tension: 2,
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
    expect(placeCard(aDraft("Le méchant gagne", ...cards), card)).toEqual({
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
