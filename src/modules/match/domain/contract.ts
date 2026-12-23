export type Wrestler = "hero" | "villain";

export type Move = "strike" | "slam" | "taunt" | "finisher" | "comeback" | "pin";

export type Finish = "pinfall";

/** Copies per move, in the order of product.md §2.5; a move with no copy is absent. */
export type Hand = Readonly<Record<Wrestler, Readonly<Partial<Record<Move, number>>>>>;

export type Contract = {
  readonly name: string;
  readonly winner: Wrestler;
  readonly finish: Finish;
  readonly beats: number;
  readonly target: number;
  readonly maximum: number;
  readonly hand: Hand;
};

/** The contracts of milestone 1 (product.md §2.5). */
export const contracts: readonly Contract[] = [
  {
    name: "Premier soir",
    winner: "hero",
    finish: "pinfall",
    beats: 7,
    target: 13,
    maximum: 15,
    hand: {
      hero: { strike: 3, slam: 3, taunt: 2, finisher: 1, pin: 3 },
      villain: { strike: 2, taunt: 1 },
    },
  },
  {
    name: "Le comeback",
    winner: "hero",
    finish: "pinfall",
    beats: 9,
    target: 20,
    maximum: 22,
    hand: {
      hero: { strike: 2, slam: 2, comeback: 2, finisher: 2, pin: 3 },
      villain: { strike: 3, slam: 2, taunt: 2, pin: 2 },
    },
  },
  {
    name: "La loi du plus fort",
    winner: "villain",
    finish: "pinfall",
    beats: 9,
    target: 13,
    maximum: 15,
    hand: {
      hero: { strike: 2, slam: 2, taunt: 2, pin: 2 },
      villain: { strike: 4, slam: 2, finisher: 2, taunt: 2, pin: 3 },
    },
  },
];
