import type { Contract } from "../application/contracts.ts";
import type { Card } from "../application/draft.ts";

/** The contract of the example: exactly its cards, and absent from the list (technical.md §4). */
export const exampleContract: Contract = {
  name: "Exemple",
  winner: "hero",
  finish: "pinfall",
  beats: 8,
  target: 18,
  maximum: 18,
  hand: {
    hero: { strike: 1, slam: 2, comeback: 1, pin: 2 },
    villain: { strike: 1, taunt: 1 },
  },
};

/** The commented example, beat by beat (design.md › Example). */
export const exampleBeats: readonly { readonly card: Card; readonly why: string }[] = [
  {
    card: { wrestler: "villain", move: "strike" },
    why: "On commence par faire souffrir le héros.",
  },
  {
    card: { wrestler: "villain", move: "taunt" },
    why: "Le méchant nargue le public : l'envie de revanche monte.",
  },
  {
    card: { wrestler: "hero", move: "comeback" },
    why: "C'est le moment ! La tension se transforme en ferveur.",
  },
  {
    card: { wrestler: "hero", move: "slam" },
    why: "On enchaîne tant que le méchant est sonné.",
  },
  {
    card: { wrestler: "hero", move: "pin" },
    why: "Il lui reste du souffle : il se dégage. Le public y a cru, ça rapporte.",
  },
  {
    card: { wrestler: "hero", move: "strike" },
    why: "On repart à l'attaque.",
  },
  {
    card: { wrestler: "hero", move: "slam" },
    why: "Plus de souffle : le méchant est à 0.",
  },
  {
    card: { wrestler: "hero", move: "pin" },
    why: "Cette fois, il ne peut plus se dégager.",
  },
];
