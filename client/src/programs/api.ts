import { useQuery } from "@tanstack/react-query"
import { ApiError, fetchApi, fetchFile } from "@/lib/api"

type Language = "sinclair-basic"

export const languageNames: Record<Language, string> = {
  "sinclair-basic": "Sinclair BASIC",
}

/** A program as the list shows it. */
export type ProgramSummary = {
  id: string
  name: string
  language: Language
  /** Also its latest version's number. */
  versionCount: number
  /** When its latest version was submitted, ISO 8601. */
  submittedAt: string
  /** Whether its latest version has one. */
  hasScreenshot: boolean
}

export type ProgramVersion = {
  /** Counted from 1. */
  number: number
  listing: string
  /** ISO 8601. */
  submittedAt: string
  hasScreenshot: boolean
  /** Whether it can run. */
  hasTape: boolean
}

/** A program as its page shows it. */
export type Program = {
  id: string
  name: string
  language: Language
  /** Newest first, at least one. */
  versions: ProgramVersion[]
}

/** Every program, the most recently submitted first. */
export function usePrograms() {
  return useQuery({
    queryKey: ["programs"],
    queryFn: () => fetchApi<ProgramSummary[]>("/api/programs"),
  })
}

/** One program with all its versions. An unknown one fails with status 404. */
export function useProgram(id: string) {
  return useQuery({
    queryKey: ["programs", id],
    queryFn: () => fetchApi<Program>(`/api/programs/${id}`),
    // Asking again does not make an unknown program appear.
    retry: (failures, error) =>
      failures < 3 && !(error instanceof ApiError && error.status === 404),
  })
}

/** The tape of a version that has one. */
export function useTape(programId: string, number: number) {
  return useQuery({
    queryKey: ["programs", programId, "versions", number, "tape"],
    queryFn: () =>
      fetchFile(`/api/programs/${programId}/versions/${number}/tape`),
    // Never loaded again by itself, which would restart the running program.
    staleTime: Infinity,
  })
}
