import { useId, useRef, useState, type FormEvent } from "react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"
import { ApiError } from "@/lib/api"
import { navigate } from "@/lib/location"
import { useSendAssignment } from "./api"
import { Markdown } from "./Markdown"

export function NewAssignmentPage() {
  const send = useSendAssignment()
  const [title, setTitle] = useState("")
  const [text, setText] = useState("")
  const [titleMissing, setTitleMissing] = useState(false)
  const [textMissing, setTextMissing] = useState(false)
  const titleRef = useRef<HTMLInputElement>(null)
  const textRef = useRef<HTMLTextAreaElement>(null)
  const id = useId()

  function submit(event: FormEvent) {
    event.preventDefault()
    const noTitle = !title.trim()
    const noText = !text.trim()
    setTitleMissing(noTitle)
    setTextMissing(noText)
    if (noTitle) {
      titleRef.current?.focus()
    } else if (noText) {
      textRef.current?.focus()
    } else {
      send.mutate(
        { title, text },
        { onSuccess: () => navigate("/assignments") }
      )
    }
  }

  return (
    <form
      noValidate
      onSubmit={submit}
      aria-labelledby={`${id}-heading`}
      className="flex flex-col gap-6"
    >
      <h1
        id={`${id}-heading`}
        className="font-heading text-2xl font-semibold text-strong-foreground"
      >
        New assignment
      </h1>
      <Field data-invalid={titleMissing}>
        <FieldLabel htmlFor={`${id}-title`}>Title</FieldLabel>
        <Input
          id={`${id}-title`}
          ref={titleRef}
          autoComplete="off"
          value={title}
          onChange={(event) => {
            setTitle(event.target.value)
            setTitleMissing(false)
          }}
          aria-required
          aria-invalid={titleMissing}
          aria-errormessage={titleMissing ? `${id}-title-error` : undefined}
        />
        {titleMissing && (
          <FieldError id={`${id}-title-error`}>Enter a title.</FieldError>
        )}
      </Field>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-2">
        <Field data-invalid={textMissing}>
          <FieldLabel htmlFor={`${id}-text`}>Text</FieldLabel>
          <Textarea
            id={`${id}-text`}
            ref={textRef}
            className="min-h-64 flex-1 font-mono lg:min-h-96"
            value={text}
            onChange={(event) => {
              setText(event.target.value)
              setTextMissing(false)
            }}
            aria-required
            aria-invalid={textMissing}
            aria-errormessage={textMissing ? `${id}-text-error` : undefined}
            aria-describedby={`${id}-text-hint`}
          />
          {textMissing && (
            <FieldError id={`${id}-text-error`}>Enter a text.</FieldError>
          )}
          <FieldDescription id={`${id}-text-hint`}>
            Written in Markdown.
          </FieldDescription>
        </Field>
        <section
          aria-labelledby={`${id}-preview`}
          className="flex min-w-0 flex-col gap-3"
        >
          <h2
            id={`${id}-preview`}
            className="text-sm leading-snug font-medium text-strong-foreground"
          >
            Preview
          </h2>
          <div className="flex-1 rounded-lg border p-4">
            {text.trim() ? (
              <Markdown text={text} />
            ) : (
              <p className="text-sm text-muted-foreground">
                Nothing to preview yet.
              </p>
            )}
          </div>
        </section>
      </div>
      {send.isError && (
        <Alert variant="destructive">
          <AlertTitle>Could not send the assignment</AlertTitle>
          <AlertDescription>
            {send.error instanceof ApiError && send.error.reason
              ? `${send.error.reason}.`
              : "Try again."}
          </AlertDescription>
        </Alert>
      )}
      <Button
        type="submit"
        className="self-start"
        disabled={send.isPending}
        focusableWhenDisabled
      >
        {send.isPending && <Spinner />}
        Send
      </Button>
    </form>
  )
}
