import { describe, expect, test } from "vitest";
import { getAccessToken } from "../auth.ts";
import { createAssignment, getAssignments } from "../db.ts";
import { pod } from "../pod.ts";

const KB = 1024;

/** Sends a request as the app does, with the given access token. */
async function request(token: string, method: string, path: string, body?: unknown) {
  const response = await fetch(`${pod.baseUrl}${path}`, {
    method,
    headers: {
      authorization: `Bearer ${token}`,
      "content-type": "application/json",
      "sec-fetch-site": "same-origin",
      "sec-fetch-mode": "cors",
      "sec-fetch-dest": "empty",
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return { status: response.status, body: await response.json() };
}

const send = async (assignment: unknown) =>
  request(await getAccessToken(), "POST", "/api/assignments", assignment);

test("Role is missing", async () => {
  const token = await getAccessToken("no-manage-role-e2e");
  const { id } = await createAssignment({ title: "Summe" });
  const forbidden = { status: 403, body: { error: "Forbidden" } };

  expect(await request(token, "GET", "/api/assignments")).toEqual(forbidden);
  expect(await request(token, "GET", `/api/assignments/${id}`)).toEqual(forbidden);
  expect(await request(token, "POST", "/api/assignments", { title: "Zahlen raten", text: "Los!" })).toEqual(
    forbidden,
  );
  expect(await request(token, "PUT", `/api/assignments/${id}`, { title: "Zahlen raten", text: "Los!" })).toEqual(
    forbidden,
  );
  expect(await request(token, "DELETE", `/api/assignments/${id}`)).toEqual(forbidden);
  expect((await getAssignments()).map(({ title }) => title)).toEqual(["Summe"]);
});

// The app offers changing only for an assignment it could load.
test("changing an unknown assignment does not create it", async () => {
  const path = "/api/assignments/00000000-0000-4000-8000-000000000000";

  expect(await request(await getAccessToken(), "PUT", path, { title: "Summe", text: "Los!" })).toEqual({
    status: 404,
    body: { error: "Not found" },
  });
  expect(await getAssignments()).toEqual([]);
});

describe("Too long", () => {
  test.each([
    ["a title over 100 characters", { title: "ä".repeat(101), text: "Los!" }, "The title is over 100 characters"],
    ["a text over 100 KB", { title: "Summe", text: "x".repeat(100 * KB + 1) }, "The text is over 100 KB"],
  ])("%s", async (_, assignment, error) => {
    expect(await send(assignment)).toEqual({ status: 400, body: { error } });
    expect(await getAssignments()).toEqual([]);
  });

  test("everything at its limit is accepted", async () => {
    const largest = { title: "ä".repeat(100), text: "x".repeat(100 * KB) };

    expect((await send(largest)).status).toBe(201);

    expect(await getAssignments()).toEqual([largest]);
  });
});

// The app checks for missing fields before it sends them, and nobody types a null character.
test.each([
  ["a blank title", { title: "  ", text: "Los!" }, "The title is empty"],
  ["a blank text", { title: "Summe", text: " \n" }, "The text is empty"],
  ["no title", { text: "Los!" }, "The title is empty"],
  ["a title PostgreSQL cannot store", { title: "Sum\0me", text: "Los!" }, "The title contains a null character"],
  ["a text PostgreSQL cannot store", { title: "Summe", text: "Los\0" }, "The text contains a null character"],
])("the server refuses %s", async (_, assignment, error) => {
  expect(await send(assignment)).toEqual({ status: 400, body: { error } });
  expect(await getAssignments()).toEqual([]);
});
