import boxArt from "./art/box.svg";

/** The closed box: the name of the game, its promise, and the only button of the page (REQ-58). */
export function Box({ onOpen }: { readonly onOpen: () => void }) {
  return (
    <main className="box">
      <h1>Simplement deux</h1>
      <img src={boxArt} alt="" />
      <p>Le vainqueur est déjà choisi. À toi d'écrire le match qui rendra la salle folle.</p>
      <button type="button" onClick={onOpen}>
        Ouvrir la boîte
      </button>
    </main>
  );
}
