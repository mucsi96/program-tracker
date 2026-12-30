import { AssignmentPage } from "@/assignments/AssignmentPage"
import { AssignmentsPage } from "@/assignments/AssignmentsPage"
import { EditAssignmentPage } from "@/assignments/EditAssignmentPage"
import { NewAssignmentPage } from "@/assignments/NewAssignmentPage"
import { AppLink } from "@/components/app-link"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty"
import { usePathname } from "@/lib/location"
import { ProfileMenu } from "@/profile/ProfileMenu"
import { ProgramPage } from "@/programs/ProgramPage"
import { ProgramsPage } from "@/programs/ProgramsPage"
import { SettingsPage } from "@/settings/SettingsPage"

export function App() {
  const pathname = usePathname()

  return (
    <div className="flex min-h-svh flex-col">
      <header className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b px-4 py-3 sm:px-6">
        <AppLink
          href="/"
          className="rounded-lg font-heading text-lg font-semibold text-strong-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring"
        >
          Program Tracker
        </AppLink>
        <Navigation pathname={pathname} />
        <div className="ml-auto">
          <ProfileMenu />
        </div>
      </header>
      <main className="mx-auto w-full max-w-7xl p-4 sm:p-6">
        <Page pathname={pathname} />
      </main>
    </div>
  )
}

const sections = [
  { name: "Programs", href: "/", path: /^\/($|programs\/)/ },
  { name: "Assignments", href: "/assignments", path: /^\/assignments($|\/)/ },
]

/** Below the app's name on a phone, beside it from `sm` up. */
function Navigation({ pathname }: { pathname: string }) {
  return (
    <nav
      aria-label="Main"
      className="order-last w-full sm:order-none sm:w-auto"
    >
      <ul className="-mx-3 flex gap-1 sm:mx-0">
        {sections.map(({ name, href, path }) => (
          <li key={name}>
            <AppLink
              href={href}
              aria-current={path.test(pathname) || undefined}
              className="flex h-10 items-center rounded-lg px-3 text-sm font-medium text-muted-foreground outline-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring aria-[current]:bg-accent aria-[current]:text-strong-foreground"
            >
              {name}
            </AppLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}

/** `/programs/<id>`, or `/programs/<id>/versions/<number>` for one version. */
const programPath = /^\/programs\/([^/]+)(?:\/versions\/(\d+))?$/
/** `/assignments/<id>`, or `/assignments/<id>/edit` to change it. */
const assignmentPath = /^\/assignments\/([^/]+)(\/edit)?$/

function Page({ pathname }: { pathname: string }) {
  if (pathname === "/") return <ProgramsPage />
  if (pathname === "/settings/devices") return <SettingsPage />
  if (pathname === "/assignments") return <AssignmentsPage />
  if (pathname === "/assignments/new") return <NewAssignmentPage />

  const assignment = assignmentPath.exec(pathname)
  if (assignment) {
    const [, id, edit] = assignment
    // Keyed, so what was written for one assignment never ends up in another.
    return edit ? (
      <EditAssignmentPage key={id} id={id} />
    ) : (
      <AssignmentPage id={id} />
    )
  }

  const program = programPath.exec(pathname)
  if (program) {
    const [, id, number] = program
    return (
      <ProgramPage
        id={id}
        versionNumber={number ? Number(number) : undefined}
      />
    )
  }

  return <NotFound />
}

function NotFound() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyTitle>Page not found</EmptyTitle>
        <EmptyDescription>
          <AppLink href="/">Go to the programs</AppLink>
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  )
}
