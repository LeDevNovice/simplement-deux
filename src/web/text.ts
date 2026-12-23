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

/** The introduction from « TON RÔLE » to « FERVEUR », as in the terminal (design.md › Introduction, Rulebook). */
export const introductionText = [
  {
    title: "TON RÔLE",
    lines: [
      "Tu écris un match de catch truqué. Le vainqueur est décidé d'avance.",
      "À chaque temps, tu choisis ce qui se passe, pour le héros comme pour le méchant.",
    ],
  },
  {
    title: "TON BUT",
    lines: [
      "1. Finir le match comme le contrat le demande, au dernier temps exactement.",
      "2. Rendre le public fou : c'est la FERVEUR, ton score.",
    ],
  },
] as const;

/** The words to know, each with its sentence (design.md › Introduction). */
export const wordsText = [
  ["SOUFFLE", "L'énergie d'un catcheur. À 0, un tombé le bat. Sinon, il se dégage."],
  ["TENSION", "Monte quand le méchant domine. Le héros qui gagne ajoute ce qu'il en reste."],
  ["COMEBACK", "Il transforme toute la tension en ferveur, multipliée par 2."],
  ["FERVEUR", "Monte aussi quand le héros attaque, et aux deux premiers tombés manqués."],
] as const;

/** One sentence per move, its condition and its effect, as in the terminal's help (REQ-46). */
export const moveSentenceText: Record<Move, string> = {
  strike: "Frappe : si l'autre est debout, il est sonné et perd 1 souffle.",
  slam: "Projection : si l'autre est sonné, il tombe au sol et perd 2 souffles.",
  taunt: "Provocation : si l'autre est sonné ou au sol, il se relève, et le public réagit.",
  finisher:
    "Finisher : si l'autre est sonné, il tombe au sol et perd 3 souffles. Le public n'explose qu'au premier de chaque catcheur.",
  comeback:
    "Comeback : réservé au héros. Avec 3 de tension et le méchant debout, il le sonne, et toute la tension explose.",
  pin: "Tombé : si l'autre est au sol. À 0 souffle, c'est fini. Sinon il se dégage et reprend 1 souffle.",
};

/** How to mend a match (design.md › Rulebook). */
export const mendRuleText =
  "Une carte bloquée ne suit plus : change-la, ou change un temps plus tôt. Celles qui attendent reprennent ensuite.";
