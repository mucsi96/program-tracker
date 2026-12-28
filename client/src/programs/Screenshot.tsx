import { ComputerIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { cn } from "@/lib/utils"
import type { ProgramVersion } from "./api"

/**
 * What a version showed on the Spectrum's screen, or a placeholder of the same
 * size. Give it at least the screen's 320 pixels, or scaling drops some of
 * them, and no border, which would take them from the image.
 */
export function Screenshot({
  programId,
  programName,
  version: { number, hasScreenshot },
  className,
}: {
  programId: string
  programName: string
  version: Pick<ProgramVersion, "number" | "hasScreenshot">
  className?: string
}) {
  const screen = cn("aspect-4/3 w-full bg-background", className)

  if (!hasScreenshot) {
    return (
      <div
        className={cn(
          screen,
          "flex flex-col items-center justify-center gap-2 text-sm text-muted-foreground"
        )}
      >
        <HugeiconsIcon
          icon={ComputerIcon}
          strokeWidth={1.5}
          className="size-10"
        />
        No screenshot
      </div>
    )
  }

  return (
    <img
      src={`/api/programs/${programId}/versions/${number}/screenshot`}
      alt={`Screen of ${programName}`}
      className={cn(screen, "[image-rendering:pixelated]")}
    />
  )
}
