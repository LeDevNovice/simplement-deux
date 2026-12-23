import { type Page, expect, test } from "@playwright/test";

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

  await expect(host).toHaveText("Un… deux… trois ! C'est fini, le héros gagne !");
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

test("REQ-45 REQ-68 REQ-69 AC-62 a card shows the stamina and the fervour of its beat", async ({ page }) => {
  await tap(page, "Méchant, frappe", "Héros, frappe", "Héros, finisher", "Héros, tombé");
  const third = board(page).getByRole("listitem").nth(2);
  await expect(third.getByRole("img")).toHaveAccessibleName(
    "Temps 3 : héros, finisher ; souffle héros 5, méchant 2 ; ferveur +3",
  );
  await expect(third.locator(".token.hero")).toHaveText("5");
  await expect(third.locator(".token.villain")).toHaveText("2");
  await expect(third.locator(".gain")).toHaveText("+3");
  await expect(track(page)).toHaveAccessibleName("Ferveur 7 : objectif 13, maximum 15");
  expect(await pawnPlace(page)).toBe(7);
  await expect(flames(page)).toHaveAccessibleName("Tension 1 sur 6");
  await expect(flames(page).locator(".lit")).toHaveCount(1);
});

test("REQ-68 a beat that does not change the fervour shows no gain", async ({ page }) => {
  await tap(page, "Méchant, frappe");
  const first = board(page).getByRole("listitem").first();
  await expect(first.getByRole("img")).toHaveAccessibleName(
    "Temps 1 : méchant, frappe ; souffle héros 5, méchant 6",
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
