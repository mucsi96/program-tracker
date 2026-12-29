import { PlayIcon, StopIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { useEffect, useEffectEvent, useState } from "react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Emulator } from "@/emulator/Emulator"
import { useTape, type ProgramVersion } from "./api"
import { Screenshot } from "./Screenshot"

const frame = "rounded-xl ring-1 ring-border"

const buttonTexts = { stopped: "Run", running: "Stop", failed: "Try again" }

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
  const [state, setState] = useState<"stopped" | "running" | "failed">(
    "stopped"
  )
  const running = state === "running"

  return (
    <div className="flex max-w-sm flex-col gap-3">
      {running ? (
        <RunningProgram
          programId={programId}
          number={version.number}
          onFailure={() => setState("failed")}
        />
      ) : (
        <Screenshot
          programId={programId}
          programName={programName}
          version={version}
          className={frame}
        />
      )}
      {state === "failed" && (
        <Alert variant="destructive">
          <AlertTitle>Could not start the emulator</AlertTitle>
          <AlertDescription>
            The emulator or the program did not load.
          </AlertDescription>
        </Alert>
      )}
      {version.hasTape && (
        <Button
          variant={running ? "outline" : "default"}
          onClick={() => setState(running ? "stopped" : "running")}
        >
          <HugeiconsIcon
            icon={running ? StopIcon : PlayIcon}
            strokeWidth={2}
            data-icon="inline-start"
          />
          {buttonTexts[state]}
        </Button>
      )}
    </div>
  )
}

function RunningProgram({
  programId,
  number,
  onFailure,
}: {
  programId: string
  number: number
  onFailure: () => void
}) {
  const tape = useTape(programId, number)
  const fail = useEffectEvent(onFailure)
  useEffect(() => {
    if (tape.isError) fail()
  }, [tape.isError])

  return <Emulator tape={tape.data} onFailure={onFailure} className={frame} />
}
