import ReactMarkdown, { type Components } from "react-markdown"
import remarkGfm from "remark-gfm"

const headingStyle =
  "font-heading font-semibold text-strong-foreground not-first:mt-3"

/**
 * Headings start at level 2, below the page's own. A picture is replaced by
 * its description, so nothing is loaded from outside.
 */
const components: Components = {
  h1: ({ children }) => (
    <h2 className={`${headingStyle} text-xl`}>{children}</h2>
  ),
  h2: ({ children }) => (
    <h3 className={`${headingStyle} text-lg`}>{children}</h3>
  ),
  h3: ({ children }) => (
    <h4 className={`${headingStyle} text-base`}>{children}</h4>
  ),
  h4: ({ children }) => <h5 className={headingStyle}>{children}</h5>,
  h5: ({ children }) => <h6 className={headingStyle}>{children}</h6>,
  h6: ({ children }) => <h6 className={headingStyle}>{children}</h6>,
  strong: ({ children }) => (
    <strong className="font-semibold text-strong-foreground">{children}</strong>
  ),
  a: ({ href, children }) => (
    <a
      href={href}
      className="rounded-sm text-link underline underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-ring"
    >
      {children}
    </a>
  ),
  img: ({ alt }) => <span className="text-muted-foreground">{alt}</span>,
  ul: ({ children }) => (
    <ul className="flex list-disc flex-col gap-1 pl-6">{children}</ul>
  ),
  ol: ({ start, children }) => (
    <ol start={start} className="flex list-decimal flex-col gap-1 pl-6">
      {children}
    </ol>
  ),
  blockquote: ({ children }) => (
    <blockquote className="flex flex-col gap-3 border-l-4 pl-4 text-muted-foreground">
      {children}
    </blockquote>
  ),
  hr: () => <hr className="my-3" />,
  code: ({ children }) => (
    <code className="rounded-sm bg-muted px-1 py-0.5 font-mono text-[0.9em]">
      {children}
    </code>
  ),
  // Scrolls sideways, because wrapping would change a program's lines.
  pre: ({ children }) => (
    <pre className="overflow-x-auto rounded-xl border bg-card p-4 text-card-foreground *:[code]:bg-transparent *:[code]:p-0">
      {children}
    </pre>
  ),
  table: ({ children }) => (
    <div className="overflow-x-auto">
      <table className="border-collapse">{children}</table>
    </div>
  ),
  th: ({ style, children }) => (
    <th
      style={style}
      className="border bg-card px-3 py-2 text-left font-semibold text-strong-foreground"
    >
      {children}
    </th>
  ),
  td: ({ style, children }) => (
    <td style={style} className="border px-3 py-2">
      {children}
    </td>
  ),
}

/** An assignment's text, formatted. HTML in it stays text. */
export function Markdown({ text }: { text: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-3 text-sm/relaxed wrap-anywhere">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {text}
      </ReactMarkdown>
    </div>
  )
}
