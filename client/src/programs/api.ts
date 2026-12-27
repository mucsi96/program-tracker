import { useQuery } from "@tanstack/react-query"
import { fetchApi } from "@/lib/api"

/** A program as the list shows it. */
export type ProgramSummary = {
  id: string
  name: string
  language: "sinclair-basic"
  versionCount: number
  /** When its latest version was submitted, ISO 8601. */
  submittedAt: string
}

/** Every program, the most recently submitted first. */
export function usePrograms() {
  return useQuery({
    queryKey: ["programs"],
    queryFn: () => fetchApi<ProgramSummary[]>("/api/programs"),
  })
}
