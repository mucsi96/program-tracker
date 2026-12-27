// Reads what the app shows, beyond what Playwright's assertions cover.
import { expect, type Locator, type Page } from "@playwright/test";

/** The visible text of each element, as its non-empty lines. Use it with `expect.poll`. */
export async function textLines(elements: Locator): Promise<string[][]> {
  return (await elements.allInnerTexts()).map((text) =>
    text
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean),
  );
}

/** Checks that the page fits its viewport's width, so it doesn't scroll sideways. */
export async function expectNoSidewaysScrolling(page: Page): Promise<void> {
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth))
    .toBeLessThanOrEqual(0);
}
