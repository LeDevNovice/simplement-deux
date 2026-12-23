import type { MatchView, Move, Wrestler } from "../modules/match/index.ts";

export const wrestlerText: Record<Wrestler, string> = { hero: "Le héros", villain: "Le méchant" };
/** Whose move it is, after its name: "comeback du héros". */
export const ofText: Record<Wrestler, string> = { hero: "du héros", villain: "du méchant" };
export const nameText: Record<Wrestler, string> = { hero: "Héros", villain: "Méchant" };

/** A wrestler's condition, in the words of the terminal (REQ-44). */
export const conditionText: Record<MatchView[Wrestler]["condition"], string> = {
  standing: "debout",
  dazed: "sonné",
  down: "au sol",
  defeated: "battu",
};

export const moveText: Record<Move, string> = {
  strike: "frappe",
  slam: "projection",
  taunt: "provocation",
  finisher: "finisher",
  comeback: "comeback",
  pin: "tombé",
};

/** The name printed on a card (design.md › Card on the board). */
export const cardText: Record<Move, string> = {
  strike: "Frappe",
  slam: "Projection",
  taunt: "Provoc'",
  finisher: "Finisher",
  comeback: "Comeback",
  pin: "Tombé",
};

/** A card named in a sentence of the host (design.md › What the host says). */
export const theCardText: Record<Move, string> = {
  strike: "la frappe",
  slam: "la projection",
  taunt: "la provoc'",
  finisher: "le finisher",
  comeback: "le comeback",
  pin: "le tombé",
};

/** The level and the hint of each contract, by name (design.md › Screens, Hints). */
export const contractText: Readonly<Record<string, { readonly level: string; readonly hint: string }>> = {
  "Premier soir": {
    level: "Facile",
    hint: "Le finisher et le faux tombé font hurler la salle. Garde assez de temps pour finir.",
  },
  "Le comeback": {
    level: "Moyen",
    hint: "Laisse le méchant dominer, puis lâche le comeback au bon moment.",
  },
  "La loi du plus fort": {
    level: "Difficile",
    hint: "Le méchant gagne, mais ce sont les faux espoirs du héros qui font vibrer.",
  },
};
