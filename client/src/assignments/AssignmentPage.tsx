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
import { submissionDay } from "@/lib/submissionDay"
import { useAssignment } from "./api"
import { Markdown } from "./Markdown"

export function AssignmentPage({ id }: { id: string }) {
  const assignment = useAssignment(id)

  if (assignment.isPending) {
    return (
      <div className="flex justify-center p-12">
        <Spinner className="size-8" />
      </div>
    )
  }

  if (assignment.isError) {
    if (
      assignment.error instanceof ApiError &&
      assignment.error.status === 404
    ) {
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

  const { title, text, sentAt } = assignment.data
  // The day is as of the last load, which returning to the page repeats.
  const now = new Date(assignment.dataUpdatedAt)
  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-heading text-2xl font-semibold wrap-anywhere text-strong-foreground">
          {title}
        </h1>
        <p className="text-sm text-muted-foreground">
          Sent{" "}
          <time dateTime={sentAt}>{submissionDay(new Date(sentAt), now)}</time>
        </p>
      </div>
      <Markdown text={text} />
    </div>
  )
}
