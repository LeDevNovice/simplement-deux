import { describe, expect, it } from "vitest";

import { type Contract, contracts } from "./contract.ts";
import { type Card, startScript } from "./draft.ts";
import { runMatch } from "./run.ts";
import { type FulfillingScript, solve } from "./solver.ts";

function contractNamed(name: string): Contract {
  const contract = contracts.find((candidate) => candidate.name === name);
  if (contract === undefined) throw new Error(`No contract named ${name}`);
  return contract;
}

const bestFervour = (found: readonly FulfillingScript[]) => Math.max(...found.map(({ fervour }) => fervour));

const without = (found: readonly FulfillingScript[], { wrestler, move }: Card) =>
  found.filter(({ script }) => !script.some((card) => card.wrestler === wrestler && card.move === move));

/** What the solver must find for each contract (product.md §2.5, AC-29 to AC-31). */
const proofs: readonly {
  readonly name: string;
  readonly scripts: number;
  readonly maximum: number;
  readonly keyCard: Card;
  readonly peak: number;
}[] = [
  {
    name: "Premier soir",
    scripts: 14,
    maximum: 15,
    keyCard: { wrestler: "hero", move: "finisher" },
    peak: 12,
  },
  {
    name: "Le comeback",
    scripts: 137,
    maximum: 22,
    keyCard: { wrestler: "hero", move: "comeback" },
    peak: 18,
  },
  {
    name: "La loi du plus fort",
    scripts: 202,
    maximum: 15,
    keyCard: { wrestler: "villain", move: "finisher" },
    peak: 9,
  },
];

describe("solver", () => {
  it("REQ-39 proves every contract of the game", () => {
    expect(proofs.map(({ name }) => name)).toEqual(contracts.map(({ name }) => name));
  });

  it.each(proofs)("REQ-39 AC-29 finds $scripts scripts that fulfil $name", ({ name, scripts }) => {
    expect(solve(contractNamed(name))).toHaveLength(scripts);
  });

  it("REQ-39 finds no script for a contract whose winner has no pin", () => {
    const contract = contractNamed("Premier soir");
    const { pin: _pin, ...hero } = contract.hand.hero;
    expect(solve({ ...contract, hand: { ...contract.hand, hero } })).toEqual([]);
  });

  it.each(proofs)("REQ-40 AC-30 finds the maximum of $name, $maximum", ({ name, maximum }) => {
    const contract = contractNamed(name);
    expect(bestFervour(solve(contract))).toBe(maximum);
    expect(contract.maximum).toBe(maximum);
  });

  it.each(proofs)(
    "REQ-41 AC-31 peaks at $peak on $name without its key card, below the target",
    ({ name, keyCard, peak }) => {
      const contract = contractNamed(name);
      expect(bestFervour(without(solve(contract), keyCard))).toBe(peak);
      expect(peak).toBeLessThan(contract.target);
    },
  );

  it.each(proofs)("REQ-32 AC-24 plays every fulfilling script of $name twice the same", ({ name }) => {
    const contract = contractNamed(name);
    for (const { script, fervour } of solve(contract)) {
      const draft = { ...startScript(contract), script };
      const run = runMatch(draft);
      expect(run).toMatchObject({ tag: "run", outcome: { tag: "fulfilled", fervour } });
      expect(runMatch(draft)).toEqual(run);
    }
  });
});
