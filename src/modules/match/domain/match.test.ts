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
});
