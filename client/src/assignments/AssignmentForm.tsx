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
import type { AssignmentContent } from "./api"
import { Markdown } from "./Markdown"

/** Title and text with a preview. What was written stays when storing it fails. */
export function AssignmentForm({
  heading,
  action,
  initial = { title: "", text: "" },
  isPending,
  error,
  onSubmit,
}: {
  heading: string
  /** The button's text, such as "Send". */
  action: string
  initial?: AssignmentContent
  isPending: boolean
  /** Why the last attempt failed. */
  error: Error | null
  /** Called only when both are filled in. */
  onSubmit: (content: AssignmentContent) => void
}) {
  const [title, setTitle] = useState(initial.title)
  const [text, setText] = useState(initial.text)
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
      onSubmit({ title, text })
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
        {heading}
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
      {error && (
        <Alert variant="destructive">
          <AlertTitle>
            Could not {action.toLowerCase()} the assignment
          </AlertTitle>
          <AlertDescription>
            {error instanceof ApiError && error.reason
              ? `${error.reason}.`
              : "Try again."}
          </AlertDescription>
        </Alert>
      )}
      <Button
        type="submit"
        className="self-start"
        disabled={isPending}
        focusableWhenDisabled
      >
        {isPending && <Spinner />}
        {action}
      </Button>
    </form>
  )
}
