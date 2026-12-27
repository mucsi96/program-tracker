import { useSyncExternalStore } from "react"

/** The page's path as React state. It picks the page to show. */
export function usePathname(): string {
  return useSyncExternalStore(subscribe, () => window.location.pathname)
}

/** Goes to a page of the app without a reload. */
export function navigate(path: string): void {
  window.history.pushState(null, "", path)
  listeners.forEach((listener) => listener())
}

const listeners = new Set<() => void>()

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  window.addEventListener("popstate", listener)
  return () => {
    listeners.delete(listener)
    window.removeEventListener("popstate", listener)
  }
}
