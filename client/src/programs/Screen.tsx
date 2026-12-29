import { PlayIcon, StopIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Emulator } from "@/emulator/Emulator"
import { useTape, type ProgramVersion } from "./api"
import { Screenshot } from "./Screenshot"

const frame = "rounded-xl ring-1 ring-border"

/** A version's screenshot, which "Run" replaces with the running program. */
export function Screen({
  programId,
  programName,
  version,
}: {
  programId: string
  programName: string
  version: ProgramVersion
}) {
  const [running, setRunning] = useState(false)

  return (
    <div className="flex max-w-sm flex-col gap-3">
      {running ? (
        <RunningProgram programId={programId} number={version.number} />
      ) : (
        <Screenshot
          programId={programId}
          programName={programName}
          version={version}
          className={frame}
        />
      )}
      {version.hasTape && (
        <Button
          variant={running ? "outline" : "default"}
          onClick={() => setRunning(!running)}
        >
          <HugeiconsIcon
            icon={running ? StopIcon : PlayIcon}
            strokeWidth={2}
            data-icon="inline-start"
          />
          {running ? "Stop" : "Run"}
        </Button>
      )}
    </div>
  )
}

function RunningProgram({
  programId,
  number,
}: {
  programId: string
  number: number
}) {
  const tape = useTape(programId, number)
  return <Emulator tape={tape.data} className={frame} />
}
