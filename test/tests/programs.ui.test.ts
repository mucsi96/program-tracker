import type { Page } from "@playwright/test";
import { expectNoSidewaysScrolling, screenColor, textLines } from "../app.ts";
import { signOut } from "../auth.ts";
import { createProgram } from "../db.ts";
import { expect, test } from "../fixtures.ts";
import { colors, screenshot } from "../screenshot.ts";

const programCards = (page: Page) => page.getByRole("list", { name: "Programs" }).getByRole("article");
const screen = (page: Page, name: string) =>
  page.getByRole("article", { name }).getByRole("img", { name: `Screen of ${name}` });

test.describe("program list", () => {
  test("Newest first", async ({ page }) => {
    await page.clock.setFixedTime("2026-12-27T12:00:00+01:00");
    // Listed by the latest version, so neither the first one nor the name decides.
    await createProgram({
      name: "ratespiel",
      versions: [
        { submittedAt: "2026-11-01T10:00:00+01:00" },
        { submittedAt: "2026-12-20T10:00:00+01:00" },
        { submittedAt: "2026-12-27T09:00:00+01:00" },
      ],
    });
    await createProgram({ name: "zaehlen", versions: [{ submittedAt: "2026-12-12T10:00:00+01:00" }] });
    await createProgram({
      name: "summe",
      versions: [{ submittedAt: "2026-12-19T10:00:00+01:00" }, { submittedAt: "2026-12-21T10:00:00+01:00" }],
    });

    await page.goto("/");

    await expect
      .poll(() => textLines(programCards(page)))
      .toEqual([
        ["No screenshot", "ratespiel", "Sinclair BASIC · 3 versions", "today"],
        ["No screenshot", "summe", "Sinclair BASIC · 2 versions", "6 days ago"],
        ["No screenshot", "zaehlen", "Sinclair BASIC · 1 version", "2 weeks ago"],
      ]);
  });

  test("shows the screenshot of the latest version", async ({ page }) => {
    await createProgram({
      name: "ratespiel",
      versions: [{ screenshot: screenshot("red") }, { screenshot: screenshot("blue") }],
    });

    await page.goto("/");

    await expect.poll(() => screenColor(screen(page, "ratespiel"))).toEqual(colors.blue);
    await expect(page.getByText("No screenshot")).toHaveCount(0);
  });

  test("Program without a screenshot", async ({ page }) => {
    // Only the latest version counts.
    await createProgram({ name: "summe", versions: [{ screenshot: screenshot("red") }, {}] });

    await page.goto("/");

    await expect(programCards(page).getByText("No screenshot")).toBeVisible();
    await expect(screen(page, "summe")).toHaveCount(0);
  });

  test("Only favorites", async ({ page }) => {
    await createProgram({ name: "ratespiel" });
    await createProgram({ name: "test", favorite: false });

    await page.goto("/");

    await expect(programCards(page).getByRole("heading")).toHaveText(["ratespiel"]);
  });

  test("No programs yet", async ({ page }) => {
    await createProgram({ name: "test", favorite: false });

    await page.goto("/");

    await expect(page.getByRole("heading", { name: "No programs yet" })).toBeVisible();
    await expect(page.getByText("once they are marked as favorite on the Spectrum")).toBeVisible();
    await expect(page.getByRole("main").getByRole("link", { name: "Settings > Devices" })).toHaveAttribute(
      "href",
      "/settings/devices",
    );
  });

  test("says when the programs cannot be loaded", async ({ page, context }) => {
    await signOut(context);

    await page.goto("/");

    // Shown once the retries are used up, about seven seconds.
    await expect(page.getByRole("alert")).toContainText("Could not load the programs", { timeout: 15_000 });
  });
});

test.describe("on a phone", () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test("the longest name fits", async ({ page }) => {
    const name = "donaudampfschifffahrt".repeat(5).slice(0, 100);
    await createProgram({ name });

    await page.goto("/");

    await expect(programCards(page).getByRole("heading", { name })).toBeVisible();
    await expectNoSidewaysScrolling(page);
  });
});

test.describe("header", () => {
  test("shows who is signed in and leads to the settings", async ({ page }) => {
    await page.goto("/");

    await page.getByRole("banner").getByRole("button", { name: "Profile menu" }).click();

    const menu = page.getByRole("menu");
    await expect(menu).toContainText("Test User");
    await menu.getByRole("menuitem", { name: "Settings" }).click();

    await expect(page).toHaveURL("/settings/devices");
    await expect(page.getByRole("heading", { name: "Settings", level: 1 })).toBeVisible();
  });

  test("the app's name leads to the list from an unknown address", async ({ page }) => {
    await page.goto("/no-such-page");
    await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();

    await page.getByRole("banner").getByRole("link", { name: "Program Tracker" }).click();

    await expect(page).toHaveURL("/");
    await expect(page.getByRole("heading", { name: "Programs", level: 1 })).toBeVisible();
  });
});
