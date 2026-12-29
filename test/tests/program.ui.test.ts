import type { Page } from "@playwright/test";
import { expectNoSidewaysScrolling, screenColor } from "../app.ts";
import { signOut } from "../auth.ts";
import { createProgram } from "../db.ts";
import { expect, test } from "../fixtures.ts";
import { colors, screenshot } from "../screenshot.ts";

const listing = (page: Page) => page.getByRole("region", { name: "Listing" }).getByRole("code");
const versions = (page: Page) => page.getByRole("navigation", { name: "Versions" }).getByRole("link");
const screen = (page: Page) => page.getByRole("main").getByRole("img", { name: "Screen of ratespiel" });

/** The listing's exact text; Playwright's text assertions ignore differences in white space. */
const listingText = async (page: Page) => (await listing(page).allTextContents()).join();

test.describe("program page", () => {
  test("Open a program", async ({ page }) => {
    await page.clock.setFixedTime("2026-12-27T12:00:00+01:00");
    // Spaces, block graphics and the launcher's escapes have to survive.
    const latest = '10 REM  ratespiel\n20 PRINT "  ▛▜ <b>&amp;"; \\{16}\n30   GO TO 20\n';
    const { id } = await createProgram({
      name: "ratespiel",
      versions: [
        {
          listing: "10 REM erster Versuch",
          submittedAt: "2026-12-20T10:00:00+01:00",
          screenshot: screenshot("red"),
        },
        { listing: latest, submittedAt: "2026-12-26T18:05:00+01:00", screenshot: screenshot("blue") },
      ],
    });
    await createProgram({ name: "summe" });

    await page.goto("/");
    await page.getByRole("article", { name: "ratespiel" }).getByRole("link", { name: "ratespiel" }).click();

    await expect(page).toHaveURL(`/programs/${id}`);
    const main = page.getByRole("main");
    await expect(main.getByRole("heading", { name: "ratespiel", level: 1 })).toBeVisible();
    await expect(main.getByText("Sinclair BASIC · version 2 of 2")).toBeVisible();
    await expect(main.getByText("yesterday (26 Dec 2026, 18:05)")).toBeVisible();
    await expect.poll(() => listingText(page)).toBe(latest);
    await expect.poll(() => screenColor(screen(page))).toEqual(colors.blue);
  });

  test("Highlighted Sinclair BASIC reads as submitted", async ({ page }) => {
    const text = [
      "10 REM  Farben: PRINT 5",
      '20 PRINT  "▛▜  \\{16}\\{2}\\a\\\\ GO TO 10";n',
      "30   GO TO 20",
      "",
    ].join("\n");
    const { id } = await createProgram({ name: "farben", versions: [{ listing: text }] });

    await page.goto(`/programs/${id}`);

    await expect.poll(() => listingText(page)).toBe(text);
    // One of each kind: a keyword, a string, a number, a comment and a name.
    const colors = await Promise.all(
      ["PRINT", '"▛▜ \\{16}\\{2}\\a\\\\ GO TO 10"', "20", "Farben: PRINT 5", ";n"].map((part) =>
        listing(page)
          .getByText(part, { exact: true })
          .last()
          .evaluate((element) => getComputedStyle(element).color),
      ),
    );
    expect(new Set(colors).size).toBe(colors.length);
  });

  test("copies the listing", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    const text = '10 PRINT  "Hallo ▛▜\\{16}\\{2}\\a"\n20   GO TO 10\n';
    const { id } = await createProgram({ name: "hallo", versions: [{ listing: text }] });
    await page.goto(`/programs/${id}`);

    await page.getByRole("button", { name: "Copy listing" }).click();

    await expect(page.getByRole("status")).toHaveText("Copied");
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(text);
  });

  test("Look at the first version", async ({ page }) => {
    await page.clock.setFixedTime("2026-12-27T12:00:00+01:00");
    const { id } = await createProgram({
      name: "ratespiel",
      versions: [
        { listing: "10 REM eins", submittedAt: "2026-12-12T10:00:00+01:00", screenshot: screenshot("red") },
        { listing: "10 REM zwei", submittedAt: "2026-12-26T10:00:00+01:00" },
        { listing: "10 REM drei", submittedAt: "2026-12-27T10:00:00+01:00", screenshot: screenshot("blue") },
      ],
    });
    await page.goto(`/programs/${id}`);
    await expect(versions(page)).toHaveText(["Version 3 today", "Version 2 yesterday", "Version 1 2 weeks ago"]);
    await expect(versions(page).first()).toHaveAttribute("aria-current", "page");

    const first = versions(page).last();
    await first.click();

    await expect(page).toHaveURL(`/programs/${id}/versions/1`);
    await expect(listing(page)).toHaveText("10 REM eins");
    await expect.poll(() => screenColor(screen(page))).toEqual(colors.red);
    await expect(first).toHaveAttribute("aria-current", "page");
    await expect(page.getByText("2 weeks ago (12 Dec 2026, 10:00)")).toBeVisible();

    await page.reload();

    await expect(listing(page)).toHaveText("10 REM eins");
    await expect.poll(() => screenColor(screen(page))).toEqual(colors.red);

    await page.goBack();

    await expect(listing(page)).toHaveText("10 REM drei");
    await expect.poll(() => screenColor(screen(page))).toEqual(colors.blue);
  });

  test("Program without a screenshot", async ({ page }) => {
    const { id } = await createProgram({
      name: "ratespiel",
      versions: [{ screenshot: screenshot("red") }, { listing: "10 REM zwei" }],
    });

    await page.goto(`/programs/${id}`);

    await expect(page.getByRole("main").getByText("No screenshot")).toBeVisible();
    await expect(screen(page)).toHaveCount(0);
  });

  for (const [what, id] of [
    ["an unused id", "00000000-0000-4000-8000-000000000000"],
    ["not an id", "ratespiel"],
  ]) {
    test(`Unknown program: ${what}`, async ({ page }) => {
      await page.goto(`/programs/${id}`);

      await expect(page.getByRole("heading", { name: "Program not found" })).toBeVisible();
      await page.getByRole("main").getByRole("link", { name: "Go to the programs" }).click();
      await expect(page).toHaveURL("/");
    });
  }

  test("Address of a program without the mark", async ({ page }) => {
    const { id } = await createProgram({ name: "test", favorite: false });

    await page.goto(`/programs/${id}`);

    await expect(page.getByRole("heading", { name: "Program not found" })).toBeVisible();
  });

  test("an unknown version leads to the latest one", async ({ page }) => {
    const { id } = await createProgram({ name: "summe", versions: [{ listing: "10 REM summe" }] });
    await page.goto(`/programs/${id}/versions/2`);
    await expect(page.getByRole("heading", { name: "Version not found" })).toBeVisible();

    await page.getByRole("main").getByRole("link", { name: "Go to the latest version" }).click();

    await expect(page).toHaveURL(`/programs/${id}`);
    await expect(listing(page)).toHaveText("10 REM summe");
  });

  test("says when the program cannot be loaded", async ({ page, context }) => {
    const { id } = await createProgram({ name: "summe" });
    await signOut(context);

    await page.goto(`/programs/${id}`);

    // Shown once the retries are used up, about seven seconds.
    await expect(page.getByRole("alert")).toContainText("Could not load the program", { timeout: 15_000 });
  });

  test("opens at its top from far down the list", async ({ page }) => {
    const long = Array.from({ length: 80 }, (_, line) => `${line * 10 + 10} PRINT ${line}`).join("\n");
    for (let number = 10; number < 50; number++) {
      await createProgram({
        name: `programm ${number}`,
        versions: [{ listing: long, submittedAt: `2026-11-01T10:${number}:00Z` }],
      });
    }
    await page.goto("/");
    const last = page.getByRole("link", { name: "programm 10" });
    // Opened once before, so the page shows at once, without a loader that resets the scrolling.
    await last.click();
    await expect(listing(page)).toBeVisible();
    await page.goBack();

    await last.click();

    await expect(page.getByRole("heading", { name: "programm 10", level: 1 })).toBeInViewport();
  });
});

test.describe("on a phone", () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test("the longest name and a long line fit", async ({ page }) => {
    const { id } = await createProgram({
      name: "donaudampfschifffahrt".repeat(5).slice(0, 100),
      versions: Array.from({ length: 12 }, () => ({ listing: `10 PRINT "${"x".repeat(300)}"` })),
    });

    await page.goto(`/programs/${id}`);

    await expect(listing(page)).toBeVisible();
    await expectNoSidewaysScrolling(page);
  });
});
