import { createInterface } from "node:readline/promises";

import {
  type Contract,
  type Finish,
  type Hand,
  type Move,
  type Wrestler,
  listContracts,
  pickContract,
} from "../application/contracts.ts";
import {
  type Card,
  type Draft,
  type DraftView,
  type PlayableCard,
  type Reason,
  listPlayable,
  placeCard,
  startScript,
  takeBack,
  viewDraft,
} from "../application/draft.ts";
import {
  type MatchRun,
  type MissingPart,
  type Outcome,
  type PlayedBeat,
  runMatch,
} from "../application/run.ts";
import { exampleBeats, exampleContract } from "./example.ts";

const wrestlerText: Record<Wrestler, string> = { hero: "Le héros", villain: "Le méchant" };
const nameText: Record<Wrestler, string> = { hero: "Héros", villain: "Méchant" };
const ofText: Record<Wrestler, string> = { hero: "du héros", villain: "du méchant" };
const finishText: Record<Finish, string> = { pinfall: "par tombé" };
const moveText: Record<Move, string> = {
  strike: "frappe",
  slam: "projection",
  taunt: "provocation",
  finisher: "finisher",
  comeback: "comeback",
  pin: "tombé",
};
const conditionText: Record<DraftView[Wrestler]["condition"], string> = {
  standing: "debout",
  dazed: "sonné",
  down: "au sol",
  defeated: "battu",
};
/** The hint of each contract, by name (design.md › Hints). */
const hintText: Readonly<Record<string, string>> = {
  "Premier soir": "Le finisher et le faux tombé font hurler la salle. Garde assez de temps pour finir.",
  "Le comeback": "Laisse le méchant dominer, puis lâche le comeback au bon moment.",
  "La loi du plus fort": "Le méchant gagne, mais ce sont les faux espoirs du héros qui font vibrer.",
};
/** One sentence per move, in the order of design.md › Moves. */
const moveSentences: Record<Move, string> = {
  strike: "Frappe : si l'autre est debout, il est sonné et perd 1 souffle.",
  slam: "Projection : si l'autre est sonné, il tombe au sol et perd 2 souffles.",
  taunt: "Provocation : si l'autre est sonné ou au sol, il se relève, et le public réagit.",
  finisher:
    "Finisher : si l'autre est sonné, il tombe au sol et perd 3 souffles. Le public n'explose qu'au premier de chaque catcheur.",
  comeback:
    "Comeback : réservé au héros. Avec 3 de tension et le méchant debout, il le sonne, et toute la tension explose.",
  pin: "Tombé : si l'autre est au sol. À 0 souffle, c'est fini. Sinon il se dégage et reprend 1 souffle.",
};
/** Why a card, taking one back or a run is refused (design.md › Refusals). */
const refusalText = {
  matchOver: () => "Le match est déjà fini.",
  everyBeatFilled: () => "Tous les temps sont remplis. Lance le match, ou retire une carte.",
  wrestlerDown: ({ wrestler }) => `${wrestlerText[wrestler]} est au sol : il ne peut rien faire.`,
  wrestlerDazed: ({ wrestler }) =>
    `${wrestlerText[wrestler]} est sonné : il ne peut que frapper ou faire un comeback.`,
  noneLeft: ({ wrestler, move }) =>
    `Il ne reste plus de carte « ${moveText[move]} » pour ${wrestlerText[wrestler].toLowerCase()}.`,
  opponentNotStanding: (card) => opponentMustBe(card, "debout"),
  opponentNotDazed: (card) => opponentMustBe(card, "sonné"),
  opponentNotDazedOrDown: (card) => opponentMustBe(card, "sonné ou au sol"),
  opponentNotDown: (card) => opponentMustBe(card, "au sol"),
  tensionBelow3: () => "Impossible : il faut au moins 3 de tension.",
  scriptEmpty: () => "Le script est vide.",
  beatsEmpty: ({ contract, script }: Draft) => `Il reste ${contract.beats - script.length} temps à remplir.`,
  earlierBeatFirst: ({ script }: Draft) => `Le temps ${script.length + 1} vient d'abord.`,
} satisfies Record<Reason, (refused: Card & Draft) => string>;
const commandsText =
  "Commandes : un numéro de la liste, m (méchant) ou h (héros) suivi d'une action comme « m frappe », r (retirer la dernière carte) ou « r 4 » (retirer tout depuis le temps 4), lancer (revoir le match), a (aide), c (contrats), q (quitter).";
const notUnderstoodText = `Je n'ai pas compris. ${commandsText}`;
const notListedText = "Tape un numéro de la liste.";
const nothingPlayableText = "Aucune action possible. Retire des cartes.";
const invitation =
  "Tape « r 4 » pour changer la suite, « lancer » pour revoir le match, « c » pour un autre contrat.";
const afterMoves =
  "La tension monte quand le méchant domine. Un catcheur sonné ne peut que frapper ou faire un comeback.";

/** The role, the goal and the words to know (design.md › Introduction). */
const introduction = [
  ["SIMPLEMENT DEUX"],
  [
    "TON RÔLE",
    "  Tu écris un match de catch truqué. Le vainqueur est décidé d'avance.",
    "  À chaque temps, tu choisis ce qui se passe, pour le héros comme pour le méchant.",
  ],
  [
    "TON BUT",
    "  1. Finir le match comme le contrat le demande, au dernier temps exactement.",
    "  2. Rendre le public fou : c'est la FERVEUR, ton score.",
  ],
  [
    "CE QU'IL FAUT SAVOIR",
    "  SOUFFLE   L'énergie d'un catcheur. À 0, un tombé le bat. Sinon, il se dégage.",
    "  TENSION   Monte quand le méchant domine. Le héros qui gagne ajoute ce qu'il en reste.",
    "  COMEBACK  Il transforme toute la tension en ferveur, multipliée par 2.",
    "  FERVEUR   Monte aussi quand le héros attaque, et aux deux premiers tombés manqués.",
  ],
];

function opponentMustBe({ wrestler }: Card, condition: string): string {
  const opponent = wrestlerText[wrestler === "hero" ? "villain" : "hero"].toLowerCase();
  return `Impossible : ${opponent} doit être ${condition}.`;
}

function contractListText(): string[] {
  return [
    "CHOISIS UN MATCH",
    "  0. Voir un exemple commenté (à regarder en premier)",
    ...listContracts().map(
      ({ name, winner, beats, target }, index) =>
        `  ${index + 1}. ${name} — ${wrestlerText[winner].toLowerCase()} doit gagner en ${beats} temps — objectif ${target}`,
    ),
  ];
}

function handText(hand: Hand, wrestler: Wrestler): string {
  const cards = Object.entries(hand[wrestler]).map(([move, copies]) => `${moveText[move as Move]} ${copies}`);
  return `Cartes ${ofText[wrestler]} : ${cards.join(", ")}`;
}

function movesText(contract: Contract): string[] {
  const inHand = (move: Move) => move in contract.hand.hero || move in contract.hand.villain;
  return [
    ...(Object.keys(moveSentences) as Move[]).filter(inHand).map((move) => moveSentences[move]),
    afterMoves,
  ];
}

function contractText(contract: Contract): string[] {
  return [
    contract.name.toUpperCase(),
    `${wrestlerText[contract.winner]} doit gagner ${finishText[contract.finish]}, exactement au temps ${contract.beats}. Objectif : ${contract.target} de ferveur.`,
    handText(contract.hand, "hero"),
    handText(contract.hand, "villain"),
    `Conseil : ${hintText[contract.name]}`,
  ];
}

/** The ring, then the choices; the outcome instead once the match is over or every beat is filled (REQ-56). */
function draftBlocks(draft: Draft): string[][] {
  const view = viewDraft(draft);
  const { beats, target } = draft.contract;
  const beat = draft.script.length + 1;
  const wrestlerLine = (wrestler: Wrestler) => {
    const { condition, stamina } = view[wrestler];
    return `  ${nameText[wrestler].padEnd(7)}  ${gauge(stamina)}  souffle ${stamina}  ${conditionText[condition]}`;
  };
  const ring = [
    wrestlerLine("hero"),
    wrestlerLine("villain"),
    `  Tension  ${gauge(view.tension)}  ${view.tension}`,
    `  FERVEUR  ${view.fervour}  (objectif ${target})`,
  ];
  const run = runMatch(draft);
  if (run.tag === "run") return [ring, outcomeText(draft.contract, run)];
  const choices = listPlayable(draft).map((playable, index) => choiceText(index + 1, playable, view));
  return [
    ring,
    [
      `TEMPS ${beat} SUR ${beats} — que se passe-t-il ?`,
      ...(beat === beats ? ["Dernier temps : le match doit finir maintenant !"] : []),
      ...(choices.length > 0 ? choices : [nothingPlayableText]),
    ],
  ];
}

/** One line per beat, and the referee's count after each pin (design.md › Run). */
function playByPlayText(playByPlay: readonly PlayedBeat[]): string[] {
  return playByPlay.flatMap((played, index) => {
    const { card, tension, fervour } = played;
    const wrestlerState = (wrestler: Wrestler) =>
      `${nameText[wrestler].toLowerCase()} ${conditionText[played[wrestler].condition]} (${played[wrestler].stamina})`;
    const beat = [
      `Temps ${index + 1} — ${nameText[card.wrestler]} : ${moveText[card.move]}`,
      wrestlerState("hero"),
      wrestlerState("villain"),
      `tension ${tension}`,
      `ferveur ${fervour}`,
    ].join(" | ");
    return card.move === "pin" ? [beat, countText(played)] : [beat];
  });
}

function countText({ card: { wrestler }, hero, villain }: PlayedBeat): string {
  const opponent = wrestler === "hero" ? villain : hero;
  return opponent.condition === "defeated"
    ? `Un… deux… trois ! ${wrestlerText[wrestler]} gagne.`
    : "Un… deux… Simplement deux !";
}

/** The verdict, the strongest moment, then what to do next (design.md › Outcome). */
function outcomeText(contract: Contract, { outcome, playByPlay, strongestMoment }: MatchRun): string[] {
  const strongest = playByPlay.flatMap(({ card: { wrestler, move } }, index) =>
    index + 1 === strongestMoment?.beat
      ? [
          `Moment le plus fort : temps ${strongestMoment.beat}, ${moveText[move]} ${ofText[wrestler]} (ferveur +${strongestMoment.raise}).`,
        ]
      : [],
  );
  return [
    ...(outcome.tag === "failed"
      ? outcome.missing.map((missing) => `Contrat manqué : ${missingText(contract, missing)}`)
      : [fulfilledText(contract, outcome)]),
    ...strongest,
    invitation,
  ];
}

function missingText({ winner, beats }: Contract, missing: MissingPart): string {
  switch (missing.part) {
    case "wrongWinner":
      return `${wrestlerText[winner].toLowerCase()} devait gagner.`;
    case "endedEarly":
      return `le match finit au temps ${missing.beat}, il devait finir au temps ${beats}.`;
    case "didNotEnd":
      return "le match n'est pas fini.";
  }
}

function fulfilledText(
  { target, maximum }: Contract,
  { fervour, targetReached, perfectMatch }: Extract<Outcome, { tag: "fulfilled" }>,
): string {
  const figures = `Ferveur ${fervour}, objectif ${target}, maximum ${maximum}.`;
  if (perfectMatch) return `Match parfait ! ${figures}`;
  if (targetReached) return `Objectif atteint ! ${figures}`;
  return `Contrat rempli. ${figures} Le public en voulait plus.`;
}

/** Why a number names no card: nothing more can be placed, or it is not in the list (design.md › Refusals). */
function unlistedText(draft: Draft): string {
  if (listPlayable(draft).length > 0) return notListedText;
  // These two reasons hold for any card and come before all others (REQ-42), so one card tells.
  const placed = placeCard(draft, { wrestler: "hero", move: "strike" });
  if (placed.tag === "refused" && (placed.reason === "matchOver" || placed.reason === "everyBeatFilled")) {
    return refusalText[placed.reason]();
  }
  return nothingPlayableText;
}

/** Stamina and tension go from 0 to 6. */
const gauge = (value: number) => "█".repeat(value) + "░".repeat(6 - value);

function choiceText(number: number, { card, copiesLeft, view }: PlayableCard, before: DraftView): string {
  const { wrestler, move } = card;
  const effects = effectsOf(card, before, view).join(", ");
  return `   ${number}. ${nameText[wrestler].toLowerCase()} : ${moveText[move]} → ${effects} [reste ${copiesLeft}]`;
}

/** What a card changes, worded by comparing the view before and after it (technical.md §4). */
function effectsOf({ wrestler, move }: Card, before: DraftView, after: DraftView): string[] {
  const opponent = wrestler === "hero" ? "villain" : "hero";
  const { condition, stamina } = after[opponent];
  const opponentText = wrestlerText[opponent].toLowerCase();
  return [
    condition === "defeated"
      ? "compte de trois, FIN DU MATCH"
      : move === "pin"
        ? `${opponentText} se dégage à deux`
        : condition === "standing"
          ? `${opponentText} se relève`
          : `${opponentText} ${conditionText[condition]}`,
    ...changeText("souffle", stamina - before[opponent].stamina),
    ...(move === "comeback"
      ? ["toute la tension explose"]
      : changeText("tension", after.tension - before.tension)),
    ...changeText("ferveur", after.fervour - before.fervour),
  ];
}

/** « tension +2 » or « souffle −1 »; nothing when nothing changes. */
function changeText(name: string, change: number): string[] {
  if (change === 0) return [];
  return [`${name} ${change > 0 ? "+" : "−"}${Math.abs(change)}`];
}

/** What a card does in the ring, then to the crowd (design.md › Commentary). */
function commentaryOf(card: Card, before: DraftView, after: DraftView): string {
  return [ringSentence(card, before, after), ...crowdSentences(card, before, after)].join(" ");
}

function ringSentence({ wrestler, move }: Card, before: DraftView, after: DraftView): string {
  const opponent = wrestler === "hero" ? "villain" : "hero";
  const actor = wrestlerText[wrestler];
  const other = wrestlerText[opponent];
  const fervourWon = after.fervour - before.fervour;
  switch (move) {
    case "strike":
      return `${actor} frappe ! ${other} est sonné.`;
    case "slam":
      return `${actor} projette ${other.toLowerCase()} au sol !`;
    case "taunt":
      return `${actor} provoque la foule, ${other.toLowerCase()} a le temps de se relever.`;
    case "finisher": {
      const seenBefore = fervourWon === 0 ? " Déjà vu : la ferveur ne monte pas." : "";
      return `FINISHER ${ofText[wrestler]} ! ${other} s'écroule.${seenBefore}`;
    }
    case "comeback":
      return `COMEBACK DU HÉROS ! ${before.tension} de tension explosent d'un coup. Ferveur +${fervourWon} !`;
    case "pin":
      return after[opponent].condition === "defeated"
        ? `${actor} tente le tombé. Un… deux… TROIS ! C'est fini, ${actor.toLowerCase()} gagne !`
        : `${actor} tente le tombé. Un… deux… SIMPLEMENT DEUX ! ${other} se dégage.`;
  }
}

/** Nothing when the crowd does not react; the comeback already tells its own effect. */
function crowdSentences({ move }: Card, before: DraftView, after: DraftView): string[] {
  if (move === "comeback") return [];
  const fervourChange = after.fervour - before.fervour;
  return [
    ...(after.tension > before.tension ? [`Le public gronde : tension ${after.tension}.`] : []),
    ...(fervourChange > 0 ? [`Ferveur +${fervourChange}.`] : []),
    ...(fervourChange < 0 ? [`Le public n'y croit plus : ferveur −${-fervourChange}.`] : []),
  ];
}

/** The commented example, played like any script (design.md › Example). */
function exampleBlocks(): string[][] {
  const { winner, beats } = exampleContract;
  const winnerText = wrestlerText[winner].toLowerCase();
  let draft = startScript(exampleContract);
  const told = exampleBeats.flatMap(({ card, why }, index) => {
    const placed = placeCard(draft, card);
    if (placed.tag === "refused") throw new Error(`example, beat ${index + 1}: ${placed.reason}`);
    const commentary = commentaryOf(card, viewDraft(draft), viewDraft(placed));
    draft = placed;
    return [`  ${index + 1}. ${commentary}`, `     ${why}`];
  });
  return [
    [`EXEMPLE : ${winnerText} doit gagner en ${beats} temps`, ...told],
    [
      `Résultat : ${winnerText} gagne au temps ${draft.script.length}, ferveur ${viewDraft(draft).fervour}. À toi !`,
    ],
  ];
}

/** What was typed, without capitals, accents or spaces around. */
const plain = (typed: string) => typed.normalize("NFD").replace(/\p{M}/gu, "").trim().toLowerCase();

const isNumber = (command: string) => /^\d+$/.test(command);

/** The card typed as `m frappe` or `h tombe`, in the form given by `plain`. */
function readCard(command: string): Card | undefined {
  const [letter, typedMove, ...rest] = command.split(/\s+/);
  const wrestler = letter === "h" ? "hero" : letter === "m" ? "villain" : undefined;
  const move = (Object.keys(moveText) as Move[]).find((each) => plain(moveText[each]) === typedMove);
  if (wrestler === undefined || move === undefined || rest.length > 0) return undefined;
  return { wrestler, move };
}

/** `r` or `retirer`, then the beat to take back to, if any; beats count from 1. */
const takeBackCommand = /^(?:r|retirer)(?:\s+([1-9]\d*))?$/;

/** Plays the game on `input`, one typed line at a time, until `quitter` or the end of the input. */
export async function playInTerminal(
  input: NodeJS.ReadableStream,
  print: (line: string) => void,
): Promise<void> {
  /** Prints each block after a blank line, except at the very top. */
  let top = true;
  const answer = (...blocks: string[][]) => {
    for (const block of blocks) {
      if (!top) print("");
      top = false;
      block.forEach((text) => print(text));
    }
  };
  const lines = createInterface({ input, crlfDelay: Infinity });
  answer(...introduction, contractListText());
  let draft: Draft | undefined;
  // Lines are read with `for await`: consecutive `question` calls lose piped lines (ADR-0004).
  for await (const line of lines) {
    const command = plain(line);
    if (command === "") continue;
    if (command === "q" || command === "quitter") break;
    if (command === "c" || command === "contrats") {
      draft = undefined;
      answer(contractListText());
    } else if (command === "a" || command === "aide") {
      answer(...introduction, ...(draft === undefined ? [] : [movesText(draft.contract)]), [commandsText]);
    } else if (draft === undefined && isNumber(command) && Number(command) === 0) {
      answer(...exampleBlocks(), contractListText());
    } else if (draft === undefined) {
      const picked = isNumber(command) ? pickContract(Number(command)) : undefined;
      if (picked === undefined) {
        answer([notUnderstoodText]);
      } else if ("tag" in picked) {
        answer([notListedText]);
      } else {
        draft = startScript(picked);
        answer(contractText(picked), ...draftBlocks(draft));
      }
    } else if (takeBackCommand.test(command)) {
      const beat = takeBackCommand.exec(command)?.[1];
      const takenBack = takeBack(draft, beat === undefined ? undefined : Number(beat));
      if (takenBack.tag === "refused") {
        answer([refusalText.scriptEmpty()]);
      } else if (Number(beat) > draft.script.length) {
        answer([`Il n'y a pas encore de carte au temps ${beat}.`]);
      } else {
        draft = takenBack;
        answer(...draftBlocks(draft));
      }
    } else if (command === "lancer") {
      const run = runMatch(draft);
      if (run.tag === "run") {
        answer(playByPlayText(run.playByPlay), outcomeText(draft.contract, run));
      } else {
        answer([refusalText.beatsEmpty(draft)]);
      }
    } else {
      const card = isNumber(command) ? listPlayable(draft)[Number(command) - 1]?.card : readCard(command);
      if (card === undefined) {
        answer([isNumber(command) ? unlistedText(draft) : notUnderstoodText]);
        continue;
      }
      const placed = placeCard(draft, card);
      if (placed.tag === "draft") {
        const commentary = commentaryOf(card, viewDraft(draft), viewDraft(placed));
        draft = placed;
        answer([commentary], ...draftBlocks(draft));
      } else {
        answer([refusalText[placed.reason]({ ...card, ...draft })]);
      }
    }
  }
}
