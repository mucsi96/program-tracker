import { expect, test } from "vitest";
import { getAccessToken } from "../auth.ts";
import { createDeviceToken, getDeviceTokens } from "../db.ts";
import { pod } from "../pod.ts";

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

test("managing device tokens needs the manageDevices role", async () => {
  const token = await getAccessToken("no-manage-role-e2e");
  const { id } = await createDeviceToken({ name: "ZX Spectrum" });
  const forbidden = { status: 403, body: { error: "Forbidden" } };

  expect(await request(token, "GET", "/api/device-tokens")).toEqual(forbidden);
  expect(await request(token, "POST", "/api/device-tokens", { name: "Raspberry Pi 4" })).toEqual(forbidden);
  expect(await request(token, "DELETE", `/api/device-tokens/${id}`)).toEqual(forbidden);
  expect((await getDeviceTokens()).map(({ name }) => name)).toEqual(["ZX Spectrum"]);
});

// The list shows neither, so only the response tells.
test("the list carries no token and no hash", async () => {
  const { id } = await createDeviceToken({ name: "ZX Spectrum", createdAt: "2026-12-20T09:00:00Z" });

  expect(await request(await getAccessToken(), "GET", "/api/device-tokens")).toEqual({
    status: 200,
    body: [{ id, name: "ZX Spectrum", createdAt: "2026-12-20T09:00:00Z", lastUsedAt: null }],
  });
});

// The app checks the name before it sends it.
test.each([
  ["a blank name", { name: "  " }],
  ["no name", {}],
])("the server refuses %s", async (_, body) => {
  expect(await request(await getAccessToken(), "POST", "/api/device-tokens", body)).toEqual({
    status: 400,
    body: { error: "Bad request" },
  });
  expect(await getDeviceTokens()).toEqual([]);
});
