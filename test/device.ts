// Node only: what the Spectrum sends. It is no browser, so its requests carry
// no Fetch Metadata and no sign-in.
import { request } from "node:http";
import { pod } from "./pod.ts";

export type Submission = {
  name: string;
  /** Sinclair BASIC unless given. */
  language?: string;
  /** `10 REM <program name>` unless given. */
  listing?: string;
  /** A TAP file; not sent unless given. */
  tape?: Buffer;
  /** A PNG; not sent unless given. */
  screenshot?: Buffer;
};

/** Submits a program with the given bearer token, or without one for `null`. */
export async function submitProgram(token: string | null, submission: Submission) {
  const { name, language = "sinclair-basic", listing = `10 REM ${name}`, tape, screenshot } = submission;
  return postSubmission(token, {
    name,
    language,
    listing,
    tape: tape?.toString("base64"),
    screenshot: screenshot?.toString("base64"),
  });
}

/** Posts any JSON to the submission endpoint, also what no device would send. */
export async function postSubmission(token: string | null, content: unknown) {
  const body = Buffer.from(JSON.stringify(content));
  // Not `fetch`, which adds `Sec-Fetch-Mode`.
  return new Promise<{ status?: number; challenge?: string; body: unknown }>((resolve, reject) => {
    const sent = request(
      `${pod.baseUrl}/api/device/submissions`,
      {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "content-length": body.length,
          ...(token === null ? {} : { authorization: `Bearer ${token}` }),
        },
      },
      async (response) => {
        try {
          const text = Buffer.concat(await response.toArray()).toString();
          resolve({
            status: response.statusCode,
            challenge: response.headers["www-authenticate"],
            body: text && JSON.parse(text),
          });
        } catch (error) {
          reject(error);
        }
      },
    );
    sent.on("error", reject);
    sent.end(body);
  });
}
