export type TokenKind =
  "lineNumber" | "keyword" | "string" | "number" | "comment" | "text"

export type Token = { kind: TokenKind; text: string }

/**
 * The keywords of the Spectrum's ROM, and two spellings people type by habit.
 * REM is missing because it is matched together with its comment.
 */
// prettier-ignore
const keywords = [
  "RND", "INKEY$", "PI", "FN", "POINT", "SCREEN$", "ATTR", "AT", "TAB", "VAL$",
  "CODE", "VAL", "LEN", "SIN", "COS", "TAN", "ASN", "ACS", "ATN", "LN", "EXP",
  "INT", "SQR", "SGN", "ABS", "PEEK", "IN", "USR", "STR$", "CHR$", "NOT",
  "BIN", "OR", "AND", "<=", ">=", "<>", "LINE", "THEN", "TO", "STEP", "DEF FN",
  "CAT", "FORMAT", "MOVE", "ERASE", "OPEN #", "CLOSE #", "MERGE", "VERIFY",
  "BEEP", "CIRCLE", "INK", "PAPER", "FLASH", "BRIGHT", "INVERSE", "OVER",
  "OUT", "LPRINT", "LLIST", "STOP", "READ", "DATA", "RESTORE", "NEW", "BORDER",
  "CONTINUE", "DIM", "FOR", "GO TO", "GO SUB", "INPUT", "LOAD", "LIST", "LET",
  "PAUSE", "NEXT", "POKE", "PRINT", "PLOT", "RUN", "SAVE", "RANDOMIZE", "IF",
  "CLS", "DRAW", "CLEAR", "RETURN", "COPY", "GOTO", "GOSUB",
]

/** A keyword ending in a letter is part of a name when another letter follows. */
const wordEnd = "(?![A-Za-z])"

const keywordPattern = keywords
  .toSorted((a, b) => b.length - a.length) // VAL$ before VAL
  .map(
    (word) => word.replace("$", "\\$") + (/[A-Z]$/.test(word) ? wordEnd : "")
  )
  .join("|")

/**
 * One token, whose kind is the group that matched. What matches no group is
 * plain text, taken in whole codes and names so nothing inside them is
 * mistaken for a number or a keyword.
 */
const tokenPattern = new RegExp(
  [
    String.raw`(?<lineNumber>^ *\d+)`,
    String.raw`(?<rem>REM)${wordEnd}(?<comment>[^\n]*)`,
    `(?<keyword>${keywordPattern})`,
    String.raw`(?<string>"(?:[^"\n]|"")*"?)`,
    String.raw`(?<number>(?:\d+\.?\d*|\.\d+)(?:[eE][+\-]?\d+)?)`,
    String.raw`\\\{\d+\}`, // a colour code or other byte, such as \{16}
    String.raw`\\[a-u\\]`, // a user-defined graphic or a backslash
    "[A-Za-z][A-Za-z0-9]*",
    "[^]",
  ].join("|"),
  "gmu"
)

/** The kinds that are a group of their own in the pattern. */
const tokenKinds = ["lineNumber", "keyword", "string", "number"] as const

/**
 * Splits a Sinclair BASIC listing, as the Spectrum's launcher writes it, into
 * tokens to highlight. Their texts joined together are the listing.
 */
export function lexSinclairBasic(listing: string): Token[] {
  const tokens: Token[] = []
  for (const { 0: text, groups = {} } of listing.matchAll(tokenPattern)) {
    const { rem, comment, ...kinds } = groups
    const kind = tokenKinds.find((kind) => kinds[kind] !== undefined)
    if (rem !== undefined) {
      tokens.push({ kind: "keyword", text: rem })
      if (comment) tokens.push({ kind: "comment", text: comment })
    } else if (kind) {
      tokens.push({ kind, text })
    } else {
      const last = tokens.at(-1)
      if (last?.kind === "text") last.text += text
      else tokens.push({ kind: "text", text })
    }
  }
  return tokens
}
