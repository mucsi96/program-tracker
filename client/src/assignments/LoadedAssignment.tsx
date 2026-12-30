import type { ReactNode } from "react"
import { AppLink } from "@/components/app-link"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty"
import { Spinner } from "@/components/ui/spinner"
import { ApiError } from "@/lib/api"
import { useAssignment, type Assignment } from "./api"

/** Shows the assignment once it is loaded, and until then why it is not. */
export function LoadedAssignment({
  id,
  children,
}: {
  id: string
  children: (assignment: Assignment, loadedAt: Date) => ReactNode
}) {
  const assignment = useAssignment(id)

  // Before the error, so a failed reload doesn't discard what is being edited.
  if (assignment.data) {
    return children(assignment.data, new Date(assignment.dataUpdatedAt))
  }

  if (assignment.isPending) {
    return (
      <div className="flex justify-center p-12">
        <Spinner className="size-8" />
      </div>
    )
  }

  if (assignment.error instanceof ApiError && assignment.error.status === 404) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyTitle>Assignment not found</EmptyTitle>
          <EmptyDescription>
            <AppLink href="/assignments">Go to the assignments</AppLink>
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    )
  }
  return (
    <Alert variant="destructive">
      <AlertTitle>Could not load the assignment</AlertTitle>
      <AlertDescription>Reload the page to try again.</AlertDescription>
    </Alert>
  )
}
