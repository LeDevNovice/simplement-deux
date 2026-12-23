import { useEffect, useRef } from "react";

import type { Contract, Move } from "../modules/match/index.ts";
import { introductionText, mendRuleText, moveSentenceText, wordsText } from "./text.ts";

type RulebookProps = { readonly contract: Contract; readonly onClose: () => void };

/** The role, the goal, the words to know, one sentence per move of the hand and how to mend a match, over the table,
 * which it leaves as it is (REQ-76, design.md › Rulebook). */
export function Rulebook({ contract: { hand }, onClose }: RulebookProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => dialog.current?.showModal(), []);
  const inHand = (move: Move) => move in hand.hero || move in hand.villain;
  return (
    <dialog ref={dialog} className="rulebook" aria-labelledby="rulebook-title" onClose={onClose}>
      <header>
        <h2 id="rulebook-title">Règle du jeu</h2>
        <button type="button" className="main" onClick={() => dialog.current?.close()}>
          Fermer
        </button>
      </header>
      {introductionText.map(({ title, lines }) => (
        <section key={title}>
          <h3>{title}</h3>
          {lines.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </section>
      ))}
      <section>
        <h3>CE QU'IL FAUT SAVOIR</h3>
        <dl>
          {wordsText.map(([word, sentence]) => (
            <div key={word}>
              <dt>{word}</dt>
              <dd>{sentence}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section>
        {(Object.keys(moveSentenceText) as Move[]).filter(inHand).map((move) => (
          <p key={move}>{moveSentenceText[move]}</p>
        ))}
        <p>{mendRuleText}</p>
      </section>
    </dialog>
  );
}
