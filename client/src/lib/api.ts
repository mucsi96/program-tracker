/** The API's answer had a status other than 2xx. */
export class ApiError extends Error {
  readonly status: number
  /** What the server says is wrong with the request, for the user. Only for 400. */
  readonly reason?: string

  constructor(method: string, path: string, status: number, reason?: string) {
    super(`${method} ${path} answered ${status}`)
    this.status = status
    this.reason = reason
  }
}

/**
 * Calls the API and returns its JSON answer, or `undefined` for 204 No
 * Content. Any status other than 2xx is thrown as an `ApiError`, for TanStack
 * Query to report.
 */
export async function fetchApi<T>(
  path: string,
  init?: RequestInit
): Promise<T> {
  const response = await request(path, init)
  return response.status === 204 ? (undefined as T) : response.json()
}

/** Gets a file from the API. It fails as `fetchApi` does. */
export async function fetchFile(path: string): Promise<ArrayBuffer> {
  return (await request(path)).arrayBuffer()
}

async function request(path: string, init?: RequestInit): Promise<Response> {
  const response = await fetch(path, init)
  if (!response.ok) {
    throw new ApiError(
      init?.method ?? "GET",
      path,
      response.status,
      response.status === 400 ? await errorMessage(response) : undefined
    )
  }
  return response
}

/** The message of the server's `{"error": "..."}`, if that is the answer. */
async function errorMessage(response: Response): Promise<string | undefined> {
  try {
    return ((await response.json()) as { error?: string }).error
  } catch {
    return undefined
  }
}
