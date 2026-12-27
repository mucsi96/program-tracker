import { UserIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { useQuery } from "@tanstack/react-query"
import { AppLink } from "@/components/app-link"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { fetchApi } from "@/lib/api"

/** The gateway's answer for the signed-in user. */
type UserInfo = { email: string; additionalClaims?: { name?: string } }

function useProfileName() {
  return useQuery({
    queryKey: ["profile"],
    queryFn: () => fetchApi<UserInfo>("/oauth2/userinfo"),
    select: (user) => user.additionalClaims?.name?.trim() || undefined,
    staleTime: Infinity,
  })
}

/** "Test User" gives "TU". */
function initials(name: string): string {
  return name
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .toUpperCase()
}

export function ProfileMenu() {
  const { data: name } = useProfileName()

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Profile menu"
        className="flex rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring"
      >
        <Avatar size="lg">
          <AvatarFallback className="font-medium text-strong-foreground">
            {name ? (
              initials(name)
            ) : (
              <HugeiconsIcon icon={UserIcon} strokeWidth={2} />
            )}
          </AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-auto">
        {name && (
          <>
            <DropdownMenuGroup>
              <DropdownMenuLabel className="text-sm text-strong-foreground">
                {name}
              </DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
          </>
        )}
        <DropdownMenuItem render={<AppLink href="/settings/devices" />}>
          Settings
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
