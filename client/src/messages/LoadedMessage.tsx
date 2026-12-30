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
import { useMessage, type Message } from "./api"

/** Shows the message once it is loaded, and until then why it is not. */
export function LoadedMessage({
  id,
  children,
}: {
  id: string
  children: (message: Message, loadedAt: Date) => ReactNode
}) {
  const message = useMessage(id)

  // Before the error, so a failed reload doesn't discard what is being edited.
  if (message.data) {
    return children(message.data, new Date(message.dataUpdatedAt))
  }

  if (message.isPending) {
    return (
      <div className="flex justify-center p-12">
        <Spinner className="size-8" />
      </div>
    )
  }

  if (message.error instanceof ApiError && message.error.status === 404) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyTitle>Message not found</EmptyTitle>
          <EmptyDescription>
            <AppLink href="/messages">Go to the messages</AppLink>
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    )
  }
  return (
    <Alert variant="destructive">
      <AlertTitle>Could not load the message</AlertTitle>
      <AlertDescription>Reload the page to try again.</AlertDescription>
    </Alert>
  )
}
