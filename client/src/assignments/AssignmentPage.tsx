import { AppLink } from "@/components/app-link"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button, buttonVariants } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { navigate } from "@/lib/location"
import { submissionDay } from "@/lib/submissionDay"
import { cn } from "@/lib/utils"
import { useDeleteAssignment, type AssignmentSummary } from "./api"
import { LoadedAssignment } from "./LoadedAssignment"
import { Markdown } from "./Markdown"

export function AssignmentPage({ id }: { id: string }) {
  return (
    <LoadedAssignment id={id}>
      {({ title, text, sentAt }, loadedAt) => (
        <div className="flex max-w-3xl flex-col gap-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex min-w-0 flex-col gap-1">
              <h1 className="font-heading text-2xl font-semibold wrap-anywhere text-strong-foreground">
                {title}
              </h1>
              {/* The day is as of the last load, which returning to the page
                  repeats. */}
              <p className="text-sm text-muted-foreground">
                Sent{" "}
                <time dateTime={sentAt}>
                  {submissionDay(new Date(sentAt), loadedAt)}
                </time>
              </p>
            </div>
            <div className="flex gap-3">
              <AppLink
                href={`/assignments/${id}/edit`}
                className={cn(buttonVariants({ variant: "outline" }))}
              >
                Edit
              </AppLink>
              <DeleteButton id={id} title={title} />
            </div>
          </div>
          <Markdown text={text} />
        </div>
      )}
    </LoadedAssignment>
  )
}

function DeleteButton({ id, title }: Pick<AssignmentSummary, "id" | "title">) {
  const deletion = useDeleteAssignment(id)

  return (
    <AlertDialog
      onOpenChange={(open) => {
        // An earlier failure is not shown again.
        if (open) deletion.reset()
      }}
    >
      <AlertDialogTrigger render={<Button variant="outline" />}>
        Delete
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="wrap-anywhere">
            Delete {title}?
          </AlertDialogTitle>
          <AlertDialogDescription>
            It disappears from the Spectrum too. This cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        {deletion.isError && (
          <Alert variant="destructive">
            <AlertTitle>Could not delete the assignment</AlertTitle>
            <AlertDescription>Try again.</AlertDescription>
          </Alert>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={deletion.isPending}
            focusableWhenDisabled
            onClick={() =>
              deletion.mutate(undefined, {
                onSuccess: () => navigate("/assignments"),
              })
            }
          >
            {deletion.isPending && <Spinner />}
            Delete assignment
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
