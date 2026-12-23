import { type Contract, contracts } from "../domain/contract.ts";

export type { Contract, Finish, Hand, Move, Wrestler } from "../domain/contract.ts";

export type UnknownContract = { readonly tag: "unknownContract" };

export function listContracts(): readonly Contract[] {
  return contracts;
}

/** The contract at `position` in the list, counting from 1. */
export function pickContract(position: number): Contract | UnknownContract {
  return contracts[position - 1] ?? { tag: "unknownContract" };
}
