import { useEffect, useEffectEvent, useRef, useState } from "react"
// In production this is on the assets' origin, not the app's.
import playerPath from "/emulator/3.2-2/player.html?url"
import { cn } from "@/lib/utils"

const playerUrl = new URL(playerPath, window.location.href)

/** How long the player may take to load, and then to start with the tape. */
const patience = 10_000

/**
 * A ZX Spectrum that loads the tape and runs it, with the keyboard in it from
 * the start. Removing it stops the program and its sound. It waits for the
 * tape while that is undefined. `onFailure` is called when it can't start.
 */
export function Emulator({
  tape,
  onFailure,
  className,
}: {
  tape: ArrayBuffer | undefined
  onFailure: () => void
  className?: string
}) {
  const frame = useRef<HTMLIFrameElement>(null)
  const [phase, setPhase] = useState<"loading" | "ready" | "started">("loading")
  const fail = useEffectEvent(onFailure)

  useEffect(() => {
    function onMessage({ source, data }: MessageEvent) {
      if (source !== frame.current?.contentWindow) return
      if (data === "ready" || data === "started") setPhase(data)
      if (data === "failed") fail()
    }
    window.addEventListener("message", onMessage)
    return () => window.removeEventListener("message", onMessage)
  }, [])

  useEffect(() => {
    if (phase !== "ready" || !tape) return
    frame.current?.contentWindow?.postMessage(tape, playerUrl.origin)
  }, [phase, tape])

  // Not earlier, so the focus is not lost with the frame when it can't start.
  useEffect(() => {
    if (phase === "started") frame.current?.focus()
  }, [phase])

  const waitingForPlayer =
    phase === "loading" || (phase === "ready" && tape !== undefined)
  useEffect(() => {
    if (!waitingForPlayer) return
    const timeout = setTimeout(() => fail(), patience)
    return () => clearTimeout(timeout)
  }, [phase, waitingForPlayer])

  return (
    <iframe
      ref={frame}
      src={playerUrl.href}
      title="Running program"
      allow="autoplay"
      className={cn("aspect-4/3 w-full", className)}
    />
  )
}
