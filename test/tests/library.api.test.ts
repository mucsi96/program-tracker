import { beforeEach, expect, test } from "vitest";
import { getAccessToken } from "../auth.ts";
import { createDeviceToken, createProgram, getVersions } from "../db.ts";
import { listDevicePrograms, markFavorite, saveProgram } from "../device.ts";
import { screenshot } from "../screenshot.ts";
import { tape } from "../tape.ts";

const unauthorized = { status: 401, challenge: "Bearer", body: { error: "Unauthorized" } };

let token: string;

beforeEach(async () => {
  ({ token } = await createDeviceToken({ name: "ZX Spectrum" }));
});

test("Device reads its own list: every program by name, favorite or not", async () => {
  const summe = await createProgram({ name: "summe", favorite: false });
  const ratespiel = await createProgram({ name: "ratespiel" });

  const program = { language: "sinclair-basic", tape: null };
  expect(await listDevicePrograms(token)).toEqual({
    status: 200,
    challenge: undefined,
    body: [
      { ...program, id: ratespiel.id, name: "ratespiel", favorite: true, listing: "10 REM ratespiel" },
      { ...program, id: summe.id, name: "summe", favorite: false, listing: "10 REM summe" },
    ],
  });
});

test("a program has the listing and tape of its latest version", async () => {
  const latest = tape("ratespiel", "20 CLS");
  await createProgram({
    name: "ratespiel",
    versions: [
      { listing: "10 CLS", tape: tape("ratespiel", "10 CLS") },
      { listing: "20 CLS", tape: latest },
    ],
  });

  expect((await listDevicePrograms(token)).body).toMatchObject([
    { listing: "20 CLS", tape: latest.toString("base64") },
  ]);
});

test("a program whose latest version has no tape has none, even if an earlier one has", async () => {
  await createProgram({
    name: "ratespiel",
    versions: [
      { listing: "10 CLS", tape: tape("ratespiel", "10 CLS") },
      { listing: "20 CLS", screenshot: screenshot("red") },
    ],
  });

  expect((await listDevicePrograms(token)).body).toMatchObject([{ listing: "20 CLS", tape: null }]);
});

test("a missing or unknown token cannot read the device's list", async () => {
  for (const wrong of [null, "cTX2xn5u3Wq1y0bFq9Jx4Yh3mZp0aLkR8sV7dE6wGc4"]) {
    expect(await listDevicePrograms(wrong)).toEqual(unauthorized);
  }
});

test("Sign-in cannot read the device's list", async () => {
  expect(await listDevicePrograms(await getAccessToken())).toEqual(unauthorized);
});

test("First submission", async () => {
  const listing = "10 REM ratespiel\n20 CLS\n";
  const file = tape("ratespiel", "20 CLS");

  expect(await saveProgram(token, { name: "ratespiel", listing, tape: file })).toEqual({
    status: 201,
    challenge: undefined,
    body: { name: "ratespiel", version: 1 },
  });

  expect((await listDevicePrograms(token)).body).toMatchObject([
    { name: "ratespiel", favorite: false, listing, tape: file.toString("base64") },
  ]);
});

test("saving a program leaves its mark alone, changed or not", async () => {
  await createProgram({ name: "ratespiel" });
  await createProgram({ name: "summe", favorite: false });

  for (const name of ["ratespiel", "summe"]) {
    expect((await saveProgram(token, { name })).status).toBe(200);
    expect((await saveProgram(token, { name, listing: "20 CLS" })).status).toBe(201);
  }

  expect((await listDevicePrograms(token)).body).toMatchObject([
    { name: "ratespiel", favorite: true, listing: "20 CLS" },
    { name: "summe", favorite: false, listing: "20 CLS" },
  ]);
});

test("only a device token can save", async () => {
  for (const wrong of [null, await getAccessToken()]) {
    expect(await saveProgram(wrong, { name: "summe" })).toEqual(unauthorized);
  }
  expect(await getVersions()).toEqual([]);
});

test("a program with an unknown ID cannot be marked", async () => {
  await createProgram({ name: "summe", favorite: false });

  expect(await markFavorite(token, { id: "7d0f3c52-6a1e-4b8f-9c37-2f5e8a1b4d60", favorite: true })).toEqual({
    status: 404,
    challenge: undefined,
    body: { error: "Not found" },
  });

  expect((await listDevicePrograms(token)).body).toMatchObject([{ name: "summe", favorite: false }]);
});

test("only a device token can mark", async () => {
  const { id } = await createProgram({ name: "summe", favorite: false });

  for (const wrong of [null, await getAccessToken()]) {
    expect(await markFavorite(wrong, { id, favorite: true })).toEqual(unauthorized);
  }

  expect((await listDevicePrograms(token)).body).toMatchObject([{ name: "summe", favorite: false }]);
});
