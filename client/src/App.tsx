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
      <header className="flex items-center justify-between gap-4 border-b px-4 py-3 sm:px-6">
        <AppLink
          href="/"
          className="rounded-lg font-heading text-lg font-semibold text-strong-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring"
        >
          Program Tracker
        </AppLink>
        <ProfileMenu />
      </header>
      <main className="mx-auto w-full max-w-7xl p-4 sm:p-6">
        <Page pathname={pathname} />
      </main>
    </div>
  )
}

/** `/programs/<id>`, or `/programs/<id>/versions/<number>` for one version. */
const programPath = /^\/programs\/([^/]+)(?:\/versions\/(\d+))?$/

function Page({ pathname }: { pathname: string }) {
  if (pathname === "/") return <ProgramsPage />
  if (pathname === "/settings/devices") return <SettingsPage />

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
