import { type Page, expect, test } from "@playwright/test";

const openBox = (page: Page) => page.getByRole("button", { name: "Ouvrir la boîte" }).click();

test("REQ-58 AC-52 the page opens on the closed box, and only the box can be used", async ({ page }) => {
  await page.goto("./");

  await expect(page.getByRole("heading", { name: "Simplement deux" })).toBeVisible();
  await expect(
    page.getByText("Le vainqueur est déjà choisi. À toi d'écrire le match qui rendra la salle folle."),
  ).toBeVisible();
  await expect(page.getByRole("button")).toHaveText(["Ouvrir la boîte"]);
});

test("REQ-60 the opened box shows the three contracts, « Premier soir » picked", async ({ page }) => {
  await page.goto("./");
  await openBox(page);

  await expect(page.getByRole("navigation", { name: "Contrats" }).getByRole("button")).toHaveText([
    /^Premier soir/,
    /^Le comeback/,
    /^La loi du plus fort/,
  ]);
  await expect(page.getByRole("button", { pressed: true })).toHaveText(/^Premier soir/);
  await expect(page.getByText("Le héros doit gagner au temps 7.")).toBeVisible();
});

const contracts = [
  {
    name: "Premier soir",
    goal: "Le héros doit gagner au temps 7. Amène le pion jusqu'à 13 !",
    hint: "Le finisher et le faux tombé font hurler la salle. Garde assez de temps pour finir.",
    beats: 7,
    target: 13,
    maximum: 15,
  },
  {
    name: "Le comeback",
    goal: "Le héros doit gagner au temps 9. Amène le pion jusqu'à 20 !",
    hint: "Laisse le méchant dominer, puis lâche le comeback au bon moment.",
    beats: 9,
    target: 20,
    maximum: 22,
  },
  {
    name: "La loi du plus fort",
    goal: "Le méchant doit gagner au temps 9. Amène le pion jusqu'à 13 !",
    hint: "Le méchant gagne, mais ce sont les faux espoirs du héros qui font vibrer.",
    beats: 9,
    target: 13,
    maximum: 15,
  },
];

for (const { name, goal, hint, beats, target, maximum } of contracts) {
  test(`REQ-60 AC-53 « ${name} », once picked, shows its goal, its hint and an empty board`, async ({
    page,
  }) => {
    await page.goto("./");
    await openBox(page);
    // From another contract, so that picking this one always changes the table.
    const other = name === "Le comeback" ? "La loi du plus fort" : "Le comeback";
    await page.getByRole("button", { name: other }).click();
    await page.getByRole("button", { name }).click();

    await expect(page.getByRole("button", { pressed: true })).toHaveText(new RegExp(`^${name}`));
    await expect(page.getByText(goal)).toBeVisible();
    await expect(page.getByText(hint)).toBeVisible();
    const places = page.getByRole("list", { name: "Plateau" }).getByRole("listitem");
    await expect(places).toHaveText(
      Array.from({ length: beats }, (_, index) => (index + 1 === beats ? `${beats}Fin` : `${index + 1}`)),
    );
    const track = page.getByRole("img", { name: `objectif ${target}, maximum ${maximum}` });
    await expect(track.getByText(`${target}`, { exact: true })).toBeVisible();
    await expect(track.getByText(`${maximum}`, { exact: true })).toBeVisible();
  });
}

test("REQ-81 AC-72 the page asks nothing of any other address", async ({ page, baseURL }) => {
  const elsewhere: string[] = [];
  page.on("request", (request) => {
    const url = new URL(request.url());
    // A `data:` address is inside the page already: nothing is asked of anyone.
    if (url.protocol !== "data:" && url.origin !== baseURL) elsewhere.push(url.href);
  });
  await page.goto("./");
  await openBox(page);
  await page.getByRole("button", { name: "Le comeback" }).click();
  await page.waitForLoadState("networkidle");

  expect(elsewhere).toEqual([]);
  // The fonts came with the page, and its files are named from where it stands.
  const loaded = await page.evaluate(async () =>
    [...(await document.fonts.ready)].filter(({ status }) => status === "loaded").map(({ family }) => family),
  );
  expect(loaded.join()).toContain("Chango");
  expect(loaded.join()).toContain("Grandstander");
  await expect(page.locator('[src^="/"], [href^="/"]')).toHaveCount(0);
});
