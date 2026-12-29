import { generateKeyPairSync, sign } from "node:crypto";
import { beforeAll, describe, expect, test } from "vitest";
import { getAccessToken } from "../auth.ts";
import { createProgram } from "../db.ts";
import { pod } from "../pod.ts";
import { screenshot } from "../screenshot.ts";
import { tape } from "../tape.ts";

let token: string;

beforeAll(async () => {
  token = await getAccessToken();
});

/** Requests the programs as the app does, unless the given headers say otherwise. */
async function getPrograms({
  path = "/api/programs",
  authorization = `Bearer ${token}`,
  site = "same-origin",
}: { path?: string; authorization?: string | null; site?: string | null } = {}) {
  const response = await fetch(`${pod.baseUrl}${path}`, {
    headers: {
      ...(authorization === null ? {} : { authorization }),
      // Only all three count as Fetch Metadata, and Node sends only the mode itself.
      ...(site === null
        ? {}
        : { "sec-fetch-site": site, "sec-fetch-mode": "cors", "sec-fetch-dest": "empty" }),
    },
  });
  return {
    status: response.status,
    challenge: response.headers.get("www-authenticate"),
    body: await response.text(),
  };
}

const unauthorized = { status: 401, challenge: "Bearer", body: JSON.stringify({ error: "Unauthorized" }) };

const encode = (value: unknown) => Buffer.from(JSON.stringify(value)).toString("base64url");
const decode = (part: string) => JSON.parse(Buffer.from(part, "base64url").toString());

// The gateway adds a valid token to every request of the app, so only the API
// shows that the server checks it.
describe("sign-in", () => {
  test("accepts the owner's token", async () => {
    expect(await getPrograms()).toEqual({ status: 200, challenge: null, body: "[]" });
  });

  test.each([
    ["no token", null],
    ["another scheme", "Basic dXNlcjpwYXNzd29yZA=="],
    ["an empty token", "Bearer"],
    ["a token that is not a JWT", "Bearer cTX2xn5u3Wq1y0bFq9Jx4Yh3mZp0aLkR8sV7dE6wGc4"],
  ])("rejects %s", async (_, authorization) => {
    expect(await getPrograms({ authorization })).toEqual(unauthorized);
  });

  test("rejects a token whose claims were changed", async () => {
    const [header, payload, signature] = token.split(".");
    const changed = encode({ ...decode(payload), sub: "someone-else" });

    expect(await getPrograms({ authorization: `Bearer ${header}.${changed}.${signature}` })).toEqual(unauthorized);
  });

  test("rejects a token naming a signing key the issuer never published", async () => {
    const [header, payload, signature] = token.split(".");
    const changed = encode({ ...decode(header), kid: "unknown-key" });

    expect(await getPrograms({ authorization: `Bearer ${changed}.${payload}.${signature}` })).toEqual(unauthorized);
  });

  test("rejects a token signed with another key", async () => {
    const [header, payload] = token.split(".");
    const { privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
    const signature = sign("sha256", Buffer.from(`${header}.${payload}`), privateKey).toString("base64url");

    expect(await getPrograms({ authorization: `Bearer ${header}.${payload}.${signature}` })).toEqual(unauthorized);
  });

  test("rejects a token for another API", async () => {
    const authorization = `Bearer ${await getAccessToken("other-api-e2e")}`;

    expect(await getPrograms({ authorization })).toEqual(unauthorized);
  });

  test("Role is missing", async () => {
    const authorization = `Bearer ${await getAccessToken("no-read-role-e2e")}`;
    const { id } = await createProgram({
      name: "ratespiel",
      versions: [{ screenshot: screenshot("red"), tape: tape("ratespiel", "10 CLS") }],
    });

    for (const path of [
      "/api/programs",
      `/api/programs/${id}`,
      `/api/programs/${id}/versions/1/screenshot`,
      `/api/programs/${id}/versions/1/tape`,
    ]) {
      expect(await getPrograms({ path, authorization })).toEqual({
        status: 403,
        challenge: null,
        body: JSON.stringify({ error: "Forbidden" }),
      });
    }
  });
});

// The gateway session rides along on any request the browser sends, so the
// server itself tells requests from the app apart by their Fetch Metadata.
describe("cross-site requests", () => {
  test.each([
    ["from another site", "cross-site"],
    ["from a sibling subdomain", "same-site"],
    ["without Fetch Metadata", null],
  ])("are rejected %s", async (_, site) => {
    expect((await getPrograms({ site })).status).toBe(403);
  });
});

// The app shows the screenshot and runs the tape whatever their headers say, and
// never asks for one that isn't there.
describe("files", () => {
  async function getFile(id: string, version: number, file: "screenshot" | "tape") {
    const response = await fetch(`${pod.baseUrl}/api/programs/${id}/versions/${version}/${file}`, {
      headers: {
        authorization: `Bearer ${token}`,
        "sec-fetch-site": "same-origin",
        "sec-fetch-mode": "no-cors",
        "sec-fetch-dest": "image",
      },
    });
    return {
      status: response.status,
      type: response.headers.get("content-type"),
      sniffing: response.headers.get("x-content-type-options"),
      body: Buffer.from(await response.arrayBuffer()),
    };
  }

  // A device sends it and only its first bytes are checked, so it must never be read as anything else.
  test("a screenshot is only ever a PNG to the browser", async () => {
    const png = screenshot("red");
    const { id } = await createProgram({ name: "ratespiel", versions: [{ screenshot: png }] });

    expect(await getFile(id, 1, "screenshot")).toEqual({
      status: 200,
      type: "image/png",
      sniffing: "nosniff",
      body: png,
    });
  });

  test("a tape is only ever bytes to the browser", async () => {
    const tap = tape("ratespiel", "10 CLS");
    const { id } = await createProgram({ name: "ratespiel", versions: [{ tape: tap }] });

    expect(await getFile(id, 1, "tape")).toEqual({
      status: 200,
      type: "application/octet-stream",
      sniffing: "nosniff",
      body: tap,
    });
  });

  test("are not found for a version without them and for an unknown version", async () => {
    const { id } = await createProgram({ name: "summe" });

    for (const file of ["screenshot", "tape"] as const) {
      for (const version of [1, 2]) {
        expect(await getFile(id, version, file)).toMatchObject({ status: 404, type: "application/json" });
      }
    }
  });

  test("Its files: those of a program that is no favorite look like an unknown program's", async () => {
    const { id } = await createProgram({
      name: "test",
      favorite: false,
      versions: [{ screenshot: screenshot("red"), tape: tape("test", "10 CLS") }],
    });

    for (const file of ["screenshot", "tape"] as const) {
      const unknown = await getFile("00000000-0000-4000-8000-000000000000", 1, file);
      expect(unknown.status).toBe(404);
      expect(await getFile(id, 1, file)).toEqual(unknown);
    }
  });
});
