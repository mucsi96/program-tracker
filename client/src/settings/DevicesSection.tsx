import { ComputerIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { useId, useRef, useState, type FormEvent } from "react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import {
  useCreateDeviceToken,
  useDeviceTokens,
  useRevokeDeviceToken,
  type DeviceToken,
} from "./api"

export function DevicesSection() {
  return (
    <section aria-labelledby="devices-title" className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h2
          id="devices-title"
          className="font-heading text-lg font-semibold text-strong-foreground"
        >
          Devices
        </h2>
        <p className="text-sm text-muted-foreground">
          A Spectrum sends its programs with a token. Create one per device, and
          revoke it when the device is no longer used.
        </p>
      </div>
      <CreateToken />
      <DeviceList />
    </section>
  )
}

/** The form for a new token, and the dialog that shows the token once. */
function CreateToken() {
  const create = useCreateDeviceToken()
  const [name, setName] = useState("")
  const [nameMissing, setNameMissing] = useState(false)
  const nameRef = useRef<HTMLInputElement>(null)
  const nameId = useId()
  const errorId = useId()

  function submit(event: FormEvent) {
    event.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) {
      setNameMissing(true)
      nameRef.current?.focus()
      return
    }
    create.mutate(trimmed, { onSuccess: () => setName("") })
  }

  return (
    <>
      <form
        noValidate
        onSubmit={submit}
        aria-label="Add a device"
        className="flex flex-col gap-3"
      >
        <div className="flex flex-wrap items-start gap-3">
          <Field data-invalid={nameMissing} className="max-w-sm">
            <FieldLabel htmlFor={nameId}>Name</FieldLabel>
            <Input
              id={nameId}
              ref={nameRef}
              placeholder="For example ZX Spectrum"
              autoComplete="off"
              value={name}
              onChange={(event) => {
                setName(event.target.value)
                setNameMissing(false)
              }}
              aria-required
              aria-invalid={nameMissing}
              aria-errormessage={nameMissing ? errorId : undefined}
            />
            {nameMissing && (
              <FieldError id={errorId}>Enter a name for the device.</FieldError>
            )}
          </Field>
          {/* Level with the input, below the height of its label. */}
          <Button
            type="submit"
            className="sm:mt-8"
            disabled={create.isPending}
            focusableWhenDisabled
          >
            {create.isPending && <Spinner />}
            Create token
          </Button>
        </div>
        {create.isError && (
          <Alert variant="destructive" className="max-w-xl">
            <AlertTitle>Could not create the token</AlertTitle>
            <AlertDescription>Try again.</AlertDescription>
          </Alert>
        )}
      </form>
      {/* Only Done, the close button and Escape close it: a click beside it
          would lose the token. */}
      <Dialog
        open={create.isSuccess}
        onOpenChange={(open) => {
          if (!open) create.reset()
        }}
        disablePointerDismissal
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Token created</DialogTitle>
            <DialogDescription>
              Copy the token to the device now. It is not shown again.
            </DialogDescription>
          </DialogHeader>
          {create.data && <CreatedToken token={create.data.token} />}
          <DialogFooter>
            <DialogClose render={<Button />}>Done</DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}

function CreatedToken({ token }: { token: string }) {
  const [copyResult, setCopyResult] = useState("")
  const tokenId = useId()

  async function copy() {
    try {
      await navigator.clipboard.writeText(token)
      setCopyResult("Copied")
    } catch {
      // The browser can refuse access to the clipboard.
      setCopyResult("Could not copy")
    }
  }

  return (
    <Field>
      <FieldLabel htmlFor={tokenId}>Token</FieldLabel>
      <Input
        id={tokenId}
        readOnly
        value={token}
        className="font-mono"
        onFocus={(event) => event.target.select()}
      />
      <div className="flex items-center gap-3">
        <Button variant="outline" onClick={copy}>
          Copy token
        </Button>
        <span role="status" className="text-sm text-muted-foreground">
          {copyResult}
        </span>
      </div>
    </Field>
  )
}

function DeviceList() {
  const devices = useDeviceTokens()

  if (devices.isPending) {
    return (
      <div className="flex justify-center p-12">
        <Spinner className="size-8" />
      </div>
    )
  }

  if (devices.isError) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Could not load the devices</AlertTitle>
        <AlertDescription>Reload the page to try again.</AlertDescription>
      </Alert>
    )
  }

  if (devices.data.length === 0) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <HugeiconsIcon icon={ComputerIcon} strokeWidth={2} />
          </EmptyMedia>
          <EmptyTitle>No devices yet</EmptyTitle>
          <EmptyDescription>
            Create a token, then enter it on the Spectrum.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    )
  }

  return (
    <ul aria-labelledby="devices-title" className="flex flex-col gap-3">
      {devices.data.map((device) => (
        <Device key={device.id} device={device} />
      ))}
    </ul>
  )
}

function Device({
  device: { id, name, createdAt, lastUsedAt },
}: {
  device: DeviceToken
}) {
  return (
    <li className="flex flex-col gap-3 rounded-xl border bg-card p-4 text-sm text-card-foreground md:flex-row md:items-center md:gap-6">
      <h3 className="min-w-0 flex-1 font-medium wrap-anywhere text-strong-foreground">
        {name}
      </h3>
      {/* Fixed columns from md up, so the entries line up like a table. */}
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 md:grid-flow-col md:grid-cols-[11rem_11rem] md:grid-rows-2">
        <dt className="text-muted-foreground">Created</dt>
        <dd>
          <DateTime value={createdAt} />
        </dd>
        <dt className="text-muted-foreground">Last used</dt>
        <dd>{lastUsedAt ? <DateTime value={lastUsedAt} /> : "Never"}</dd>
      </dl>
      <RevokeButton id={id} name={name} />
    </li>
  )
}

function RevokeButton({ id, name }: Pick<DeviceToken, "id" | "name">) {
  const revoke = useRevokeDeviceToken()
  const [confirming, setConfirming] = useState(false)

  return (
    <AlertDialog
      open={confirming}
      onOpenChange={(open) => {
        setConfirming(open)
        // An earlier failure is not shown again.
        if (open) revoke.reset()
      }}
    >
      <AlertDialogTrigger
        render={
          <Button
            variant="outline"
            size="sm"
            className="self-start md:self-center"
          />
        }
        aria-label={`Revoke ${name}`}
      >
        Revoke
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="wrap-anywhere">
            Revoke {name}?
          </AlertDialogTitle>
          <AlertDialogDescription>
            The device can no longer send programs. The programs it already sent
            are kept.
          </AlertDialogDescription>
        </AlertDialogHeader>
        {revoke.isError && (
          <Alert variant="destructive">
            <AlertTitle>Could not revoke the token</AlertTitle>
            <AlertDescription>Try again.</AlertDescription>
          </Alert>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={revoke.isPending}
            focusableWhenDisabled
            onClick={() =>
              revoke.mutate(id, { onSuccess: () => setConfirming(false) })
            }
          >
            {revoke.isPending && <Spinner />}
            Revoke token
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

const dateTimeFormat = new Intl.DateTimeFormat(undefined, {
  dateStyle: "medium",
  timeStyle: "short",
})

function DateTime({ value }: { value: string }) {
  return <time dateTime={value}>{dateTimeFormat.format(new Date(value))}</time>
}
