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
  const hero = ["Frappe", "Projection", "Provoc'", "Finisher", "Tombé"];
  await expect(hand(page)).toHaveText([...hero, "Frappe", "Provoc'"]);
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
      expect(board(page).getByRole("listitem").nth(index).getByRole("img")).toHaveAccessibleName(name),
    ),
  );
  await expect(chosenBeat(page)).toHaveCount(0);
  await expect(raised(page)).toHaveCount(0);
});

test("REQ-65 REQ-66 AC-60 a dimmed card says why and leaves the board as it is", async ({ page }) => {
  await tap(page, "Méchant, frappe");
  await expect(raised(page)).toHaveText(["Frappe", "Provoc'"]);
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
