import { describe, expect, it } from "vitest";

import { listContracts, pickContract } from "./contracts.ts";

describe("list and pick a contract", () => {
  it("REQ-01 AC-01 lists the three contracts", () => {
    expect(listContracts().map(({ name }) => name)).toEqual([
      "Premier soir",
      "Le comeback",
      "La loi du plus fort",
    ]);
  });

  it("REQ-02 AC-02 picks a contract by its position in the list, from 1", () => {
    expect(pickContract(1)).toMatchObject({ name: "Premier soir", winner: "hero", beats: 7, target: 13 });
    expect(pickContract(2)).toMatchObject({ name: "Le comeback" });
    expect(pickContract(3)).toMatchObject({ name: "La loi du plus fort" });
  });

  it.each([0, 4, 1.5])("REQ-02 refuses position %s, which is not in the list", (position) => {
    expect(pickContract(position)).toEqual({ tag: "unknownContract" });
  });
});
