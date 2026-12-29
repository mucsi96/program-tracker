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

/** The color in the middle of a canvas or a loaded image as `[red, green, blue]`, else `null`. Use it with `expect.poll`. */
export async function screenColor(image: Locator): Promise<number[] | null> {
  return image.evaluate((element) => {
    const image = element as HTMLImageElement | HTMLCanvasElement;
    const [width, height] =
      image instanceof HTMLCanvasElement ? [image.width, image.height] : [image.naturalWidth, image.naturalHeight];
    if (width === 0 || (image instanceof HTMLImageElement && !image.complete)) return null;
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d")!;
    context.drawImage(image, 0, 0);
    return [...context.getImageData(width / 2, height / 2, 1, 1).data.slice(0, 3)];
  });
}
