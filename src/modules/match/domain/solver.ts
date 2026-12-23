import type { Contract } from "./contract.ts";
import {
  type Card,
  type Draft,
  everyCard,
  type MatchSnapshot,
  matchStart,
  playCard,
  refusalReason,
  startScript,
  viewSnapshot,
} from "./draft.ts";
import { judge } from "./run.ts";

/** A script that fulfils its contract, and the fervour it ends with. */
export type FulfillingScript = { readonly script: readonly Card[]; readonly fervour: number };

/** Every script that fulfils the contract, found by trying every card at every beat. */
export function solve(contract: Contract): readonly FulfillingScript[] {
  return search(startScript(contract), matchStart);
}

/** The fulfilling scripts that begin with the draft's; the snapshot is the match after it. */
function search(draft: Draft, snapshot: MatchSnapshot): readonly FulfillingScript[] {
  const { contract, script } = draft;
  const outcome = judge(contract, viewSnapshot(snapshot), script.length);
  if (outcome.tag === "fulfilled") return [{ script, fervour: outcome.fervour }];
  return everyCard
    .filter((card) => refusalReason(draft, snapshot, card) === undefined)
    .flatMap((card) => search({ ...draft, script: [...script, card] }, playCard(snapshot, card)));
}
