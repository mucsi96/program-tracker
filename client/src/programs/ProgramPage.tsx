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
import { languageNames, useProgram, type ProgramVersion } from "./api"
import { Listing } from "./Listing"
import { Screenshot } from "./Screenshot"
import { submissionDay } from "./submissionDay"

/** A program at one of its versions, the latest unless `versionNumber` is given. */
export function ProgramPage({
  id,
  versionNumber,
}: {
  id: string
  versionNumber?: number
}) {
  const program = useProgram(id)

  if (program.isPending) {
    return (
      <div className="flex justify-center p-12">
        <Spinner className="size-8" />
      </div>
    )
  }

  if (program.isError) {
    if (program.error instanceof ApiError && program.error.status === 404) {
      return (
        <NotFound
          title="Program not found"
          href="/"
          linkText="Go to the programs"
        />
      )
    }
    return (
      <Alert variant="destructive">
        <AlertTitle>Could not load the program</AlertTitle>
        <AlertDescription>Reload the page to try again.</AlertDescription>
      </Alert>
    )
  }

  const { name, language, versions } = program.data
  const version =
    versionNumber === undefined
      ? versions[0]
      : versions.find(({ number }) => number === versionNumber)
  if (!version) {
    return (
      <NotFound
        title="Version not found"
        href={`/programs/${id}`}
        linkText="Go to the latest version"
      />
    )
  }

  // The days are as of the last load, which returning to the page repeats.
  const now = new Date(program.dataUpdatedAt)
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-heading text-2xl font-semibold wrap-anywhere text-strong-foreground">
          {name}
        </h1>
        <p className="text-sm text-muted-foreground">
          {languageNames[language]} · version {version.number} of{" "}
          {versions.length}
        </p>
        <p className="text-sm">
          <SubmissionTime submittedAt={version.submittedAt} now={now} />
        </p>
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[20rem_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-6">
          {/* Keyed, so another version's screen never stays while this one loads. */}
          <Screenshot
            key={version.number}
            programId={id}
            programName={name}
            version={version}
            className="max-w-sm rounded-xl ring-1 ring-border"
          />
          <Versions
            programId={id}
            versions={versions}
            current={version.number}
            now={now}
          />
        </div>
        {/* Keyed, so "Copied" does not carry over to another version. */}
        <Listing key={version.number} listing={version.listing} />
      </div>
    </div>
  )
}

const exactTime = new Intl.DateTimeFormat(undefined, {
  dateStyle: "medium",
  timeStyle: "short",
})

/** "yesterday (26 Dec 2026, 18:05)", with the date as the browser's locale writes it. */
function SubmissionTime({
  submittedAt,
  now,
}: {
  submittedAt: string
  now: Date
}) {
  const date = new Date(submittedAt)
  return (
    <time dateTime={submittedAt}>
      {submissionDay(date, now)} ({exactTime.format(date)})
    </time>
  )
}

function Versions({
  programId,
  versions,
  current,
  now,
}: {
  programId: string
  versions: ProgramVersion[]
  current: number
  now: Date
}) {
  return (
    <nav aria-labelledby="versions-title" className="flex flex-col gap-3">
      <h2
        id="versions-title"
        className="font-heading text-lg font-semibold text-strong-foreground lg:leading-10"
      >
        Versions
      </h2>
      {/* One row that scrolls sideways on a phone, so many versions don't push
          the listing away. The padding leaves room for the focus ring. */}
      <ul className="-m-1 flex gap-2 overflow-x-auto p-1 lg:flex-col lg:overflow-visible">
        {versions.map(({ number, submittedAt }) => (
          <li key={number} className="shrink-0">
            <AppLink
              href={`/programs/${programId}/versions/${number}`}
              aria-current={number === current ? "page" : undefined}
              className="flex justify-between gap-3 rounded-lg border px-3 py-2 text-sm whitespace-nowrap outline-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring aria-[current=page]:border-link aria-[current=page]:bg-accent"
            >
              <span className="font-medium text-strong-foreground">
                Version {number}
              </span>{" "}
              <time dateTime={submittedAt}>
                {submissionDay(new Date(submittedAt), now)}
              </time>
            </AppLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}

function NotFound({
  title,
  href,
  linkText,
}: {
  title: string
  href: string
  linkText: string
}) {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyTitle>{title}</EmptyTitle>
        <EmptyDescription>
          <AppLink href={href}>{linkText}</AppLink>
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  )
}
