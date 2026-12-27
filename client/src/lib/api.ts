/** The API's answer had a status other than 2xx. */
export class ApiError extends Error {
  readonly status: number

  constructor(path: string, status: number) {
    super(`GET ${path} answered ${status}`)
    this.status = status
  }
}

/**
 * Gets the JSON answer of an API path. Any status other than 2xx is thrown as
 * an `ApiError`, for TanStack Query to report.
 */
export async function fetchApi<T>(path: string): Promise<T> {
  const response = await fetch(path)
  if (!response.ok) {
    throw new ApiError(path, response.status)
  }
  return response.json()
}
