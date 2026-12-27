import { beforeEach, describe, expect, test } from "vitest";
import { getAccessToken } from "../auth.ts";
import { createDeviceToken, createProgram, getVersions } from "../db.ts";
import { postSubmission, submitProgram, type Submission } from "../device.ts";
import { pod } from "../pod.ts";

/** A file that starts like a PNG, which is all the server checks. */
const png = (content: string, size = 0) =>
  Buffer.concat([Buffer.from("89504e470d0a1a0a", "hex"), Buffer.from(content)], size || undefined);

const KB = 1024;
const unauthorized = { status: 401, challenge: "Bearer", body: { error: "Unauthorized" } };

let token: string;

beforeEach(async () => {
  ({ token } = await createDeviceToken({ name: "ZX Spectrum" }));
});

// The web app doesn't show tapes and screenshots yet.
describe("tape and screenshot", () => {
  const listing = "10 REM ratespiel";
  const stored = { name: "ratespiel", number: 1, listing };

  test("are stored with the version", async () => {
    const files = { tape: Buffer.from([0, 1, 255]), screenshot: png("eins") };

    expect((await submitProgram(token, { name: "ratespiel", listing, ...files })).status).toBe(201);

    expect(await getVersions()).toEqual([{ ...stored, ...files }]);
  });

  test("Listing only", async () => {
    expect((await submitProgram(token, { name: "ratespiel", listing })).status).toBe(201);

    expect(await getVersions()).toEqual([{ ...stored, tape: null, screenshot: null }]);
  });

  test("Screenshot added later", async () => {
    const tape = Buffer.from("tape");
    await createProgram({ name: "ratespiel", versions: [{ listing, tape }] });

    expect((await submitProgram(token, { name: "ratespiel", listing, screenshot: png("neu") })).status).toBe(200);

    expect(await getVersions()).toEqual([{ ...stored, tape, screenshot: png("neu") }]);
  });

  test("Missing screenshot keeps the stored one", async () => {
    const screenshot = png("alt");
    await createProgram({ name: "ratespiel", versions: [{ listing, tape: Buffer.from("alt"), screenshot }] });

    const tape = Buffer.from("neu");
    expect((await submitProgram(token, { name: "ratespiel", listing, tape })).status).toBe(200);

    expect(await getVersions()).toEqual([{ ...stored, tape, screenshot }]);
  });

  test("replace those of the latest version only", async () => {
    await createProgram({
      name: "ratespiel",
      versions: [{ listing, screenshot: png("eins") }, { listing: "20 STOP", screenshot: png("zwei") }],
    });

    await submitProgram(token, { name: "ratespiel", listing: "20 STOP", screenshot: png("neu") });

    expect((await getVersions()).map(({ screenshot }) => screenshot)).toEqual([png("eins"), png("neu")]);
  });
});

test("submissions at the same time get different numbers", async () => {
  const listings = Array.from({ length: 8 }, (_, index) => `10 PRINT ${index}`);

  const answers = await Promise.all(listings.map((listing) => submitProgram(token, { name: "summe", listing })));

  const numbers = listings.map((_, index) => index + 1);
  expect(answers.map(({ status }) => status)).toEqual(listings.map(() => 201));
  expect(answers.map(({ body }) => (body as { version: number }).version).sort()).toEqual(numbers);
  const versions = await getVersions();
  expect(versions.map(({ number }) => number)).toEqual(numbers);
  expect(versions.map(({ listing }) => listing).sort()).toEqual(listings);
});

describe("invalid submissions", () => {
  const refused: [string, Partial<Submission>, string][] = [
    ["an empty name", { name: "  " }, "The name is empty"],
    ["a name over 100 characters", { name: "ä".repeat(101) }, "The name is over 100 characters"],
    ["an unknown language", { language: "pascal" }, "The language is unknown"],
    ["an empty listing", { listing: "" }, "The listing is empty"],
    ["a listing over 100 KB", { listing: "x".repeat(100 * KB + 1) }, "The listing is over 100 KB"],
    ["a listing PostgreSQL cannot store", { listing: "10 REM \0" }, "The listing contains a null character"],
    ["a name PostgreSQL cannot store", { name: "sum\0me" }, "The name contains a null character"],
    ["a text file as screenshot", { screenshot: Buffer.from("Hallo") }, "The screenshot is not a PNG"],
    ["a screenshot over 200 KB", { screenshot: png("", 200 * KB + 1) }, "The screenshot is over 200 KB"],
    ["a tape over 64 KB", { tape: Buffer.alloc(64 * KB + 1) }, "The tape is over 64 KB"],
  ];

  test.each(refused)("%s", async (_, invalid, error) => {
    await createProgram({ name: "ratespiel", versions: [{ listing: "10 REM eins" }] });
    const before = await getVersions();

    expect(await submitProgram(token, { name: "ratespiel", listing: "10 REM zwei", ...invalid })).toEqual({
      status: 400,
      challenge: undefined,
      body: { error },
    });

    expect(await getVersions()).toEqual(before);
  });

  test.each([
    ["no name", { language: "sinclair-basic", listing: "10 STOP" }, "The name is empty"],
    [
      "a tape that is not base64",
      { name: "summe", language: "sinclair-basic", listing: "10 STOP", tape: "%" },
      "The tape is not valid base64",
    ],
    ["something else than a submission", ["summe", 1], "Bad request"],
  ])("%s", async (_, content, error) => {
    expect(await postSubmission(token, content)).toMatchObject({ status: 400, body: { error } });
    expect(await getVersions()).toEqual([]);
  });

  test("a body over 512 KB", async () => {
    expect(await submitProgram(token, { name: "summe", listing: "x".repeat(512 * KB) })).toMatchObject({
      status: 413,
      body: { error: "The request is too large" },
    });
    expect(await getVersions()).toEqual([]);
  });

  test("everything at its limit is accepted", async () => {
    const largest = {
      name: "ä".repeat(100),
      listing: "x".repeat(100 * KB),
      tape: Buffer.alloc(64 * KB),
      screenshot: png("", 200 * KB),
    };

    expect((await submitProgram(token, largest)).status).toBe(201);

    expect(await getVersions()).toEqual([{ number: 1, ...largest }]);
  });
});

describe("Device tokens and sign-ins are not interchangeable", () => {
  test("Missing and unknown tokens look the same", async () => {
    for (const wrong of [null, "", "not a token", "cTX2xn5u3Wq1y0bFq9Jx4Yh3mZp0aLkR8sV7dE6wGc4"]) {
      expect(await submitProgram(wrong, { name: "summe" })).toEqual(unauthorized);
    }
    expect(await getVersions()).toEqual([]);
  });

  test("Sign-in cannot submit", async () => {
    expect(await submitProgram(await getAccessToken(), { name: "summe" })).toEqual(unauthorized);
    expect(await getVersions()).toEqual([]);
  });

  test.each(["/api/programs", "/api/device-tokens"])("Device token cannot read %s", async (path) => {
    const response = await fetch(`${pod.baseUrl}${path}`, {
      headers: {
        authorization: `Bearer ${token}`,
        "sec-fetch-site": "same-origin",
        "sec-fetch-mode": "cors",
        "sec-fetch-dest": "empty",
      },
    });

    expect({
      status: response.status,
      challenge: response.headers.get("www-authenticate"),
      body: await response.json(),
    }).toEqual(unauthorized);
  });
});
