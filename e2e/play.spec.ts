import { type Locator, type Page, expect, test } from "@playwright/test";

const board = (page: Page) => page.getByRole("list", { name: "Plateau" });
const chosenBeat = (page: Page) => board(page).locator("[aria-current]");
const hand = (page: Page) => page.getByRole("region", { name: "Cartes en main" }).getByRole("button");
const raised = (page: Page) => hand(page).and(page.getByRole("button", { name: /jouable$/ }));
/** Taps cards of the hand one after the other; the start of a name is enough. */
async function tap(page: Page, ...cards: string[]) {
  for (const card of cards)
    await hand(page)
      .and(page.getByRole("button", { name: card }))
      .click();
}

test.beforeEach(async ({ page }) => {
  await page.goto("./");
  await page.getByRole("button", { name: "Ouvrir la boîte" }).click();
});

test("REQ-59 AC-52 the opened box shows an empty board, the whole hand, and beat 1 chosen", async ({
  page,
}) => {
  await expect(board(page).getByRole("listitem")).toHaveText(["1", "2", "3", "4", "5", "6", "7Fin"]);
  await expect(chosenBeat(page)).toHaveText("1");
  const hero = ["Frappe×3", "Projection×3", "Provoc'×2", "Finisher", "Tombé×3"];
  await expect(hand(page)).toHaveText([...hero, "Frappe×2", "Provoc'"]);
});

test("REQ-48 REQ-53 REQ-67 AC-27 seven taps lay the seven cards at their beats", async ({ page }) => {
  const host = page.getByRole("status");
  await tap(page, "Méchant, frappe", "Héros, frappe", "Héros, finisher");
  await expect(chosenBeat(page)).toHaveText("4");
  await tap(page, "Héros, tombé");
  await expect(host).toHaveText("Un… deux… Simplement deux !");
  await tap(page, "Héros, frappe", "Héros, projection", "Héros, tombé");

  await expect(host).toHaveText(/^Un… deux… trois ! C'est fini, le héros gagne ! /);
  const laid = [
    "méchant, frappe",
    "héros, frappe",
    "héros, finisher",
    "héros, tombé",
    "héros, frappe",
    "héros, projection",
    "héros, tombé",
  ].map((card, index) => `Temps ${index + 1} : ${card}`);
  await expect(board(page).getByRole("listitem")).toHaveCount(7);
  await Promise.all(
    laid.map((name, index) =>
      expect(board(page).getByRole("listitem").nth(index).getByRole("img")).toHaveAccessibleName(
        new RegExp(`^${name} ;`),
      ),
    ),
  );
  await expect(chosenBeat(page)).toHaveCount(0);
  await expect(raised(page)).toHaveCount(0);
});

test("REQ-65 REQ-66 AC-60 a dimmed card says why and leaves the board as it is", async ({ page }) => {
  await tap(page, "Méchant, frappe");
  await expect(raised(page)).toHaveText(["Frappe×3", "Provoc'"]);
  await expect(raised(page).first()).toHaveAccessibleName(/^Héros/);
  await expect(raised(page).last()).toHaveAccessibleName(/^Méchant/);

  await tap(page, "Héros, projection");
  await expect(page.getByRole("status")).toHaveText(
    "Le héros est sonné : il ne peut que frapper ou faire un comeback.",
  );
  await expect(board(page).getByRole("img")).toHaveCount(1);
  await expect(chosenBeat(page)).toHaveText("2");
});

test("REQ-66 the empty place of a used up card says that none is left", async ({ page }) => {
  await tap(page, "Méchant, frappe", "Méchant, provocation");
  await expect(hand(page).last()).toHaveAccessibleName("Méchant, provocation : aucune carte");
  await tap(page, "Méchant, provocation");
  await expect(page.getByRole("status")).toHaveText(
    "Il ne reste plus de carte « provocation » pour le méchant.",
  );
});

test("REQ-50 the welcome and the hint of the first contract hold in three lines", async ({ page }) => {
  const lines = await page.getByRole("status").evaluate(async (bubble) => {
    await document.fonts.ready;
    const text = document.createRange();
    text.selectNodeContents(bubble);
    return new Set([...text.getClientRects()].map(({ top }) => top)).size;
  });
  expect(lines).toBeLessThanOrEqual(3);
});

for (const { contract, piles } of [
  { contract: "Premier soir", piles: 7 },
  { contract: "Le comeback", piles: 9 },
  { contract: "La loi du plus fort", piles: 9 },
]) {
  test(`REQ-60 « ${contract} » shows its whole hand, each card with its illustration`, async ({ page }) => {
    await page.getByRole("button", { name: contract }).click();
    const pictures = hand(page).locator("img");
    await expect(pictures).toHaveCount(piles);
    await expect
      .poll(() =>
        pictures.evaluateAll((all) => all.every((img) => (img as HTMLImageElement).naturalWidth > 0)),
      )
      .toBe(true);
  });
}

const track = (page: Page) => page.getByRole("img", { name: /^Ferveur/ });
/** The place of the track that holds the pawn, counting from 0. */
const pawnPlace = (page: Page) =>
  track(page).evaluate((places) => [...places.children].findIndex((place) => place.querySelector(".pawn")));
const flames = (page: Page) => page.getByRole("img", { name: /^Tension/ });

test("REQ-44 REQ-69 the empty board has the pawn on 0 and no flame lit", async ({ page }) => {
  await expect(track(page)).toHaveAccessibleName("Ferveur 0 : objectif 13, maximum 15");
  expect(await pawnPlace(page)).toBe(0);
  await expect(flames(page)).toHaveAccessibleName("Tension 0 sur 6");
  await expect(flames(page).locator(".lit")).toHaveCount(0);
});

test("REQ-44 REQ-45 REQ-68 REQ-69 AC-62 a card shows the stamina and the fervour of its beat", async ({
  page,
}) => {
  await tap(page, "Méchant, frappe", "Héros, frappe", "Héros, finisher", "Héros, tombé");
  const third = board(page).getByRole("listitem").nth(2);
  await expect(third.getByRole("img")).toHaveAccessibleName(
    "Temps 3 : héros, finisher ; héros debout, souffle 5 ; méchant au sol, souffle 2 ; ferveur +3",
  );
  await expect(third.locator(".token.hero")).toHaveText("5");
  await expect(third.locator(".token.villain")).toHaveText("2");
  await expect(third.locator(".gain")).toHaveText("+3");
  await expect(track(page)).toHaveAccessibleName("Ferveur 7 : objectif 13, maximum 15");
  expect(await pawnPlace(page)).toBe(7);
  await expect(flames(page)).toHaveAccessibleName("Tension 1 sur 6");
  await expect(flames(page).locator(".lit")).toHaveCount(1);
});

test("REQ-44 REQ-68 a beat that does not change the fervour shows no gain", async ({ page }) => {
  await tap(page, "Méchant, frappe");
  const first = board(page).getByRole("listitem").first();
  await expect(first.getByRole("img")).toHaveAccessibleName(
    "Temps 1 : méchant, frappe ; héros sonné, souffle 5 ; méchant debout, souffle 6",
  );
  await expect(first.locator(".gain")).toHaveCount(0);
});

test("REQ-69 AC-27 the seven cards bring the pawn to 15", async ({ page }) => {
  await tap(
    page,
    "Méchant, frappe",
    "Héros, frappe",
    "Héros, finisher",
    "Héros, tombé",
    "Héros, frappe",
    "Héros, projection",
    "Héros, tombé",
  );
  await expect(track(page)).toHaveAccessibleName("Ferveur 15 : objectif 13, maximum 15");
  expect(await pawnPlace(page)).toBe(15);
});

test("REQ-69 a fervour above the maximum keeps the pawn on the last place", async ({ page }) => {
  await page.getByRole("button", { name: "La loi du plus fort" }).click();
  await tap(
    page,
    "Méchant, frappe",
    "Méchant, finisher",
    "Méchant, provocation",
    "Héros, frappe",
    "Héros, projection",
    "Héros, provocation",
    "Héros, frappe",
    "Héros, projection",
    "Héros, tombé",
  );
  await expect(track(page)).toHaveAccessibleName("Ferveur 18 : objectif 13, maximum 15");
  expect(await pawnPlace(page)).toBe(15);
});

test("REQ-82 AC-73 each pile tells its copies from two up, before the chosen beat", async ({ page }) => {
  const pile = (name: string) => hand(page).and(page.getByRole("button", { name }));
  await expect(pile("Héros, frappe")).toContainText("×3");
  await expect(pile("Méchant, provocation")).not.toContainText("×");
  await tap(page, "Méchant, frappe", "Héros, frappe", "Héros, finisher", "Héros, tombé");
  await expect(pile("Héros, frappe")).toContainText("×2");
  await expect(pile("Héros, finisher")).toHaveAccessibleName("Héros, finisher : aucune carte");
  await expect(pile("Héros, finisher").locator("img")).toHaveCount(0);
});

/** Taps the place of a beat on the board, counting from 1. */
const tapBeat = (page: Page, beat: number) =>
  board(page)
    .getByRole("listitem")
    .nth(beat - 1)
    .getByRole("button")
    .click();
const placeNames = (page: Page) =>
  board(page)
    .getByRole("listitem")
    .getByRole("img")
    .evaluateAll((cards) => cards.map((card) => card.getAttribute("aria-label")?.split(" ; ")[0]));

const ac20 = [
  "Méchant, frappe",
  "Méchant, projection",
  "Méchant, provocation",
  "Héros, frappe",
  "Héros, finisher",
  "Héros, tombé",
  "Héros, frappe",
  "Héros, projection",
  "Héros, tombé",
];

test("REQ-61 REQ-70 AC-54 AC-63 H: comeback on beat 4 keeps the 8 other cards; undoing brings back 18", async ({
  page,
}) => {
  await page.getByRole("button", { name: "Le comeback" }).click();
  await tap(page, ...ac20);
  await expect(track(page)).toHaveAccessibleName("Ferveur 18 : objectif 20, maximum 22");
  const before = await placeNames(page);

  await tapBeat(page, 4);
  await expect(chosenBeat(page)).toHaveCount(1);
  await expect(page.getByRole("status")).toHaveText(
    "Temps 4 : quelle carte à la place de « Frappe » ? La suite reste sur le plateau.",
  );
  await tap(page, "Héros, comeback");
  expect(await placeNames(page)).toEqual(before.with(3, "Temps 4 : héros, comeback"));
  await expect(track(page)).toHaveAccessibleName("Ferveur 22 : objectif 20, maximum 22");
  expect(await pawnPlace(page)).toBe(22);
  await expect(page.getByRole("status")).toContainText("Match parfait, on ne fera jamais mieux !");
  await expect(page.getByRole("status")).toContainText("temps 4, comeback du héros, +8");

  await page.getByRole("button", { name: "Annuler" }).click();
  expect(await placeNames(page)).toEqual(before);
  await expect(track(page)).toHaveAccessibleName("Ferveur 18 : objectif 20, maximum 22");
  expect(await pawnPlace(page)).toBe(18);
});

test("REQ-37 REQ-56 the perfect « Le comeback » offers the next challenge, which opens « La loi du plus fort »", async ({
  page,
}) => {
  await page.getByRole("button", { name: "Le comeback" }).click();
  await expect(page.getByRole("button", { name: "Défi suivant" })).toHaveCount(0);
  await tap(page, ...ac20);
  await tapBeat(page, 4);
  await tap(page, "Héros, comeback");
  await page.getByRole("button", { name: "Défi suivant" }).click();
  await expect(page.getByRole("button", { name: "La loi du plus fort" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(board(page).getByRole("img")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Défi suivant" })).toHaveCount(0);
});

const ac27 = [
  "Méchant, frappe",
  "Héros, frappe",
  "Héros, finisher",
  "Héros, tombé",
  "Héros, frappe",
  "Héros, projection",
  "Héros, tombé",
];

/** The cards to mend whose accessible name ends with their state, and the tag they show. */
const toMend = (page: Page, state: string) =>
  board(page).getByRole("img", { name: new RegExp(` ; ${state}$`) });
const beatsOf = (cards: Locator) =>
  cards.evaluateAll((each) => each.map((card) => card.getAttribute("aria-label")?.split(" : ")[0]));

test("REQ-62 REQ-64 AC-55 AC-56 AC-75 the first card to mend is blocked and says why, until V: strike mends them", async ({
  page,
}, testInfo) => {
  await tap(page, ...ac27);
  await tapBeat(page, 3);
  await expect(chosenBeat(page)).toContainText("Finisher");
  await tap(page, "Héros, provocation");

  await expect(page.getByRole("status")).toHaveText(
    "Le héros nargue la salle… et le méchant se relève ! Mais au temps 4, le tombé ne passe plus : le méchant n'est pas au sol.",
  );
  expect(await placeNames(page)).toEqual([
    "Temps 1 : méchant, frappe",
    "Temps 2 : héros, frappe",
    "Temps 3 : héros, provocation",
    "Temps 4 : héros, tombé",
    "Temps 5 : héros, frappe",
    "Temps 6 : héros, projection",
    "Temps 7 : héros, tombé",
  ]);
  expect(await beatsOf(toMend(page, "bloquée"))).toEqual(["Temps 4"]);
  expect(await beatsOf(toMend(page, "en attente"))).toEqual(["Temps 5", "Temps 6", "Temps 7"]);
  await expect(toMend(page, "bloquée")).toContainText("Bloquée");
  await expect(toMend(page, "en attente")).toContainText(["Attend", "Attend", "Attend"]);
  await expect(board(page)).not.toContainText("?");
  await expect(chosenBeat(page)).toContainText("Tombé");
  await expect(track(page)).toHaveAccessibleName("Ferveur 2 : objectif 13, maximum 15");
  await page.screenshot({ path: testInfo.outputPath("ac-75.png") });

  await tap(page, "Méchant, frappe");
  await expect(board(page).getByRole("img", { name: / ; (bloquée|en attente|en trop)$/ })).toHaveCount(0);
  expect((await placeNames(page)).slice(-3)).toEqual([
    "Temps 5 : héros, frappe",
    "Temps 6 : héros, projection",
    "Temps 7 : héros, tombé",
  ]);
  await expect(track(page)).toHaveAccessibleName("Ferveur 8 : objectif 13, maximum 15");
  await expect(page.getByRole("status")).toHaveText(
    "Et le méchant frappe ! Le héros voit des étoiles. Ça gronde : tension 2 ! Aïe, personne n'a gagné. Le plus beau moment : temps 7, tombé du héros, +3.",
  );
});

test("REQ-64 AC-57 AC-75 the finisher of beat 6 is blocked once none is left in hand", async ({ page }) => {
  await tap(page, "Méchant, frappe", "Héros, frappe", "Héros, projection", "Héros, tombé");
  await tap(page, "Héros, frappe", "Héros, finisher", "Héros, tombé");
  await tapBeat(page, 3);
  await tap(page, "Héros, finisher");

  await expect(page.getByRole("status")).toHaveText(
    /Mais au temps 6, le finisher ne passe plus : il n'en reste plus en main\.$/,
  );
  expect(await beatsOf(toMend(page, "bloquée"))).toEqual(["Temps 6"]);
  expect(await beatsOf(toMend(page, "en attente"))).toEqual(["Temps 7"]);
});

test("REQ-64 REQ-72 AC-58 AC-75 the card after the three count is left over, and the outcome says it ended too early", async ({
  page,
}, testInfo) => {
  await tap(page, "Héros, frappe", "Héros, finisher", "Héros, tombé", "Héros, frappe");
  await tap(page, "Héros, projection", "Héros, provocation", "Méchant, frappe");
  await tapBeat(page, 6);
  await tap(page, "Héros, tombé");

  await expect(page.getByRole("status")).toHaveText(
    "Un… deux… trois ! C'est fini, le héros gagne ! Trop tôt : il fallait finir au temps 7, pas au temps 6. Le plus beau moment : temps 6, tombé du héros, +4.",
  );
  await expect(page.getByRole("button", { name: "Défi suivant" })).toHaveCount(0);
  await page.screenshot({ path: testInfo.outputPath("ac-58.png") });
  expect(await beatsOf(toMend(page, "en trop"))).toEqual(["Temps 7"]);
  await expect(toMend(page, "en trop")).toContainText("En trop");
  await expect(board(page).getByRole("img", { name: / ; (bloquée|en attente)$/ })).toHaveCount(0);
});

test("REQ-71 REQ-70 Ranger les cartes empties the board, and Annuler brings it back", async ({ page }) => {
  await tap(page, "Méchant, frappe", "Héros, frappe");
  await page.getByRole("button", { name: "Ranger les cartes" }).click();
  await expect(board(page).getByRole("img")).toHaveCount(0);
  await expect(chosenBeat(page)).toHaveText("1");
  await page.getByRole("button", { name: "Annuler" }).click();
  await expect(board(page).getByRole("img")).toHaveCount(2);
});

test("REQ-63 REQ-09 a later beat waits for the earlier one; a written match says how to change it", async ({
  page,
}) => {
  await tap(page, "Méchant, frappe");
  await tapBeat(page, 3);
  await expect(page.getByRole("status")).toHaveText("Le temps 2 vient d'abord.");
  await expect(chosenBeat(page)).toHaveText("2");
  await tap(page, ...ac27.slice(1), "Héros, frappe");
  await expect(page.getByRole("status")).toHaveText(
    "Le match est écrit. Touche une carte du plateau pour la changer.",
  );
});

test("REQ-82 AC-74 the piles count the cards before the chosen beat", async ({ page }) => {
  await page.getByRole("button", { name: "Le comeback" }).click();
  await tap(page, ...ac20);
  await tapBeat(page, 4);
  const pile = (name: string) => hand(page).and(page.getByRole("button", { name }));
  await Promise.all(
    ["Héros, frappe", "Héros, comeback", "Héros, finisher", "Méchant, frappe"].map((name) =>
      expect(pile(name)).toContainText("×2"),
    ),
  );
  await expect(pile("Méchant, projection")).not.toContainText("×");
});
