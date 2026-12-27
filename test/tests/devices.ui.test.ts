import { createHash } from "node:crypto";
import type { Page } from "@playwright/test";
import { expectNoSidewaysScrolling, textLines } from "../app.ts";
import { signOut } from "../auth.ts";
import { createDeviceToken, createProgram, getDeviceTokens } from "../db.ts";
import { expect, test } from "../fixtures.ts";

const devices = (page: Page) => page.getByRole("list", { name: "Devices" }).getByRole("listitem");
const nameField = (page: Page) => page.getByRole("textbox", { name: "Name" });
const createButton = (page: Page) => page.getByRole("button", { name: "Create token" });
const createdDialog = (page: Page) => page.getByRole("dialog", { name: "Token created" });

/** Creates a token in the web app and returns it from the dialog, which stays open. */
async function createToken(page: Page, name: string): Promise<string> {
  await nameField(page).fill(name);
  await createButton(page).click();
  const token = createdDialog(page).getByRole("textbox", { name: "Token" });
  // 32 bytes, base64url.
  await expect(token).toHaveValue(/^[\w-]{43}$/);
  return token.inputValue();
}

test.describe("devices", () => {
  test("Token is shown once", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/settings/devices");
    await expect(page.getByRole("heading", { name: "No devices yet" })).toBeVisible();

    const token = await createToken(page, "  ZX Spectrum ");
    await createdDialog(page).getByRole("button", { name: "Copy token" }).click();

    await expect(createdDialog(page).getByRole("status")).toHaveText("Copied");
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(token);

    await createdDialog(page).getByRole("button", { name: "Done" }).click();

    await expect(createdDialog(page)).toBeHidden();
    await expect(devices(page).getByRole("heading")).toHaveText(["ZX Spectrum"]);
    await expect(nameField(page)).toHaveValue("");
    await expect(page.getByRole("textbox", { name: "Token" })).toHaveCount(0);

    await page.reload();

    await expect(devices(page).getByRole("heading")).toHaveText(["ZX Spectrum"]);
    await expect(createdDialog(page)).toHaveCount(0);
  });

  test("a click beside the dialog does not lose the token", async ({ page }) => {
    await page.goto("/settings/devices");
    const token = await createToken(page, "ZX Spectrum");

    await page.mouse.click(5, 5);
    // Copying still works, so the dialog is not on its way out.
    await createdDialog(page).getByRole("button", { name: "Copy token" }).click();

    await expect(createdDialog(page).getByRole("textbox", { name: "Token" })).toHaveValue(token);
  });

  test("Database holds no token", async ({ page }) => {
    await page.goto("/settings/devices");

    const token = await createToken(page, "ZX Spectrum");

    expect(await getDeviceTokens()).toEqual([
      {
        name: "ZX Spectrum",
        token_hash: `\\x${createHash("sha256").update(token).digest("hex")}`,
        last_used_at: null,
      },
    ]);
  });

  test("Name is required", async ({ page }) => {
    await page.goto("/settings/devices");
    await nameField(page).fill("   ");

    await createButton(page).click();

    await expect(nameField(page)).toHaveAccessibleErrorMessage("Enter a name for the device.");
    await expect(nameField(page)).toBeFocused();
    await expect(createdDialog(page)).toHaveCount(0);
    expect(await getDeviceTokens()).toEqual([]);
  });

  test("lists the newest first with creation time and last use", async ({ page }) => {
    await createDeviceToken({
      name: "Raspberry Pi 4",
      createdAt: "2026-11-02T09:15:00+01:00",
      lastUsedAt: "2026-12-26T18:05:00+01:00",
    });
    await createDeviceToken({ name: "ZX Spectrum", createdAt: "2026-12-20T10:00:00+01:00" });

    await page.goto("/settings/devices");

    await expect
      .poll(() => textLines(devices(page)))
      .toEqual([
        ["ZX Spectrum", "Created", "20 Dec 2026, 10:00", "Last used", "Never", "Revoke"],
        ["Raspberry Pi 4", "Created", "2 Nov 2026, 09:15", "Last used", "26 Dec 2026, 18:05", "Revoke"],
      ]);
  });

  test("revokes a token after confirming and keeps the programs", async ({ page }) => {
    await createProgram({ name: "ratespiel" });
    await createDeviceToken({ name: "Raspberry Pi 4" });
    await createDeviceToken({ name: "ZX Spectrum" });
    await page.goto("/settings/devices");
    const confirmation = page.getByRole("alertdialog", { name: "Revoke ZX Spectrum?" });

    await page.getByRole("button", { name: "Revoke ZX Spectrum" }).click();
    await confirmation.getByRole("button", { name: "Cancel" }).click();

    await expect(confirmation).toBeHidden();
    await expect(devices(page)).toHaveCount(2);

    await page.getByRole("button", { name: "Revoke ZX Spectrum" }).click();
    await confirmation.getByRole("button", { name: "Revoke token" }).click();

    await expect(confirmation).toBeHidden();
    await expect(devices(page).getByRole("heading")).toHaveText(["Raspberry Pi 4"]);
    expect((await getDeviceTokens()).map(({ name }) => name)).toEqual(["Raspberry Pi 4"]);

    await page.getByRole("banner").getByRole("link", { name: "Program Tracker" }).click();
    await expect(page.getByRole("article", { name: "ratespiel" })).toBeVisible();
  });

  test("says when creating or revoking fails", async ({ page, context }) => {
    await createDeviceToken({ name: "ZX Spectrum" });
    await page.goto("/settings/devices");
    await expect(devices(page)).toHaveCount(1);
    await signOut(context);

    await nameField(page).fill("Raspberry Pi 4");
    await createButton(page).click();

    await expect(page.getByRole("alert")).toContainText("Could not create the token");
    await expect(nameField(page)).toHaveValue("Raspberry Pi 4");

    await page.getByRole("button", { name: "Revoke ZX Spectrum" }).click();
    const confirmation = page.getByRole("alertdialog");
    await confirmation.getByRole("button", { name: "Revoke token" }).click();

    await expect(confirmation.getByRole("alert")).toContainText("Could not revoke the token");
  });

  test("says when the devices cannot be loaded", async ({ page, context }) => {
    await signOut(context);

    await page.goto("/settings/devices");

    // Shown once the retries are used up, about seven seconds.
    await expect(page.getByRole("alert")).toContainText("Could not load the devices", { timeout: 15_000 });
  });
});

test.describe("on a phone", () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test("a long name and the created token fit", async ({ page }) => {
    const name = "donaudampfschifffahrt".repeat(5);
    await page.goto("/settings/devices");

    await createToken(page, name);
    await expect(createdDialog(page).getByRole("button", { name: "Copy token" })).toBeInViewport({ ratio: 1 });
    await createdDialog(page).getByRole("button", { name: "Done" }).click();

    await expect(devices(page).getByRole("heading", { name })).toBeVisible();
    await expectNoSidewaysScrolling(page);

    await page.getByRole("button", { name: `Revoke ${name}` }).click();
    await expect(page.getByRole("alertdialog").getByRole("button", { name: "Revoke token" })).toBeInViewport({
      ratio: 1,
    });
  });
});
