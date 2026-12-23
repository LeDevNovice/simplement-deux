import { type Locator, type Page, expect, test } from "@playwright/test";

const hand = (page: Page) => page.getByRole("region", { name: "Cartes en main" });
const pile = (page: Page, card: string) =>
  hand(page)
    .getByRole("button")
    .and(page.getByRole("button", { name: card }));

/** What REQ-78 keeps in the window while a match is built. */
const shown = (page: Page) => ({
  goal: page.getByRole("heading", { level: 1 }),
  tension: page.getByRole("img", { name: /^Tension/ }),
  track: page.getByRole("img", { name: /^Ferveur/ }),
  board: page.getByRole("list", { name: "Plateau" }),
  hand: hand(page),
});

/** The parts whose box leaves the window, the page scrolled back to its top. */
async function outsideTheWindow(page: Page) {
  await page.evaluate(() => window.scrollTo(0, 0));
  const { width, height } = page.viewportSize() ?? { width: 0, height: 0 };
  const boxes = await Promise.all(
    Object.entries(shown(page)).map(async ([part, locator]) => [part, await locator.boundingBox()] as const),
  );
  return boxes
    .filter(
      ([, box]) =>
        box === null || box.x < 0 || box.y < 0 || box.x + box.width > width || box.y + box.height > height,
    )
    .map(([part]) => part);
}

const scrollsSideways = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);

const matches = [
  {
    contract: "Premier soir",
    cards: [
      "Méchant, frappe",
      "Héros, frappe",
      "Héros, finisher",
      "Héros, tombé",
      "Héros, frappe",
      "Héros, projection",
      "Héros, tombé",
    ],
  },
  {
    contract: "Le comeback",
    cards: [
      "Méchant, frappe",
      "Méchant, projection",
      "Méchant, provocation",
      "Héros, comeback",
      "Héros, finisher",
      "Héros, tombé",
      "Héros, frappe",
      "Héros, projection",
      "Héros, tombé",
    ],
  },
  {
    contract: "La loi du plus fort",
    cards: [
      "Méchant, frappe",
      "Méchant, finisher",
      "Méchant, provocation",
      "Héros, frappe",
      "Héros, projection",
      "Héros, provocation",
      "Héros, frappe",
      "Héros, projection",
      "Héros, tombé",
    ],
  },
];

const openBox = async (page: Page) => {
  await page.goto("./");
  await page.getByRole("button", { name: "Ouvrir la boîte" }).click();
};

for (const { contract, cards } of matches) {
  test(`REQ-78 AC-69 « ${contract} » keeps the goal, the tension, the track, the board and the hand in the window at every beat`, async ({
    page,
  }) => {
    await openBox(page);
    await page.getByRole("button", { name: contract }).click();
    for (const [beat, card] of cards.entries()) {
      expect(await outsideTheWindow(page), `beat ${beat + 1}`).toEqual([]);
      await pile(page, card).click();
    }
    await expect(page.getByRole("status")).toContainText("C'est fini");
  });
}

test.describe("on 360 wide", () => {
  test.use({ viewport: { width: 360, height: 740 } });

  for (const { contract, cards } of matches)
    test(`REQ-78 AC-69 « ${contract} » never scrolls sideways, at any beat`, async ({ page }) => {
      await openBox(page);
      await page.getByRole("button", { name: contract }).click();
      for (const card of cards) {
        expect(await scrollsSideways(page), `before ${card}`).toBe(false);
        await pile(page, card).click();
      }
      expect(await scrollsSideways(page), "written").toBe(false);
    });
});

test.describe("on a computer", () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test("REQ-78 the cards of the hand are about 130 px wide, as wide as one row allows", async ({ page }) => {
    await openBox(page);
    for (const { contract } of matches) {
      await page.getByRole("button", { name: contract }).click();
      const widths = await hand(page)
        .getByRole("button")
        .evaluateAll((piles) => piles.map((each) => each.getBoundingClientRect().width));
      for (const width of widths) expect(width, contract).toBeGreaterThanOrEqual(115);
      if (contract === "Premier soir") expect(widths[0]).toBeCloseTo(130, 0);
      expect(await outsideTheWindow(page), contract).toEqual([]);
    }
  });
});

/** How much wider a button is than its text, and its height. */
const room = (button: Locator) =>
  button.evaluate((element) => {
    const text = document.createRange();
    text.selectNodeContents(element);
    const { width, height } = element.getBoundingClientRect();
    return { spare: width - text.getBoundingClientRect().width, height };
  });

test.describe("on a phone", () => {
  test.use({ viewport: { width: 390, height: 740 } });

  test("REQ-78 the host speaks in 14 px at least", async ({ page }) => {
    await openBox(page);
    const size = await page
      .getByRole("status")
      .evaluate((sentence) => Number.parseFloat(getComputedStyle(sentence).fontSize));
    expect(size).toBeGreaterThanOrEqual(14);
  });

  test("REQ-78 Annuler, right of the goal, and Ranger les cartes take no more room than their text, 44 px high", async ({
    page,
  }) => {
    await openBox(page);
    await pile(page, "Méchant, frappe").click();
    const undo = page.getByRole("button", { name: "Annuler" });
    for (const button of [undo, page.getByRole("button", { name: "Ranger les cartes" })]) {
      const { spare, height } = await room(button);
      expect(spare).toBeLessThanOrEqual(40);
      expect(height).toBe(44);
    }
    const goal = await shown(page).goal.boundingBox();
    const undoBox = await undo.boundingBox();
    expect(undoBox?.x).toBeGreaterThanOrEqual((goal?.x ?? 0) + (goal?.width ?? 0));
    expect(undoBox?.y).toBeLessThan((goal?.y ?? 0) + (goal?.height ?? 0));
  });

  /** The records the device holds before the page opens; the perfect match of AC-27 keeps the first one anyway. */
  const recordsHeld = {
    "the record of « Premier soir »": undefined,
    "a record on each contract": '{"Premier soir":15,"Le comeback":22,"La loi du plus fort":20}',
  };

  for (const [records, held] of Object.entries(recordsHeld))
    test(`REQ-78 REQ-74 AC-55 with ${records}, a blocked card, its sentence in three lines and Règles beside Annuler, the hand stays in the window`, async ({
      page,
    }) => {
      if (held !== undefined)
        await page.addInitScript(
          (text) => window.localStorage.setItem("simplement-deux.records.v1", text),
          held,
        );
      await openBox(page);
      for (const card of matches[0]?.cards ?? []) await pile(page, card).click();
      await page.getByRole("list", { name: "Plateau" }).getByRole("button").nth(2).click();
      await pile(page, "Héros, provocation").click();

      const host = page.getByRole("status");
      await expect(host).toHaveText(/le tombé ne passe plus : le méchant n'est pas au sol\.$/);
      const lines = await host.evaluate((sentence) => {
        const text = document.createRange();
        text.selectNodeContents(sentence);
        return new Set([...text.getClientRects()].map(({ bottom }) => Math.round(bottom))).size;
      });
      expect(lines).toBe(3);
      const rules = page.getByRole("button", { name: "Règles" });
      await expect(rules).toBeVisible();
      expect(await outsideTheWindow(page)).toEqual([]);
      const { height } = page.viewportSize() ?? { height: 0 };
      const rulesBox = await rules.boundingBox();
      expect((rulesBox?.y ?? height) + (rulesBox?.height ?? 0)).toBeLessThanOrEqual(height);
    });
});

/** Tabs to the next element whose name starts with `name`, checking the outline of every element focused on the way, then
 * presses Enter. */
async function pressWithKeyboard(page: Page, name: string) {
  for (let step = 0; step < 60; step += 1) {
    await page.keyboard.press("Tab");
    const focused = await page.evaluate(() => {
      const element = document.activeElement;
      if (element === null || element === document.body) return undefined;
      const { outlineStyle, outlineWidth } = getComputedStyle(element);
      return {
        name: element.getAttribute("aria-label") ?? element.textContent ?? "",
        outlined: outlineStyle !== "none" && Number.parseFloat(outlineWidth) >= 2,
      };
    });
    if (focused === undefined) continue;
    expect(focused.outlined, `${focused.name} shows its outline`).toBe(true);
    if (focused.name.startsWith(name)) {
      await page.keyboard.press("Enter");
      return;
    }
  }
  throw new Error(`${name} never takes the focus`);
}

test("REQ-79 AC-70 the keyboard alone opens the box and writes the perfect match of AC-27, the focus always outlined", async ({
  page,
}) => {
  await page.goto("./");
  await pressWithKeyboard(page, "Ouvrir la boîte");
  for (const card of matches[0]?.cards ?? []) await pressWithKeyboard(page, card);
  await expect(page.getByRole("status")).toContainText("Match parfait, on ne fera jamais mieux !");
});
