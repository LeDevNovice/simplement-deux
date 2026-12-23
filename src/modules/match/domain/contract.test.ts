import { describe, expect, it } from "vitest";

import { contracts } from "./contract.ts";

describe("contracts of milestone 1", () => {
  it("REQ-01 AC-01 offers Premier soir, Le comeback and La loi du plus fort, in this order", () => {
    expect(contracts.map(({ name, beats, target }) => ({ name, beats, target }))).toEqual([
      { name: "Premier soir", beats: 7, target: 13 },
      { name: "Le comeback", beats: 9, target: 20 },
      { name: "La loi du plus fort", beats: 9, target: 13 },
    ]);
  });

  it("REQ-01 gives each contract the winner, finish, maximum and hand of product.md §2.5", () => {
    expect(contracts).toEqual([
      {
        name: "Premier soir",
        winner: "hero",
        finish: "pinfall",
        beats: 7,
        target: 13,
        maximum: 15,
        hand: {
          hero: { strike: 3, slam: 3, taunt: 2, finisher: 1, pin: 3 },
          villain: { strike: 2, taunt: 1 },
        },
      },
      {
        name: "Le comeback",
        winner: "hero",
        finish: "pinfall",
        beats: 9,
        target: 20,
        maximum: 22,
        hand: {
          hero: { strike: 2, slam: 2, comeback: 2, finisher: 2, pin: 3 },
          villain: { strike: 3, slam: 2, taunt: 2, pin: 2 },
        },
      },
      {
        name: "La loi du plus fort",
        winner: "villain",
        finish: "pinfall",
        beats: 9,
        target: 13,
        maximum: 15,
        hand: {
          hero: { strike: 2, slam: 2, taunt: 2, pin: 2 },
          villain: { strike: 4, slam: 2, finisher: 2, taunt: 2, pin: 3 },
        },
      },
    ]);
  });

  it("REQ-01 keeps each hand in the order of product.md §2.5, the order the screen shows", () => {
    expect(contracts.map(({ hand }) => [Object.keys(hand.hero), Object.keys(hand.villain)])).toEqual([
      [
        ["strike", "slam", "taunt", "finisher", "pin"],
        ["strike", "taunt"],
      ],
      [
        ["strike", "slam", "comeback", "finisher", "pin"],
        ["strike", "slam", "taunt", "pin"],
      ],
      [
        ["strike", "slam", "taunt", "pin"],
        ["strike", "slam", "finisher", "taunt", "pin"],
      ],
    ]);
  });
});
