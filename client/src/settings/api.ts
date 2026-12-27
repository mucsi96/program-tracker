import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { fetchApi } from "@/lib/api"

/** A device token as listed: never its value. Times are ISO 8601. */
export type DeviceToken = {
  id: string
  name: string
  createdAt: string
  lastUsedAt: string | null
}

/** The only answer that carries the token itself. */
type CreatedDeviceToken = DeviceToken & { token: string }

const deviceTokensKey = ["device-tokens"]

/** Newest first. */
export function useDeviceTokens() {
  return useQuery({
    queryKey: deviceTokensKey,
    queryFn: () => fetchApi<DeviceToken[]>("/api/device-tokens"),
  })
}

/** Creates a token for the device with the given name. */
export function useCreateDeviceToken() {
  const reloadList = useReloadList()
  return useMutation({
    mutationFn: (name: string) =>
      fetchApi<CreatedDeviceToken>("/api/device-tokens", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name }),
      }),
    onSettled: reloadList,
    // The token leaves memory as soon as it is no longer shown.
    gcTime: 0,
  })
}

/** Revokes the token with the given ID. */
export function useRevokeDeviceToken() {
  const reloadList = useReloadList()
  return useMutation({
    mutationFn: (id: string) =>
      fetchApi<void>(`/api/device-tokens/${id}`, { method: "DELETE" }),
    onSettled: reloadList,
  })
}

/** Not awaited by the mutations, so a slow list never holds back their result. */
function useReloadList() {
  const queryClient = useQueryClient()
  return () => {
    void queryClient.invalidateQueries({ queryKey: deviceTokensKey })
  }
}
