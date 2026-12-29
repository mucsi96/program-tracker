import type { Page } from "@playwright/test";
import { screenColor, textLines } from "../app.ts";
import { createDeviceToken, createProgram } from "../db.ts";
import { saveProgram, submitProgram } from "../device.ts";
import { expect, test } from "../fixtures.ts";
import { colors, screenshot } from "../screenshot.ts";

const programCards = (page: Page) => page.getByRole("list", { name: "Programs" }).getByRole("article");
const listing = (page: Page) => page.getByRole("region", { name: "Listing" }).getByRole("code");
const versions = (page: Page) => page.getByRole("navigation", { name: "Versions" }).getByRole("link");
const screen = (page: Page) => page.getByRole("main").getByRole("img", { name: "Screen of ratespiel" });
const devices = (page: Page) => page.getByRole("list", { name: "Devices" }).getByRole("listitem");

test("First submission", async ({ page }) => {
  const { token } = await createDeviceToken({ name: "ZX Spectrum" });
  // Spaces, block graphics and the launcher's escapes have to survive.
  const text = '10 REM  ratespiel\n20 PRINT "  ▛▜ <b>&amp;"; \\{16}\n30   GO TO 20\n';

  expect(await submitProgram(token, { name: "ratespiel", listing: text })).toMatchObject({
    status: 201,
    body: { name: "ratespiel", version: 1 },
  });

  await page.goto("/");
  await expect
    .poll(() => textLines(programCards(page)))
    .toEqual([["No screenshot", "ratespiel", "Sinclair BASIC · 1 version", "today"]]);
  await page.getByRole("link", { name: "ratespiel" }).click();
  await expect.poll(async () => (await listing(page).allTextContents()).join()).toBe(text);
});

test("sending a program marks it as favorite", async ({ page }) => {
  const { token } = await createDeviceToken({ name: "ZX Spectrum" });
  await createProgram({ name: "summe", favorite: false });

  await submitProgram(token, { name: "summe" });

  await page.goto("/");
  await expect(programCards(page).getByRole("heading")).toHaveText(["summe"]);
});

test("Saved after marking", async ({ page }) => {
  const { token } = await createDeviceToken({ name: "ZX Spectrum" });
  const { id } = await createProgram({ name: "ratespiel", versions: [{ listing: "10 REM eins" }] });

  await saveProgram(token, { name: "ratespiel", listing: "10 REM zwei" });

  await page.goto(`/programs/${id}`);
  await expect(versions(page)).toHaveText([/^Version 2/, /^Version 1/]);
  await expect(listing(page)).toHaveText("10 REM zwei");
});

test("Changed program", async ({ page }) => {
  await page.clock.setFixedTime("2026-12-27T12:00:00+01:00");
  const { token } = await createDeviceToken({ name: "ZX Spectrum" });
  const { id } = await createProgram({
    name: "ratespiel",
    versions: [{ listing: "10 REM eins", submittedAt: "2026-12-12T10:00:00+01:00" }],
  });

  expect(await submitProgram(token, { name: "ratespiel", listing: "10 REM zwei" })).toMatchObject({
    status: 201,
    body: { name: "ratespiel", version: 2 },
  });

  await page.goto(`/programs/${id}`);
  await expect(versions(page)).toHaveText([/^Version 2/, "Version 1 2 weeks ago"]);
  await expect(listing(page)).toHaveText("10 REM zwei");
  await versions(page).last().click();
  await expect(listing(page)).toHaveText("10 REM eins");
});

test("names are compared exactly, after trimming", async ({ page }) => {
  const { token } = await createDeviceToken({ name: "ZX Spectrum" });
  await submitProgram(token, { name: "summe", listing: "10 REM eins" });

  await submitProgram(token, { name: "  summe ", listing: "10 REM zwei" });
  await submitProgram(token, { name: "Summe", listing: "10 REM drei" });

  await page.goto("/");
  await expect
    .poll(() => textLines(programCards(page)))
    .toEqual([
      ["No screenshot", "Summe", "Sinclair BASIC · 1 version", "today"],
      ["No screenshot", "summe", "Sinclair BASIC · 2 versions", "today"],
    ]);
});

test("Same listing twice", async ({ page }) => {
  await page.clock.setFixedTime("2026-12-27T12:00:00+01:00");
  const { token } = await createDeviceToken({ name: "ZX Spectrum" });
  await createProgram({
    name: "ratespiel",
    versions: [{ listing: "10 REM eins", submittedAt: "2026-12-26T10:00:00+01:00" }],
  });

  expect(await submitProgram(token, { name: "ratespiel", listing: "10 REM eins" })).toMatchObject({
    status: 200,
    body: { name: "ratespiel", version: 1 },
  });

  await page.goto("/");
  await expect
    .poll(() => textLines(programCards(page)))
    .toEqual([["No screenshot", "ratespiel", "Sinclair BASIC · 1 version", "yesterday"]]);
});

test("Screenshot added later", async ({ page }) => {
  const { token } = await createDeviceToken({ name: "ZX Spectrum" });
  const listing = "10 REM eins";
  const { id } = await createProgram({ name: "ratespiel", versions: [{ listing }] });
  await page.goto(`/programs/${id}`);
  await expect(page.getByText("No screenshot")).toBeVisible();

  const answer = await submitProgram(token, { name: "ratespiel", listing, screenshot: screenshot("blue") });

  expect(answer).toMatchObject({ status: 200, body: { name: "ratespiel", version: 1 } });
  await page.reload();
  await expect.poll(() => screenColor(screen(page))).toEqual(colors.blue);
  await expect(versions(page)).toHaveCount(1);
});

test("Missing screenshot keeps the stored one", async ({ page }) => {
  const { token } = await createDeviceToken({ name: "ZX Spectrum" });
  const listing = "10 REM eins";
  const { id } = await createProgram({
    name: "ratespiel",
    versions: [{ listing, screenshot: screenshot("blue") }],
  });

  expect((await submitProgram(token, { name: "ratespiel", listing })).status).toBe(200);

  await page.goto(`/programs/${id}`);
  await expect.poll(() => screenColor(screen(page))).toEqual(colors.blue);
});

test("a new screenshot replaces that of the latest version only", async ({ page }) => {
  const { token } = await createDeviceToken({ name: "ZX Spectrum" });
  const listing = "10 REM zwei";
  const { id } = await createProgram({
    name: "ratespiel",
    versions: [{ listing: "10 REM eins", screenshot: screenshot("red") }, { listing, screenshot: screenshot("red") }],
  });

  await submitProgram(token, { name: "ratespiel", listing, screenshot: screenshot("blue") });

  await page.goto(`/programs/${id}`);
  await expect.poll(() => screenColor(screen(page))).toEqual(colors.blue);
  await versions(page).last().click();
  await expect.poll(() => screenColor(screen(page))).toEqual(colors.red);
});

test("Revoked token is refused", async ({ page }) => {
  const { token } = await createDeviceToken({ name: "ZX Spectrum" });
  await submitProgram(token, { name: "ratespiel" });
  await page.goto("/settings/devices");

  await page.getByRole("button", { name: "Revoke ZX Spectrum" }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Revoke token" }).click();
  await expect(page.getByRole("heading", { name: "No devices yet" })).toBeVisible();

  expect((await submitProgram(token, { name: "summe" })).status).toBe(401);
  await page.goto("/");
  await expect(programCards(page).getByRole("heading")).toHaveText(["ratespiel"]);
});

test("Last use is shown", async ({ page }) => {
  const { token } = await createDeviceToken({ name: "ZX Spectrum", createdAt: "2026-12-20T10:00:00+01:00" });
  await createDeviceToken({ name: "Raspberry Pi 4", createdAt: "2026-11-02T09:15:00+01:00" });

  await submitProgram(token, { name: "ratespiel" });

  await page.goto("/settings/devices");
  await expect
    .poll(() => textLines(devices(page)))
    .toEqual([
      [
        "ZX Spectrum",
        "Created",
        "20 Dec 2026, 10:00",
        "Last used",
        expect.stringMatching(/^\d+ \w+ \d{4}, \d\d:\d\d$/),
        "Revoke",
      ],
      ["Raspberry Pi 4", "Created", "2 Nov 2026, 09:15", "Last used", "Never", "Revoke"],
    ]);
});
