import { SourceCodeIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { AppLink } from "@/components/app-link"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Spinner } from "@/components/ui/spinner"
import { languageNames, usePrograms, type ProgramSummary } from "./api"
import { Screenshot } from "./Screenshot"
import { submissionDay } from "@/lib/submissionDay"

export function ProgramsPage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-heading text-2xl font-semibold text-strong-foreground">
        Programs
      </h1>
      <ProgramList />
    </div>
  )
}

function ProgramList() {
  const programs = usePrograms()

  if (programs.isPending) {
    return (
      <div className="flex justify-center p-12">
        <Spinner className="size-8" />
      </div>
    )
  }

  if (programs.isError) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Could not load the programs</AlertTitle>
        <AlertDescription>Reload the page to try again.</AlertDescription>
      </Alert>
    )
  }

  if (programs.data.length === 0) {
    return <NoPrograms />
  }

  // The days are as of the last load, which returning to the page repeats.
  const now = new Date(programs.dataUpdatedAt)
  return (
    <ul
      aria-label="Programs"
      className="grid grid-cols-[repeat(auto-fill,minmax(min(21rem,100%),1fr))] gap-4"
    >
      {programs.data.map((program) => (
        <li key={program.id} className="min-w-0">
          <ProgramCard program={program} now={now} />
        </li>
      ))}
    </ul>
  )
}

function ProgramCard({
  program: { id, name, language, versionCount, submittedAt, hasScreenshot },
  now,
}: {
  program: ProgramSummary
  now: Date
}) {
  const titleId = `program-${id}-title`
  const versions = versionCount === 1 ? "1 version" : `${versionCount} versions`

  return (
    <article
      aria-labelledby={titleId}
      className="relative flex h-full flex-col overflow-hidden rounded-xl border bg-card text-sm text-card-foreground hover:bg-accent has-[a:focus-visible]:ring-3 has-[a:focus-visible]:ring-ring"
    >
      <Screenshot
        programId={id}
        programName={name}
        version={{ number: versionCount, hasScreenshot }}
      />
      <div className="flex flex-col gap-1 border-t p-4">
        <h2
          id={titleId}
          className="font-heading text-base font-semibold wrap-anywhere text-strong-foreground"
        >
          {/* The link covers the whole card. */}
          <AppLink
            href={`/programs/${id}`}
            className="outline-none after:absolute after:inset-0"
          >
            {name}
          </AppLink>
        </h2>
        <p className="text-muted-foreground">
          {languageNames[language]} · {versions}
        </p>
        <p>
          <time dateTime={submittedAt}>
            {submissionDay(new Date(submittedAt), now)}
          </time>
        </p>
      </div>
    </article>
  )
}

function NoPrograms() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <HugeiconsIcon icon={SourceCodeIcon} strokeWidth={2} />
        </EmptyMedia>
        <EmptyTitle>No programs yet</EmptyTitle>
        <EmptyDescription>
          Programs appear here once they are marked as favorite on the Spectrum.
          Connect it under{" "}
          <AppLink href="/settings/devices">Settings &gt; Devices</AppLink>.
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  )
}
