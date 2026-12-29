import type { Page } from "@playwright/test";
import { screenColor } from "../app.ts";
import { createProgram } from "../db.ts";
import { expect, test } from "../fixtures.ts";
import { colors, screenshot } from "../screenshot.ts";
import { tape } from "../tape.ts";

/** The emulator's colors, which are not quite those of Fuse's screenshots. */
const paper = { blue: [32, 48, 192], red: [192, 64, 16], green: [64, 176, 16] };
const redScreen = "10 PAPER 2: CLS";
const blueScreen = "10 PAPER 1: CLS";
const greenForSeven = "10 PAPER 1: CLS\n20 INPUT n\n30 IF n=7 THEN PAPER 4: CLS";

const run = (page: Page) => page.getByRole("button", { name: "Run" });
const tryAgain = (page: Page) => page.getByRole("button", { name: "Try again" });
const failure = (page: Page) => page.getByRole("alert").filter({ hasText: "Could not start the emulator" });
const emulator = (page: Page) => page.getByTitle("Running program");
const emulatorScreen = (page: Page) => emulator(page).contentFrame().getByRole("img", { name: "Spectrum screen" });

/** The emulator has to load, boot and read the tape first, which can take long on CI. */
const booted = { timeout: 20_000 };

/** A failure shows only after waiting for the files, or after asking for the tape repeatedly. */
const givenUp = { timeout: 15_000 };

/** Held for some frames, because the Spectrum looks at its keyboard once per frame. */
const press = (page: Page, key: string) => page.keyboard.press(key, { delay: 100 });

test("Run", async ({ page }) => {
  const emulatorRequests: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("/emulator/")) emulatorRequests.push(request.url());
  });
  const { id } = await createProgram({
    name: "rot",
    versions: [{ listing: redScreen, tape: tape("rot", redScreen) }],
  });
  await page.goto(`/programs/${id}`);
  await expect(run(page)).toBeVisible();
  expect(emulatorRequests).toEqual([]);

  await run(page).click();

  await expect.poll(() => screenColor(emulatorScreen(page)), booted).toEqual(paper.red);
});

test("Name of ten characters", async ({ page }) => {
  const { id } = await createProgram({
    name: "rotefarben",
    versions: [{ listing: redScreen, tape: tape("rotefarben", redScreen) }],
  });
  await page.goto(`/programs/${id}`);

  await run(page).click();

  await expect.poll(() => screenColor(emulatorScreen(page)), booted).toEqual(paper.red);
});

test("Earlier version", async ({ page }) => {
  const { id } = await createProgram({
    name: "farbe",
    versions: [
      { listing: redScreen, tape: tape("farbe", redScreen) },
      { listing: blueScreen, tape: tape("farbe", blueScreen) },
    ],
  });
  await page.goto(`/programs/${id}`);
  await run(page).click();
  await expect.poll(() => screenColor(emulatorScreen(page)), booted).toEqual(paper.blue);

  await page.getByRole("navigation", { name: "Versions" }).getByRole("link", { name: "Version 1" }).click();
  // Another version does not start by itself.
  await expect(emulator(page)).toHaveCount(0);
  await run(page).click();

  await expect.poll(() => screenColor(emulatorScreen(page)), booted).toEqual(paper.red);
});

test("No tape", async ({ page }) => {
  const { id } = await createProgram({
    name: "farbe",
    versions: [{ listing: redScreen }, { listing: blueScreen, tape: tape("farbe", blueScreen) }],
  });
  await page.goto(`/programs/${id}`);
  await expect(run(page)).toBeVisible();

  await page.getByRole("navigation", { name: "Versions" }).getByRole("link", { name: "Version 1" }).click();

  await expect(page.getByRole("region", { name: "Listing" }).getByRole("code")).toHaveText(redScreen);
  await expect(run(page)).toHaveCount(0);
});

test("Answer an INPUT", async ({ page }) => {
  const { id } = await createProgram({
    name: "sieben",
    versions: [{ listing: greenForSeven, tape: tape("sieben", greenForSeven) }],
  });
  await page.goto(`/programs/${id}`);
  await run(page).click();
  await expect.poll(() => screenColor(emulatorScreen(page)), booted).toEqual(paper.blue);

  // Typed elsewhere on the page. If it reached the program, the answer would be 17.
  await page.getByRole("button", { name: "Copy listing" }).focus();
  await press(page, "1");
  await emulatorScreen(page).click();
  await press(page, "7");
  await press(page, "Enter");

  await expect.poll(() => screenColor(emulatorScreen(page))).toEqual(paper.green);
});

test("the keyboard reaches the program at once and Tab leaves it", async ({ page }) => {
  const { id } = await createProgram({
    name: "sieben",
    versions: [{ listing: greenForSeven, tape: tape("sieben", greenForSeven) }],
  });
  await page.goto(`/programs/${id}`);
  await run(page).click();
  await expect.poll(() => screenColor(emulatorScreen(page)), booted).toEqual(paper.blue);

  await press(page, "7");
  await press(page, "Enter");
  await expect.poll(() => screenColor(emulatorScreen(page))).toEqual(paper.green);
  await page.keyboard.press("Tab");

  await expect(page.getByRole("button", { name: "Stop" })).toBeFocused();
});

test("Stop", async ({ page }) => {
  const { id } = await createProgram({
    name: "rot",
    versions: [{ listing: redScreen, tape: tape("rot", redScreen), screenshot: screenshot("blue") }],
  });
  const storedScreen = page.getByRole("main").getByRole("img", { name: "Screen of rot" });
  await page.goto(`/programs/${id}`);
  await run(page).click();
  await expect.poll(() => screenColor(emulatorScreen(page)), booted).toEqual(paper.red);
  await expect(storedScreen).toHaveCount(0);

  await page.getByRole("button", { name: "Stop" }).click();

  await expect(emulator(page)).toHaveCount(0);
  await expect.poll(() => screenColor(storedScreen)).toEqual(colors.blue);
  await expect(run(page)).toBeVisible();
});

test("Emulator does not load", async ({ page }) => {
  const { id } = await createProgram({
    name: "rot",
    versions: [{ listing: redScreen, tape: tape("rot", redScreen), screenshot: screenshot("blue") }],
  });
  await page.route("**/emulator/**", (route) => route.abort());
  await page.goto(`/programs/${id}`);

  await run(page).click();

  await expect(failure(page)).toBeVisible(givenUp);
  await expect(emulator(page)).toHaveCount(0);
  await expect(page.getByRole("main").getByRole("img", { name: "Screen of rot" })).toBeVisible();
  await expect(page.getByRole("region", { name: "Listing" }).getByRole("code")).toHaveText(redScreen);

  await page.unroute("**/emulator/**");
  await tryAgain(page).click();

  await expect(failure(page)).toHaveCount(0);
  await expect.poll(() => screenColor(emulatorScreen(page)), booted).toEqual(paper.red);
});

// The player itself loads in these, but not what it needs.
for (const file of ["jsspeccy.js", "jsspeccy-core.wasm", "roms/48.rom"]) {
  test(`Emulator does not load without ${file}`, async ({ page, context }) => {
    const { id } = await createProgram({
      name: "rot",
      versions: [{ listing: redScreen, tape: tape("rot", redScreen) }],
    });
    // The worker's requests are the context's, not the page's.
    await context.route(`**/jsspeccy/${file}`, (route) => route.abort());
    await page.goto(`/programs/${id}`);

    await run(page).click();

    await expect(failure(page)).toBeVisible(givenUp);
    await expect(tryAgain(page)).toBeVisible();
  });
}

test("Tape does not load", async ({ page }) => {
  const { id } = await createProgram({
    name: "rot",
    versions: [{ listing: redScreen, tape: tape("rot", redScreen) }],
  });
  await page.route("**/tape", (route) => route.abort());
  await page.goto(`/programs/${id}`);

  await run(page).click();

  await expect(failure(page)).toBeVisible(givenUp);

  await page.unroute("**/tape");
  await tryAgain(page).click();

  await expect.poll(() => screenColor(emulatorScreen(page)), booted).toEqual(paper.red);
});
