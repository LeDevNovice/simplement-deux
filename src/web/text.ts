import type { Wrestler } from "../modules/match/index.ts";

export const wrestlerText: Record<Wrestler, string> = { hero: "Le héros", villain: "Le méchant" };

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
