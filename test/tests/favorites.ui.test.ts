import type { Page } from "@playwright/test";
import { createDeviceToken, createProgram } from "../db.ts";
import { listDevicePrograms, markFavorite } from "../device.ts";
import { expect, test } from "../fixtures.ts";

const programCards = (page: Page) => page.getByRole("list", { name: "Programs" }).getByRole("article");
const versions = (page: Page) => page.getByRole("navigation", { name: "Versions" }).getByRole("link");

let token: string;

test.beforeEach(async () => {
  ({ token } = await createDeviceToken({ name: "ZX Spectrum" }));
});

test("Mark", async ({ page }) => {
  const { id } = await createProgram({ name: "zaehlen", favorite: false });
  await createProgram({ name: "test", favorite: false });

  // Twice, because a device repeats a request whose answer got lost.
  for (let request = 0; request < 2; request++) {
    expect(await markFavorite(token, { id, favorite: true })).toMatchObject({ status: 204, body: "" });
  }

  await page.goto("/");
  await expect(programCards(page).getByRole("heading")).toHaveText(["zaehlen"]);
});

test("Remove the mark", async ({ page }) => {
  const { id } = await createProgram({ name: "zaehlen" });
  await createProgram({ name: "ratespiel" });

  expect((await markFavorite(token, { id, favorite: false })).status).toBe(204);

  await page.goto("/");
  await expect(programCards(page).getByRole("heading")).toHaveText(["ratespiel"]);
  expect((await listDevicePrograms(token)).body).toMatchObject([
    { name: "ratespiel", favorite: true },
    { name: "zaehlen", favorite: false },
  ]);
});

test("Marked again", async ({ page }) => {
  const { id } = await createProgram({
    name: "zaehlen",
    versions: [{ listing: "10 REM eins" }, { listing: "10 REM zwei" }, { listing: "10 REM drei" }],
  });
  await markFavorite(token, { id, favorite: false });
  await page.goto(`/programs/${id}`);
  await expect(page.getByRole("heading", { name: "Program not found" })).toBeVisible();

  await markFavorite(token, { id, favorite: true });

  await page.goto("/");
  await programCards(page).getByRole("link", { name: "zaehlen" }).click();
  await expect(versions(page)).toHaveText([/^Version 3/, /^Version 2/, /^Version 1/]);
});
