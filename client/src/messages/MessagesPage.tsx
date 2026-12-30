import { Mail01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { AppLink } from "@/components/app-link"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { buttonVariants } from "@/components/ui/button"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Spinner } from "@/components/ui/spinner"
import { submissionDay } from "@/lib/submissionDay"
import { useMessages } from "./api"

export function MessagesPage() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1
          id="messages-title"
          className="font-heading text-2xl font-semibold text-strong-foreground"
        >
          Messages
        </h1>
        <AppLink href="/messages/new" className={buttonVariants()}>
          New message
        </AppLink>
      </div>
      <MessageList />
    </div>
  )
}

function MessageList() {
  const messages = useMessages()

  if (messages.isPending) {
    return (
      <div className="flex justify-center p-12">
        <Spinner className="size-8" />
      </div>
    )
  }

  if (messages.isError) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Could not load the messages</AlertTitle>
        <AlertDescription>Reload the page to try again.</AlertDescription>
      </Alert>
    )
  }

  if (messages.data.length === 0) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <HugeiconsIcon icon={Mail01Icon} strokeWidth={2} />
          </EmptyMedia>
          <EmptyTitle>No messages yet</EmptyTitle>
          <EmptyDescription>
            <AppLink href="/messages/new">Write one</AppLink> to have it read on
            the Spectrum.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    )
  }

  // The days are as of the last load, which returning to the page repeats.
  const now = new Date(messages.dataUpdatedAt)
  return (
    <ul aria-labelledby="messages-title" className="flex flex-col gap-3">
      {messages.data.map(({ id, title, sentAt }) => (
        <li
          key={id}
          className="relative flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 rounded-xl border bg-card p-4 text-sm text-card-foreground hover:bg-accent has-[a:focus-visible]:ring-3 has-[a:focus-visible]:ring-ring"
        >
          {/* The link covers the whole row. */}
          <AppLink
            href={`/messages/${id}`}
            className="text-base font-semibold wrap-anywhere text-strong-foreground outline-none after:absolute after:inset-0"
          >
            {title}
          </AppLink>
          <time dateTime={sentAt}>{submissionDay(new Date(sentAt), now)}</time>
        </li>
      ))}
    </ul>
  )
}
