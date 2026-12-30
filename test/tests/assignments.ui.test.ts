import type { Page } from "@playwright/test";
import { expectNoSidewaysScrolling, textLines } from "../app.ts";
import { signOut } from "../auth.ts";
import { createAssignment, getAssignments } from "../db.ts";
import { expect, test } from "../fixtures.ts";

const assignments = (page: Page) => page.getByRole("list", { name: "Assignments" }).getByRole("listitem");
const titleField = (page: Page) => page.getByRole("textbox", { name: "Title" });
const textField = (page: Page) => page.getByRole("textbox", { name: "Text" });
const sendButton = (page: Page) => page.getByRole("button", { name: "Send" });
const saveButton = (page: Page) => page.getByRole("button", { name: "Save" });
const preview = (page: Page) => page.getByRole("region", { name: "Preview" });

/** A heading, a list, a table and a program, as the worksheets have them. */
const worksheet = `# Zahlen raten

Der Computer denkt sich **eine Zahl**.

- Rate sie.
- Zähle die Versuche.

| Befehl | Bedeutung |
| ------ | --------- |
| INPUT  | fragt     |

\`\`\`
10 LET z=INT (RND*10)
20   PRINT "  Rate!"
\`\`\`
`;

test.describe("write", () => {
  test("Send", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Assignments" }).click();
    await page.getByRole("link", { name: "New assignment" }).click();
    await expect(page).toHaveURL("/assignments/new");

    await titleField(page).fill("  Zahlen raten ");
    await textField(page).fill(worksheet);
    await sendButton(page).click();

    await expect(page).toHaveURL("/assignments");
    await expect.poll(() => textLines(assignments(page))).toEqual([["Zahlen raten", "today"]]);
    expect(await getAssignments()).toEqual([{ title: "Zahlen raten", text: worksheet }]);
  });

  test("Preview", async ({ page }) => {
    await page.goto("/assignments/new");
    await expect(preview(page)).toContainText("Nothing to preview yet");

    await textField(page).fill(worksheet);

    await expect(preview(page).getByRole("heading", { name: "Zahlen raten" })).toBeVisible();
    await expect(preview(page).getByRole("listitem")).toHaveText(["Rate sie.", "Zähle die Versuche."]);
    await expect(preview(page).getByRole("strong")).toHaveText("eine Zahl");
    await expect(preview(page).getByRole("cell")).toHaveText(["INPUT", "fragt"]);
    // Compared exactly, because the program's spaces have to survive.
    await expect
      .poll(() => preview(page).getByRole("code").allTextContents())
      .toEqual(['10 LET z=INT (RND*10)\n20   PRINT "  Rate!"\n']);
  });

  test("Title or text is missing", async ({ page }) => {
    await page.goto("/assignments/new");
    await textField(page).fill("  \n");

    await sendButton(page).click();

    await expect(titleField(page)).toHaveAccessibleErrorMessage("Enter a title.");
    await expect(titleField(page)).toBeFocused();
    await expect(textField(page)).toHaveAccessibleErrorMessage("Enter a text.");

    await titleField(page).fill("Zahlen raten");
    await expect(titleField(page)).toHaveAttribute("aria-invalid", "false");
    await sendButton(page).click();

    await expect(textField(page)).toBeFocused();
    await expect(page).toHaveURL("/assignments/new");
    expect(await getAssignments()).toEqual([]);
  });

  test("Too long: says why and keeps what was written", async ({ page }) => {
    const title = "Zahlen raten ".repeat(8).trim();
    await page.goto("/assignments/new");
    await titleField(page).fill(title);
    await textField(page).fill("Los!");

    await sendButton(page).click();

    await expect(page.getByRole("alert")).toContainText("The title is over 100 characters");
    await expect(titleField(page)).toHaveValue(title);
    await expect(textField(page)).toHaveValue("Los!");
  });

  test("says when sending fails", async ({ page, context }) => {
    await page.goto("/assignments/new");
    await titleField(page).fill("Zahlen raten");
    await textField(page).fill("Los!");
    await signOut(context);

    await sendButton(page).click();

    await expect(page.getByRole("alert")).toContainText("Could not send the assignment");
    await expect(page.getByRole("alert")).toContainText("Try again.");
    await expect(textField(page)).toHaveValue("Los!");
  });
});

test.describe("list", () => {
  test("Newest first", async ({ page }) => {
    await page.clock.setFixedTime("2026-12-27T12:00:00+01:00");
    await createAssignment({ title: "Zahlen raten", sentAt: "2026-12-27T09:00:00+01:00" });
    await createAssignment({ title: "Summe", sentAt: "2026-12-21T10:00:00+01:00" });

    await page.goto("/assignments");

    await expect
      .poll(() => textLines(assignments(page)))
      .toEqual([
        ["Zahlen raten", "today"],
        ["Summe", "6 days ago"],
      ]);
  });

  test("No assignments yet", async ({ page }) => {
    await page.goto("/assignments");

    await expect(page.getByRole("heading", { name: "No assignments yet" })).toBeVisible();
    await page.getByRole("link", { name: "Write one" }).click();

    await expect(page.getByRole("heading", { name: "New assignment", level: 1 })).toBeVisible();
  });

  test("says when the assignments cannot be loaded", async ({ page, context }) => {
    await signOut(context);

    await page.goto("/assignments");

    // Shown once the retries are used up, about seven seconds.
    await expect(page.getByRole("alert")).toContainText("Could not load the assignments", { timeout: 15_000 });
  });
});

test.describe("read", () => {
  test("shows the formatted text at its own address", async ({ page }) => {
    await page.clock.setFixedTime("2026-12-27T12:00:00+01:00");
    await createAssignment({ title: "Summe", text: "## Aufgabe\n\nRechne.", sentAt: "2026-12-21T10:00:00+01:00" });
    await page.goto("/assignments");

    await page.getByRole("link", { name: "Summe" }).click();

    await expect(page).toHaveURL(/\/assignments\/[\w-]{36}$/);
    await page.reload();
    await expect(page.getByRole("heading", { name: "Summe", level: 1 })).toBeVisible();
    await expect(page.getByRole("main")).toContainText("Sent 6 days ago");
    await expect(page.getByRole("heading", { name: "Aufgabe" })).toBeVisible();
    await expect(page.getByText("Rechne.", { exact: true })).toBeVisible();
  });

  for (const [kind, id] of [
    ["an unused ID", "00000000-0000-4000-8000-000000000000"],
    ["something else than an ID", "zahlen-raten"],
  ]) {
    test(`Unknown assignment: ${kind}`, async ({ page }) => {
      await page.goto(`/assignments/${id}`);

      await expect(page.getByRole("heading", { name: "Assignment not found" })).toBeVisible();
      await page.getByRole("link", { name: "Go to the assignments" }).click();

      await expect(page).toHaveURL("/assignments");
    });
  }

  test("Picture address", async ({ page, context }) => {
    const outside: string[] = [];
    await context.route("https://pictures.example/**", (route) => {
      outside.push(route.request().url());
      return route.abort();
    });
    const { id } = await createAssignment({
      title: "Bild",
      text: [
        "![Ein Flussdiagramm](https://pictures.example/a.png)",
        '<script src="https://pictures.example/a.js">document.title = "Ausgetrickst"</script>',
        '<img src="https://pictures.example/b.png">',
        "Ende.",
      ].join("\n\n"),
    });

    await page.goto(`/assignments/${id}`);

    const main = page.getByRole("main");
    await expect(main).toContainText("Ein Flussdiagramm");
    await expect(main).toContainText('<script src="https://pictures.example/a.js">');
    await expect(main).toContainText('<img src="https://pictures.example/b.png">');
    await expect(main).toContainText("Ende.");
    await expect(main.getByRole("img")).toHaveCount(0);
    await expect(page).toHaveTitle("Program Tracker");
    await page.waitForLoadState("networkidle");
    expect(outside).toEqual([]);
  });
});

test.describe("change", () => {
  test("Correct a mistake", async ({ page }) => {
    await page.clock.setFixedTime("2026-12-27T12:00:00+01:00");
    await createAssignment({ title: "Zahlen raten", text: "Rate eine Zal.", sentAt: "2026-12-26T09:00:00+01:00" });
    await createAssignment({ title: "Summe", text: "Rechne.", sentAt: "2026-12-21T10:00:00+01:00" });
    await page.goto("/assignments");
    await page.getByRole("link", { name: "Zahlen raten" }).click();
    await page.getByRole("link", { name: "Edit" }).click();
    await expect(page).toHaveURL(/\/assignments\/[\w-]{36}\/edit$/);
    await expect(titleField(page)).toHaveValue("Zahlen raten");
    await expect(textField(page)).toHaveValue("Rate eine Zal.");

    await textField(page).fill("Rate eine **Zahl**.");
    await expect(preview(page).getByRole("strong")).toHaveText("Zahl");
    await saveButton(page).click();

    await expect(page).toHaveURL(/\/assignments\/[\w-]{36}$/);
    await expect(page.getByRole("main")).toContainText("Rate eine Zahl.");
    await expect(page.getByRole("main")).toContainText("Sent yesterday");
    await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Assignments" }).click();
    await expect
      .poll(() => textLines(assignments(page)))
      .toEqual([
        ["Zahlen raten", "yesterday"],
        ["Summe", "6 days ago"],
      ]);
    expect(await getAssignments()).toEqual([
      { title: "Summe", text: "Rechne." },
      { title: "Zahlen raten", text: "Rate eine **Zahl**." },
    ]);
  });

  test("says why it cannot be saved and keeps what was written", async ({ page, context }) => {
    const { id } = await createAssignment({ title: "Summe", text: "Rechne." });
    const title = "Zahlen raten ".repeat(8).trim();
    await page.goto(`/assignments/${id}/edit`);
    await titleField(page).fill(title);

    await saveButton(page).click();

    await expect(page.getByRole("alert")).toContainText("Could not save the assignment");
    await expect(page.getByRole("alert")).toContainText("The title is over 100 characters");
    await expect(titleField(page)).toHaveValue(title);

    await titleField(page).fill("Zahlen raten");
    await signOut(context);
    await saveButton(page).click();

    await expect(page.getByRole("alert")).toContainText("Try again.");
    await expect(titleField(page)).toHaveValue("Zahlen raten");
    expect(await getAssignments()).toEqual([{ title: "Summe", text: "Rechne." }]);
  });

  test("Unknown assignment", async ({ page }) => {
    await page.goto("/assignments/00000000-0000-4000-8000-000000000000/edit");

    await expect(page.getByRole("heading", { name: "Assignment not found" })).toBeVisible();
  });
});

test.describe("delete", () => {
  const confirmation = (page: Page) => page.getByRole("alertdialog", { name: "Delete Zahlen raten?" });

  test("Delete", async ({ page }) => {
    await createAssignment({ title: "Summe" });
    const { id } = await createAssignment({ title: "Zahlen raten" });
    await page.goto(`/assignments/${id}`);

    await page.getByRole("button", { name: "Delete" }).click();
    await confirmation(page).getByRole("button", { name: "Cancel" }).click();

    await expect(confirmation(page)).toBeHidden();
    expect((await getAssignments()).map(({ title }) => title)).toEqual(["Summe", "Zahlen raten"]);

    await page.getByRole("button", { name: "Delete" }).click();
    await confirmation(page).getByRole("button", { name: "Delete assignment" }).click();

    await expect(page).toHaveURL("/assignments");
    await expect(assignments(page).getByRole("link")).toHaveText(["Summe"]);
    expect((await getAssignments()).map(({ title }) => title)).toEqual(["Summe"]);

    await page.goBack();
    await expect(page.getByRole("heading", { name: "Assignment not found" })).toBeVisible();
  });

  test("says when deleting fails", async ({ page, context }) => {
    const { id } = await createAssignment({ title: "Zahlen raten" });
    await page.goto(`/assignments/${id}`);
    await page.getByRole("button", { name: "Delete" }).click();
    await signOut(context);

    await confirmation(page).getByRole("button", { name: "Delete assignment" }).click();

    await expect(confirmation(page).getByRole("alert")).toContainText("Could not delete the assignment");
  });
});

test("the navigation marks where the owner is", async ({ page }) => {
  const { id } = await createAssignment({ title: "Summe" });
  const link = (name: string) => page.getByRole("navigation", { name: "Main" }).getByRole("link", { name });

  await page.goto(`/assignments/${id}`);
  await expect(link("Assignments")).toHaveAttribute("aria-current", "true");
  await expect(link("Programs")).not.toHaveAttribute("aria-current");

  await link("Programs").click();

  await expect(page).toHaveURL("/");
  await expect(link("Programs")).toHaveAttribute("aria-current", "true");
  await expect(link("Assignments")).not.toHaveAttribute("aria-current");
});

test.describe("on a phone", () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test("the longest title and wide content fit", async ({ page }) => {
    const title = "donaudampfschifffahrt".repeat(5).slice(0, 100);
    const text = `${title}\n\n\`\`\`\n10 PRINT "${title}"\n\`\`\`\n\n| ${title} | ${title} |\n| --- | --- |\n| 1 | 2 |`;
    const { id } = await createAssignment({ title, text });

    await page.goto("/assignments");
    await expect(page.getByRole("link", { name: title })).toBeVisible();
    await expectNoSidewaysScrolling(page);

    await page.goto(`/assignments/${id}`);
    await expect(page.getByRole("heading", { name: title })).toBeVisible();
    await expectNoSidewaysScrolling(page);

    await page.getByRole("button", { name: "Delete" }).click();
    await expect(
      page.getByRole("alertdialog").getByRole("button", { name: "Delete assignment" }),
    ).toBeInViewport({ ratio: 1 });

    await page.goto(`/assignments/${id}/edit`);
    await expect(preview(page).getByRole("table")).toBeVisible();
    await expectNoSidewaysScrolling(page);
  });
});
