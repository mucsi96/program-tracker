/**
 * Gets the JSON answer of an API path. Any status other than 2xx is thrown,
 * for TanStack Query to report.
 */
export async function fetchApi<T>(path: string): Promise<T> {
  const response = await fetch(path)
  if (!response.ok) {
    throw new Error(`GET ${path} answered ${response.status}`)
  }
  return response.json()
}
