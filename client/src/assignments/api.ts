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

const assignmentsKey = ["assignments"]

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
    queryKey: [...assignmentsKey, id],
    queryFn: () => fetchApi<Assignment>(`/api/assignments/${id}`),
    // Asking again does not make an unknown assignment appear.
    retry: (failures, error) =>
      failures < 3 && !(error instanceof ApiError && error.status === 404),
  })
}

/** Sends a new assignment. */
export function useSendAssignment() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (content: Pick<Assignment, "title" | "text">) =>
      fetchApi<AssignmentSummary>("/api/assignments", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(content),
      }),
    // Not awaited, so a slow list never holds back the result.
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: assignmentsKey })
    },
  })
}
