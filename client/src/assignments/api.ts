import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ApiError, fetchApi } from "@/lib/api"

/** An assignment as the list shows it. */
export type AssignmentSummary = {
  id: string
  title: string
  /** ISO 8601. */
  sentAt: string
}

export type Assignment = AssignmentSummary & {
  /** Markdown. */
  text: string
}

/** What the owner writes. */
export type AssignmentContent = Pick<Assignment, "title" | "text">

const assignmentsKey = ["assignments"]
const assignmentKey = (id: string) => [...assignmentsKey, id]

/** Newest first. */
export function useAssignments() {
  return useQuery({
    queryKey: assignmentsKey,
    queryFn: () => fetchApi<AssignmentSummary[]>("/api/assignments"),
  })
}

/** One assignment with its text. An unknown one fails with status 404. */
export function useAssignment(id: string) {
  return useQuery({
    queryKey: assignmentKey(id),
    queryFn: () => fetchApi<Assignment>(`/api/assignments/${id}`),
    // Asking again does not make an unknown assignment appear.
    retry: (failures, error) =>
      failures < 3 && !(error instanceof ApiError && error.status === 404),
  })
}

/** Sends a new assignment. */
export function useSendAssignment() {
  const reload = useReload()
  return useMutation({
    mutationFn: (content: AssignmentContent) =>
      fetchApi<AssignmentSummary>("/api/assignments", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(content),
      }),
    onSettled: reload,
  })
}

/** Changes the assignment with the given ID. */
export function useChangeAssignment(id: string) {
  const queryClient = useQueryClient()
  const reload = useReload()
  return useMutation({
    mutationFn: (content: AssignmentContent) =>
      fetchApi<Assignment>(`/api/assignments/${id}`, {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(content),
      }),
    // At once, so the old text is neither shown nor edited again.
    onSuccess: (changed) =>
      queryClient.setQueryData(assignmentKey(id), changed),
    onSettled: reload,
  })
}

/** Deletes the assignment with the given ID. */
export function useDeleteAssignment(id: string) {
  const queryClient = useQueryClient()
  const reload = useReload()
  return useMutation({
    mutationFn: () =>
      fetchApi<void>(`/api/assignments/${id}`, { method: "DELETE" }),
    onSuccess: () => queryClient.removeQueries({ queryKey: assignmentKey(id) }),
    onSettled: reload,
  })
}

/** Not awaited by the mutations, so a slow list never holds back their result. */
function useReload() {
  const queryClient = useQueryClient()
  return () => {
    void queryClient.invalidateQueries({ queryKey: assignmentsKey })
  }
}
