import { type Page, expect, test } from "@playwright/test";

const board = (page: Page) => page.getByRole("list", { name: "Plateau" });
const hand = (page: Page) => page.getByRole("region", { name: "Cartes en main" }).getByRole("button");
const contract = (page: Page, name: string) =>
  page.getByRole("navigation", { name: "Contrats" }).getByRole("button", { name });
/** Taps cards of the hand one after the other; the start of a name is enough. */
async function tap(page: Page, ...cards: string[]) {
  for (const card of cards)
    await hand(page)
      .and(page.getByRole("button", { name: card }))
      .click();
}

const openBox = async (page: Page) => {
  await page.goto("./");
  await page.getByRole("button", { name: "Ouvrir la boîte" }).click();
};

const ac27 = [
  "Méchant, frappe",
  "Héros, frappe",
  "Héros, finisher",
  "Héros, tombé",
  "Héros, frappe",
  "Héros, projection",
  "Héros, tombé",
];
/** « Premier soir » fulfilled with 13. */
const fulfilledWith13 = [
  "Méchant, frappe",
  "Héros, frappe",
  "Héros, projection",
  "Héros, provocation",
  "Héros, frappe",
  "Héros, finisher",
  "Héros, tombé",
];

test("REQ-74 AC-65 the record of « Premier soir » is 15 after a perfect match, after the page is loaded again, and after 13", async ({
  page,
}) => {
  await openBox(page);
  await expect(contract(page, "Premier soir")).toHaveText("Premier soirFacile");
  await tap(page, ...ac27);
  await expect(contract(page, "Premier soir")).toHaveText("Premier soirRecord 15");
  await expect(contract(page, "Le comeback")).toHaveText("Le comebackMoyen");

  await openBox(page);
  await expect(contract(page, "Premier soir")).toHaveText("Premier soirRecord 15");
  await tap(page, ...fulfilledWith13);
  await expect(page.getByRole("status")).toContainText("13 de ferveur, objectif atteint !");
  await expect(contract(page, "Premier soir")).toHaveText("Premier soirRecord 15");
});

test.describe("on a phone", () => {
  test.use({ viewport: { width: 390, height: 740 } });

  test("REQ-74 the record shows under the contract's name, where the level is hidden", async ({ page }) => {
    await openBox(page);
    await tap(page, ...ac27);
    await expect(contract(page, "Premier soir").getByText("Record 15")).toBeVisible();
    await expect(contract(page, "Le comeback").getByText("Moyen")).toBeHidden();
  });
});

/** The errors the page raised, from its scripts or its console. */
function errorsOf(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  return errors;
}

const failingStorages = {
  "storage that throws": () =>
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new DOMException("The storage is disabled.", "SecurityError");
      },
    }),
  "« abc » in storage": () => window.localStorage.setItem("simplement-deux.records.v1", "abc"),
};

for (const [device, prepare] of Object.entries(failingStorages))
  test(`REQ-75 AC-66 with ${device}, AC-27 is played to its end without an error`, async ({ page }) => {
    const errors = errorsOf(page);
    await page.addInitScript(prepare);
    await openBox(page);
    await expect(contract(page, "Premier soir")).toHaveText("Premier soirFacile");
    await tap(page, ...ac27);
    await expect(page.getByRole("status")).toContainText("Match parfait, on ne fera jamais mieux !");
    await expect(contract(page, "Premier soir")).toHaveText("Premier soirRecord 15");
    expect(errors).toEqual([]);
  });

const rulebook = (page: Page) => page.getByRole("dialog", { name: "Règle du jeu" });

test("REQ-76 AC-67 the rulebook opens and closes on a board with two cards, which stay there", async ({
  page,
}) => {
  await openBox(page);
  await tap(page, "Méchant, frappe", "Héros, frappe");
  const places = await board(page)
    .getByRole("img")
    .evaluateAll((cards) => cards.map((card) => card.ariaLabel));
  await page.getByRole("button", { name: "Règles" }).click();

  const rules = rulebook(page);
  await expect(rules).toBeVisible();
  // It opens at its top, where the reading starts.
  await expect(rules.getByRole("heading", { name: "Règle du jeu" })).toBeInViewport();
  await Promise.all(
    [
      "TON RÔLE",
      "Tu écris un match de catch truqué. Le vainqueur est décidé d'avance.",
      "Rendre le public fou : c'est la FERVEUR, ton score.",
      "L'énergie d'un catcheur. À 0, un tombé le bat. Sinon, il se dégage.",
      "Monte quand le méchant domine. Le héros qui gagne ajoute ce qu'il en reste.",
      "Monte aussi quand le héros attaque, et aux deux premiers tombés manqués.",
      "Frappe : si l'autre est debout, il est sonné et perd 1 souffle.",
      "Tombé : si l'autre est au sol. À 0 souffle, c'est fini. Sinon il se dégage et reprend 1 souffle.",
      "Une carte bloquée ne suit plus : change-la, ou change un temps plus tôt. Celles qui attendent reprennent ensuite.",
    ].map((text) => expect(rules).toContainText(text)),
  );
  await expect(rules).not.toContainText("Comeback :");

  await rules.getByRole("button", { name: "Fermer" }).click();
  await expect(rules).toBeHidden();
  expect(
    await board(page)
      .getByRole("img")
      .evaluateAll((cards) => cards.map((card) => card.ariaLabel)),
  ).toEqual(places);
  await expect(board(page).getByRole("img")).toHaveCount(2);
});

test("REQ-76 the rulebook of « Le comeback » explains the comeback, and Escape closes it", async ({
  page,
}) => {
  await openBox(page);
  await contract(page, "Le comeback").click();
  await page.getByRole("button", { name: "Règles" }).click();
  await expect(rulebook(page)).toContainText(
    "Comeback : réservé au héros. Avec 3 de tension et le méchant debout, il le sonne, et toute la tension explose.",
  );
  await page.keyboard.press("Escape");
  await expect(rulebook(page)).toBeHidden();
  await expect(page.getByRole("button", { name: "Règles" })).toBeFocused();
});
