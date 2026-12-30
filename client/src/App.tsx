import { AppLink } from "@/components/app-link"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty"
import { usePathname } from "@/lib/location"
import { EditMessagePage } from "@/messages/EditMessagePage"
import { MessagePage } from "@/messages/MessagePage"
import { MessagesPage } from "@/messages/MessagesPage"
import { NewMessagePage } from "@/messages/NewMessagePage"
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
  { name: "Messages", href: "/messages", path: /^\/messages($|\/)/ },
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
/** `/messages/<id>`, or `/messages/<id>/edit` to change it. */
const messagePath = /^\/messages\/([^/]+)(\/edit)?$/

function Page({ pathname }: { pathname: string }) {
  if (pathname === "/") return <ProgramsPage />
  if (pathname === "/settings/devices") return <SettingsPage />
  if (pathname === "/messages") return <MessagesPage />
  if (pathname === "/messages/new") return <NewMessagePage />

  const message = messagePath.exec(pathname)
  if (message) {
    const [, id, edit] = message
    // Keyed, so what was written for one message never ends up in another.
    return edit ? <EditMessagePage key={id} id={id} /> : <MessagePage id={id} />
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
