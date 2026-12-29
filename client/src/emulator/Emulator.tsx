import { useEffect, useRef, useState } from "react"
// In production this is on the assets' origin, not the app's.
import playerPath from "/emulator/3.2-1/player.html?url"
import { cn } from "@/lib/utils"

const playerUrl = new URL(playerPath, window.location.href)

/**
 * A ZX Spectrum that loads the tape and runs it, with the keyboard in it from
 * the start. Removing it stops the program and its sound. It waits for the
 * tape while that is undefined.
 */
export function Emulator({
  tape,
  className,
}: {
  tape: ArrayBuffer | undefined
  className?: string
}) {
  const frame = useRef<HTMLIFrameElement>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    function onMessage({ source, data }: MessageEvent) {
      if (source === frame.current?.contentWindow && data === "ready") {
        setReady(true)
      }
    }
    window.addEventListener("message", onMessage)
    return () => window.removeEventListener("message", onMessage)
  }, [])

  useEffect(() => {
    if (!ready || !tape || !frame.current) return
    frame.current.contentWindow?.postMessage(tape, playerUrl.origin)
    frame.current.focus()
  }, [ready, tape])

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
