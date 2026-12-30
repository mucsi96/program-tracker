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

/** Saves a program with the given bearer token, or without one for `null`. A new one is no favorite. */
export async function submitProgram(
  token: string | null,
  { name, language = "sinclair-basic", listing = `10 REM ${name}`, tape, screenshot }: Submission,
) {
  return postSubmission(token, {
    name,
    language,
    listing,
    tape: tape?.toString("base64"),
    screenshot: screenshot?.toString("base64"),
  });
}

/** Posts any JSON as a submission, also what no device would send. */
export async function postSubmission(token: string | null, content: unknown) {
  return send(token, "POST", "/api/device/programs", content);
}

/** Requests the device's list of all programs with the given bearer token, or without one for `null`. */
export async function listDevicePrograms(token: string | null) {
  return send(token, "GET", "/api/device/programs");
}

/** Marks a program as favorite or removes its mark, with the given bearer token, or without one for `null`. */
export async function markFavorite(token: string | null, mark: { id: string; favorite: boolean }) {
  return send(token, "PUT", "/api/device/programs/favorite", mark);
}

/** Requests the messages with the given bearer token, or without one for `null`. */
export async function listDeviceMessages(token: string | null) {
  return send(token, "GET", "/api/device/messages");
}

/** Marks a message as read, with the given bearer token, or without one for `null`. */
export async function markMessageRead(token: string | null, id: string) {
  return send(token, "PUT", "/api/device/messages/read", { id });
}

async function send(token: string | null, method: string, path: string, content?: unknown) {
  const body = content === undefined ? undefined : Buffer.from(JSON.stringify(content));
  // Not `fetch`, which adds `Sec-Fetch-Mode`.
  return new Promise<{ status?: number; challenge?: string; body: unknown }>((resolve, reject) => {
    const sent = request(
      `${pod.baseUrl}${path}`,
      {
        method,
        headers: {
          ...(body && { "content-type": "application/json", "content-length": body.length }),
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
