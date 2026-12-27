// Node only: where the test pod is.
import { readFileSync } from "node:fs";
import { parseEnv } from "node:util";

/** The addresses scripts/pod_up.sh wrote for the pod it started. */
function readPodEnv(): Record<string, string | undefined> {
  try {
    return parseEnv(readFileSync(new URL("./.pod.env", import.meta.url), "utf8"));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      throw new Error("Start the test pod with scripts/pod_up.sh");
    }
    throw error;
  }
}

function required(env: Record<string, string | undefined>, key: string): string {
  const value = env[key];
  if (!value) throw new Error(`test/.pod.env has no ${key}; start the test pod with scripts/pod_up.sh`);
  return value;
}

const env = readPodEnv();

export const pod = {
  name: required(env, "POD_NAME"),
  /** Traefik, the app's only entry point; the API is under `/api`. */
  baseUrl: required(env, "BASE_URL"),
  dbPort: Number(required(env, "DB_PORT")),
  oidcUrl: required(env, "OIDC_URL"),
};
