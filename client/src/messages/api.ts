import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ApiError, fetchApi } from "@/lib/api"

/** A message as the list shows it. */
export type MessageSummary = {
  id: string
  title: string
  /** ISO 8601. */
  sentAt: string
}

export type Message = MessageSummary & {
  /** Markdown. */
  text: string
}

/** What the owner writes. */
export type MessageContent = Pick<Message, "title" | "text">

const messagesKey = ["messages"]
const messageKey = (id: string) => [...messagesKey, id]

/** Newest first. */
export function useMessages() {
  return useQuery({
    queryKey: messagesKey,
    queryFn: () => fetchApi<MessageSummary[]>("/api/messages"),
  })
}

/** One message with its text. An unknown one fails with status 404. */
export function useMessage(id: string) {
  return useQuery({
    queryKey: messageKey(id),
    queryFn: () => fetchApi<Message>(`/api/messages/${id}`),
    // Asking again does not make an unknown message appear.
    retry: (failures, error) =>
      failures < 3 && !(error instanceof ApiError && error.status === 404),
  })
}

/** Sends a new message. */
export function useSendMessage() {
  const reload = useReload()
  return useMutation({
    mutationFn: (content: MessageContent) =>
      fetchApi<MessageSummary>("/api/messages", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(content),
      }),
    onSettled: reload,
  })
}

/** Changes the message with the given ID. */
export function useChangeMessage(id: string) {
  const queryClient = useQueryClient()
  const reload = useReload()
  return useMutation({
    mutationFn: (content: MessageContent) =>
      fetchApi<Message>(`/api/messages/${id}`, {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(content),
      }),
    // At once, so the old text is neither shown nor edited again.
    onSuccess: (changed) => queryClient.setQueryData(messageKey(id), changed),
    onSettled: reload,
  })
}

/** Deletes the message with the given ID. */
export function useDeleteMessage(id: string) {
  const queryClient = useQueryClient()
  const reload = useReload()
  return useMutation({
    mutationFn: () =>
      fetchApi<void>(`/api/messages/${id}`, { method: "DELETE" }),
    onSuccess: () => queryClient.removeQueries({ queryKey: messageKey(id) }),
    onSettled: reload,
  })
}

/** Not awaited by the mutations, so a slow list never holds back their result. */
function useReload() {
  const queryClient = useQueryClient()
  return () => {
    void queryClient.invalidateQueries({ queryKey: messagesKey })
  }
}
