import type { ComponentProps, MouseEvent } from "react"
import { navigate } from "@/lib/location"

/** A link to a page of the app, followed without a reload. */
export function AppLink({
  href,
  onClick,
  ...props
}: ComponentProps<"a"> & { href: string }) {
  function followInApp(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event)
    // The browser handles new tabs and windows.
    if (
      event.defaultPrevented ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return
    }
    event.preventDefault()
    navigate(href)
  }

  return <a {...props} href={href} onClick={followInApp} />
}
