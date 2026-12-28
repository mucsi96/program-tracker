import { Copy01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { lexSinclairBasic, type TokenKind } from "./sinclairBasic"

/** The syntax colors of DESIGN.md. */
const tokenColors: Record<TokenKind, string | undefined> = {
  lineNumber: "text-muted-foreground",
  keyword: "text-link-hint",
  string: "text-success-soft",
  number: "text-warn-soft",
  comment: "text-muted-foreground",
  text: undefined,
}

/** A version's code, highlighted but exactly as submitted, with a button that copies it. */
export function Listing({ listing }: { listing: string }) {
  const [copyResult, setCopyResult] = useState("")

  async function copy() {
    try {
      await navigator.clipboard.writeText(listing)
      setCopyResult("Copied")
    } catch {
      // The browser can refuse access to the clipboard.
      setCopyResult("Could not copy")
    }
  }

  return (
    <section aria-labelledby="listing-title" className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <h2
          id="listing-title"
          className="mr-auto font-heading text-lg font-semibold text-strong-foreground"
        >
          Listing
        </h2>
        <span role="status" className="text-sm text-muted-foreground">
          {copyResult}
        </span>
        <Button variant="outline" onClick={copy}>
          <HugeiconsIcon
            icon={Copy01Icon}
            strokeWidth={2}
            data-icon="inline-start"
          />
          Copy listing
        </Button>
      </div>
      <pre className="rounded-xl border bg-card p-4 font-mono text-sm wrap-anywhere whitespace-pre-wrap text-card-foreground">
        <code>
          {lexSinclairBasic(listing).map(({ kind, text }, index) => (
            <span key={index} className={tokenColors[kind]}>
              {text}
            </span>
          ))}
        </code>
      </pre>
    </section>
  )
}
