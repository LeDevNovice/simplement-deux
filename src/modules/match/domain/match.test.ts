import { describe, expect, expectTypeOf, it } from "vitest";

import type { MatchEvent } from "./match.ts";
import { aMatch, hero, villain } from "./testing/match-builder.ts";

describe("match machine", () => {
  it("REQ-03 AC-03 starts with both wrestlers standing at stamina 6, the referee watching, tension and fervour 0", () => {
    expect(aMatch().state()).toEqual({
      hero: { condition: "standing", stamina: 6 },
      villain: { condition: "standing", stamina: 6 },
      referee: "watching",
      tension: 0,
      fervour: 0,
    });
  });

  it("REQ-14 makes the hero dazed with 1 stamina less when the villain strikes", () => {
    expect(aMatch().after(villain("strike")).state()).toMatchObject({
      hero: { condition: "dazed", stamina: 5 },
      villain: { condition: "standing", stamina: 6 },
    });
  });

  it("REQ-14 makes the villain dazed with 1 stamina less when the hero strikes", () => {
    expect(aMatch().after(hero("strike")).state()).toMatchObject({
      hero: { condition: "standing", stamina: 6 },
      villain: { condition: "dazed", stamina: 5 },
    });
  });

  it("REQ-13 AC-13 makes a dazed hero who strikes standing again, and the villain dazed", () => {
    expect(aMatch().after(villain("strike"), hero("strike")).state()).toMatchObject({
      hero: { condition: "standing", stamina: 5 },
      villain: { condition: "dazed", stamina: 5 },
    });
  });

  it("REQ-20 AC-13 raises the fervour by 1, not the tension, when the hero strikes", () => {
    expect(aMatch().after(villain("strike"), hero("strike")).state()).toMatchObject({
      tension: 1,
      fervour: 1,
    });
  });

  it("REQ-19 raises the tension by 1, not the fervour, when the villain strikes", () => {
    expect(aMatch().after(villain("strike")).state()).toMatchObject({ tension: 1, fervour: 0 });
  });

  it("REQ-15 makes the dazed hero down with 2 stamina less when the villain slams", () => {
    expect(aMatch().after(villain("strike"), villain("slam")).state()).toMatchObject({
      hero: { condition: "down", stamina: 3 },
      villain: { condition: "standing", stamina: 6 },
    });
  });

  it("REQ-15 makes the dazed villain down with 2 stamina less when the hero slams", () => {
    expect(aMatch().after(hero("strike"), hero("slam")).state()).toMatchObject({
      hero: { condition: "standing", stamina: 6 },
      villain: { condition: "down", stamina: 3 },
    });
  });

  it("REQ-20 raises the fervour by 2, not the tension, when the hero slams", () => {
    expect(aMatch().after(hero("strike"), hero("slam")).state()).toMatchObject({
      tension: 0,
      fervour: 1 + 2,
    });
  });

  it("REQ-19 raises the tension by 1, not the fervour, when the villain slams", () => {
    expect(aMatch().after(villain("strike"), villain("slam")).state()).toMatchObject({
      tension: 1 + 1,
      fervour: 0,
    });
  });

  it("REQ-16 AC-14 makes the down hero standing, stamina unchanged, when the villain taunts", () => {
    expect(aMatch().after(villain("strike"), villain("slam"), villain("taunt")).state()).toMatchObject({
      hero: { condition: "standing", stamina: 3 },
      villain: { condition: "standing", stamina: 6 },
    });
  });

  it("REQ-16 makes the dazed villain standing, stamina unchanged, when the hero taunts", () => {
    expect(aMatch().after(hero("strike"), hero("taunt")).state()).toMatchObject({
      hero: { condition: "standing", stamina: 6 },
      villain: { condition: "standing", stamina: 5 },
    });
  });

  it("REQ-19 AC-14 raises the tension by 2, not the fervour, when the villain taunts", () => {
    expect(aMatch().after(villain("strike"), villain("slam"), villain("taunt")).state()).toMatchObject({
      tension: 1 + 1 + 2,
      fervour: 0,
    });
  });

  it("REQ-20 raises the fervour by 1, not the tension, when the hero taunts", () => {
    expect(aMatch().after(hero("strike"), hero("taunt")).state()).toMatchObject({
      tension: 0,
      fervour: 1 + 1,
    });
  });

  it("REQ-17 AC-15 makes the dazed hero down with 3 stamina less when the villain makes a finisher", () => {
    expect(aMatch().after(villain("strike"), villain("finisher")).state()).toMatchObject({
      hero: { condition: "down", stamina: 2 },
      villain: { condition: "standing", stamina: 6 },
    });
  });

  it("REQ-19 REQ-21 AC-15 raises the tension by 1 and the fervour by 3 at the villain's first finisher", () => {
    expect(aMatch().after(villain("strike"), villain("finisher")).state()).toMatchObject({
      tension: 1 + 1,
      fervour: 3,
    });
  });

  it("REQ-21 REQ-30 AC-16 raises the fervour only at the villain's first finisher, and keeps the tension at 6", () => {
    const twoFinishers = [
      villain("strike"),
      villain("finisher"),
      villain("taunt"),
      villain("strike"),
      villain("finisher"),
    ];
    expect(
      aMatch()
        .after(...twoFinishers)
        .state(),
    ).toMatchObject({ tension: 6, fervour: 3 });
    expect(
      aMatch()
        .after(...twoFinishers, villain("taunt"))
        .state(),
    ).toMatchObject({ tension: 6, fervour: 3 });
  });

  it("REQ-21 raises the fervour by 3, not the tension, at the hero's first finisher after the villain's", () => {
    expect(
      aMatch().after(villain("strike"), villain("finisher"), hero("strike"), hero("finisher")).state(),
    ).toMatchObject({ tension: 1 + 1, fervour: 3 + 1 + 3 });
  });

  it("REQ-21 does not raise the fervour at the hero's second finisher", () => {
    const twoFinishers = [hero("strike"), hero("finisher"), hero("taunt"), hero("strike"), hero("finisher")];
    expect(
      aMatch()
        .after(...twoFinishers)
        .state(),
    ).toMatchObject({ tension: 0, fervour: 1 + 3 + 1 + 1 });
  });

  const toTension4 = [villain("strike"), villain("slam"), villain("taunt")];

  it("REQ-18 AC-17 makes the standing villain dazed with 2 stamina less when the hero makes a comeback", () => {
    expect(
      aMatch()
        .after(...toTension4, hero("comeback"))
        .state(),
    ).toMatchObject({
      hero: { condition: "standing", stamina: 3 },
      villain: { condition: "dazed", stamina: 4 },
    });
  });

  it("REQ-22 REQ-23 AC-17 raises the fervour by twice the tension, then sets the tension to 0, when the hero makes a comeback", () => {
    expect(
      aMatch()
        .after(...toTension4, hero("comeback"))
        .state(),
    ).toMatchObject({ tension: 0, fervour: 2 * 4 });
  });

  it("REQ-13 makes a dazed hero who makes a comeback standing again, and the villain dazed", () => {
    expect(
      aMatch()
        .after(...toTension4, villain("strike"), hero("comeback"))
        .state(),
    ).toMatchObject({
      hero: { condition: "standing", stamina: 2 },
      villain: { condition: "dazed", stamina: 4 },
    });
  });

  const toVillainDownAtStamina1 = [...toTension4, hero("comeback"), hero("finisher")];

  it("REQ-27 AC-18 makes the down villain standing with 1 stamina more when the hero pins at stamina 1", () => {
    expect(
      aMatch()
        .after(...toVillainDownAtStamina1)
        .state(),
    ).toMatchObject({ villain: { condition: "down", stamina: 1 }, fervour: 11 });
    expect(
      aMatch()
        .after(...toVillainDownAtStamina1, hero("pin"))
        .state(),
    ).toMatchObject({ villain: { condition: "standing", stamina: 2 } });
  });

  it("REQ-28 AC-18 raises the fervour by 5 minus the stamina before the regain at the first near fall", () => {
    expect(
      aMatch()
        .after(...toVillainDownAtStamina1, hero("pin"))
        .state(),
    ).toMatchObject({ tension: 0, fervour: 11 + (5 - 1) });
  });

  const toVillainDownAtStamina0 = [
    ...toTension4,
    hero("strike"),
    hero("finisher"),
    hero("pin"),
    hero("strike"),
    hero("slam"),
  ];

  it("REQ-24 AC-20 ends the match with the hero winning by pinfall when the hero pins at stamina 0", () => {
    expect(
      aMatch()
        .after(...toVillainDownAtStamina0)
        .state(),
    ).toMatchObject({ villain: { condition: "down", stamina: 0 }, tension: 4, fervour: 10 });
    expect(
      aMatch()
        .after(...toVillainDownAtStamina0, hero("pin"))
        .state(),
    ).toMatchObject({
      hero: { condition: "standing" },
      villain: { condition: "defeated", stamina: 0 },
    });
  });

  const toHeroDownAtStamina0 = [
    villain("strike"),
    villain("finisher"),
    villain("taunt"),
    villain("strike"),
    villain("slam"),
  ];

  it("REQ-24 AC-21 ends the match with the villain winning by pinfall when the villain pins at stamina 0", () => {
    expect(
      aMatch()
        .after(...toHeroDownAtStamina0)
        .state(),
    ).toMatchObject({ hero: { condition: "down", stamina: 0 }, tension: 6, fervour: 3 });
    expect(
      aMatch()
        .after(...toHeroDownAtStamina0, villain("pin"))
        .state(),
    ).toMatchObject({
      hero: { condition: "defeated", stamina: 0 },
      villain: { condition: "standing" },
    });
  });

  it("REQ-25 AC-21 raises the fervour by 4, without the tension, when the villain wins by pinfall", () => {
    expect(
      aMatch()
        .after(...toHeroDownAtStamina0, villain("pin"))
        .state(),
    ).toMatchObject({ tension: 6, fervour: 3 + 4 });
  });

  it("REQ-25 REQ-26 AC-20 raises the fervour by 4 and the remaining tension when the hero wins by pinfall", () => {
    expect(
      aMatch()
        .after(...toVillainDownAtStamina0, hero("pin"))
        .state(),
    ).toMatchObject({ fervour: 10 + 4 + 4 });
  });

  const toTwoNearFalls = [
    villain("strike"),
    villain("slam"),
    villain("pin"),
    villain("strike"),
    villain("slam"),
    villain("pin"),
  ];

  it("REQ-28 REQ-29 AC-22 raises the fervour at the first two near falls, then lowers it by 3 at the third", () => {
    expect(
      aMatch()
        .after(...toTwoNearFalls)
        .state(),
    ).toMatchObject({ hero: { condition: "standing", stamina: 2 }, fervour: 5 - 3 + (5 - 1) });
    const toThirdNearFall = [...toTwoNearFalls, hero("strike"), hero("slam")];
    expect(
      aMatch()
        .after(...toThirdNearFall)
        .state(),
    ).toMatchObject({ villain: { condition: "down", stamina: 3 }, fervour: 6 + 1 + 2 });
    expect(
      aMatch()
        .after(...toThirdNearFall, hero("pin"))
        .state(),
    ).toMatchObject({ villain: { condition: "standing", stamina: 4 }, fervour: 9 - 3 });
  });

  it("REQ-24 REQ-25 AC-19 ends the comeback script with the hero winning at beat 9, fervour 22", () => {
    const script = [
      ...toTension4,
      hero("comeback"),
      hero("finisher"),
      hero("pin"),
      hero("strike"),
      hero("slam"),
      hero("pin"),
    ];
    expect(script).toHaveLength(9);
    expect(
      aMatch()
        .after(...script)
        .state(),
    ).toMatchObject({ villain: { condition: "defeated" }, tension: 0, fervour: 22 });
  });

  it("REQ-18 has no comeback for the villain", () => {
    expectTypeOf<{ type: "comeback"; wrestler: "villain" }>().not.toExtend<MatchEvent>();
  });

  it("REQ-30 keeps stamina at 0 when a strike would take it below", () => {
    const toStamina0 = [
      villain("strike"),
      villain("slam"),
      villain("taunt"),
      villain("strike"),
      villain("slam"),
    ];
    expect(
      aMatch()
        .after(...toStamina0)
        .state(),
    ).toMatchObject({ hero: { condition: "down", stamina: 0 } });
    expect(
      aMatch()
        .after(...toStamina0, villain("taunt"), villain("strike"))
        .state(),
    ).toMatchObject({
      hero: { condition: "dazed", stamina: 0 },
    });
  });

  it("REQ-30 keeps stamina at 0 when a finisher would take it below", () => {
    expect(
      aMatch()
        .after(
          villain("strike"),
          villain("finisher"),
          villain("taunt"),
          villain("strike"),
          villain("finisher"),
        )
        .state(),
    ).toMatchObject({ hero: { condition: "down", stamina: 0 } });
  });

  it("REQ-30 keeps the tension at 6 when the villain's moves would raise it above", () => {
    const toTension6 = [villain("strike"), villain("taunt"), villain("strike"), villain("taunt")];
    expect(
      aMatch()
        .after(...toTension6)
        .state(),
    ).toMatchObject({ tension: 6 });
    expect(
      aMatch()
        .after(...toTension6, villain("strike"))
        .state(),
    ).toMatchObject({ tension: 6 });
  });

  it("REQ-30 keeps stamina and tension between 0 and 6, and fervour at 0 or above, after every move of 4 beats", () => {
    const moves = [
      ...(["strike", "slam", "taunt", "finisher"] as const).flatMap((move) => [hero(move), villain(move)]),
      hero("comeback"),
    ];
    let firstOutOfBounds: ReturnType<ReturnType<typeof aMatch>["state"]> | undefined;
    const explore = (match: ReturnType<typeof aMatch>, beats: number) => {
      const state = match.state();
      const { hero: h, villain: v, tension, fervour } = state;
      const inBounds = [h.stamina, v.stamina, tension].every((n) => n >= 0 && n <= 6) && fervour >= 0;
      firstOutOfBounds ??= inBounds ? undefined : state;
      if (beats > 0) for (const move of moves) explore(match.after(move), beats - 1);
    };
    explore(aMatch(), 4);
    expect(firstOutOfBounds).toBeUndefined();
  });

  it("REQ-30 keeps the fervour at 0 or above through every near fall of a 9-beat match", () => {
    type State = ReturnType<ReturnType<typeof aMatch>["state"]>;
    const moves = [
      ...(["strike", "slam", "taunt", "finisher", "pin"] as const).flatMap((move) => [
        hero(move),
        villain(move),
      ]),
      hero("comeback"),
    ];
    // Who may act and on whom, from product.md §2.2 and §2.3: the placement checks come later.
    const opponentMustBe: Record<MatchEvent["type"], readonly string[]> = {
      strike: ["standing"],
      slam: ["dazed"],
      taunt: ["dazed", "down"],
      finisher: ["dazed"],
      comeback: ["standing"],
      pin: ["down"],
    };
    const isPlayable = (state: State, move: MatchEvent) => {
      const self = state[move.wrestler].condition;
      const opponent = state[move.wrestler === "hero" ? "villain" : "hero"].condition;
      return (
        self !== "defeated" &&
        opponent !== "defeated" &&
        self !== "down" &&
        (self === "standing" || move.type === "strike" || move.type === "comeback") &&
        opponentMustBe[move.type].includes(opponent) &&
        (move.type !== "comeback" || state.tension >= 3)
      );
    };
    let lowest = Infinity;
    const explore = (match: ReturnType<typeof aMatch>, beats: number) => {
      const state = match.state();
      lowest = Math.min(lowest, state.fervour);
      if (beats > 0)
        for (const move of moves) if (isPlayable(state, move)) explore(match.after(move), beats - 1);
    };
    explore(aMatch(), 9);
    expect(lowest).toBeGreaterThanOrEqual(0);
  });
});
