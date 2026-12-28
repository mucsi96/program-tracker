import { describe, expect, test } from "vitest"
import { lexSinclairBasic, type TokenKind } from "./sinclairBasic"

type Highlight = [Exclude<TokenKind, "text">, string]

const line = (text: string): Highlight => ["lineNumber", text]
const keyword = (text: string): Highlight => ["keyword", text]
const string = (text: string): Highlight => ["string", text]
const number = (text: string): Highlight => ["number", text]
const comment = (text: string): Highlight => ["comment", text]

/** Checks everything that is highlighted, and that the text is unchanged. */
function expectHighlights(listing: string, expected: Highlight[]) {
  const tokens = lexSinclairBasic(listing)

  expect(
    tokens
      .filter(({ kind }) => kind !== "text")
      .map(({ kind, text }) => [kind, text])
  ).toEqual(expected)
  expect(tokens.map(({ text }) => text).join("")).toBe(listing)
}

// The launcher writes the listings (basic.rs in mucsi96/zx-spectrum): block
// graphics as Unicode, user-defined graphics as \a to \u, a backslash as \\
// and every other code as \{n}.
describe("lexSinclairBasic", () => {
  test.each<[string, string, Highlight[]]>([
    [
      "Keyword inside a string",
      '10 PRINT "GO TO 10"',
      [line("10"), keyword("PRINT"), string('"GO TO 10"')],
    ],
    [
      "Comment",
      "20 REM PRINT 5",
      [line("20"), keyword("REM"), comment(" PRINT 5")],
    ],
    [
      "Unusual characters",
      '10 \\{16}\\{2}PRINT \\{17}\\{6}"▛▜ \\{16}\\{1}\\a\\u£©";\\aAT 1,2',
      [
        line("10"),
        keyword("PRINT"),
        string('"▛▜ \\{16}\\{1}\\a\\u£©"'),
        keyword("AT"),
        number("1"),
        number("2"),
      ],
    ],
  ])("%s", (_scenario, listing, expected) => {
    expectHighlights(listing, expected)
  })

  test.each<[string, Highlight[]]>([
    ["LET TOTAL=A", [keyword("LET")]],
    ["LET aTO=PRINTER", [keyword("LET")]],
    ["LET a1=b2c", [keyword("LET")]],
    ["LET a1TO=2", [keyword("LET"), number("2")]],
    ["print to", []],
    ["FOR n=1TO 9", [keyword("FOR"), number("1"), keyword("TO"), number("9")]],
    ["PRINT5", [keyword("PRINT"), number("5")]],
    ["PRINT a$(TO 3)", [keyword("PRINT"), keyword("TO"), number("3")]],
  ])("keywords next to names and digits: %s", expectHighlights)

  test.each<[string, Highlight[]]>([
    ["GO TO 10", [keyword("GO TO"), number("10")]],
    ["GOTO 10", [keyword("GOTO"), number("10")]],
    ["GO SUB 10", [keyword("GO SUB"), number("10")]],
    ["GOSUB 10", [keyword("GOSUB"), number("10")]],
    ["DEF FN a(x)=x", [keyword("DEF FN")]],
    ["PRINT FN a(x)", [keyword("PRINT"), keyword("FN")]],
    ['OPEN #4,"s"', [keyword("OPEN #"), number("4"), string('"s"')]],
    ["CLOSE #4", [keyword("CLOSE #"), number("4")]],
  ])("keywords of two words: %s", expectHighlights)

  test.each<[string, Highlight[]]>([
    ["LET a=VAL b$", [keyword("LET"), keyword("VAL")]],
    ["LET a$=VAL$ b$", [keyword("LET"), keyword("VAL$")]],
    [
      'IF INKEY$="" THEN STOP',
      [
        keyword("IF"),
        keyword("INKEY$"),
        string('""'),
        keyword("THEN"),
        keyword("STOP"),
      ],
    ],
    ["INPUT INT (PI*RND)", ["INPUT", "INT", "PI", "RND"].map(keyword)],
    [
      "IF a<>b AND c>=d OR e<=f",
      ["IF", "<>", "AND", ">=", "OR", "<="].map(keyword),
    ],
  ])("the longest keyword wins: %s", expectHighlights)

  test.each<[string, Highlight[]]>([
    [
      "LET a=BIN 00111100",
      [keyword("LET"), keyword("BIN"), number("00111100")],
    ],
    ["BEEP .5,1.25", [keyword("BEEP"), number(".5"), number("1.25")]],
    ["PAUSE 1.", [keyword("PAUSE"), number("1.")]],
    [
      "PRINT 1e5,2E-3,.5e+2",
      [keyword("PRINT"), number("1e5"), number("2E-3"), number(".5e+2")],
    ],
    ["PRINT 1e", [keyword("PRINT"), number("1")]],
    ["PRINT -7", [keyword("PRINT"), number("7")]],
  ])("numbers: %s", expectHighlights)

  test.each<[string, Highlight[]]>([
    ['PRINT "', [keyword("PRINT"), string('"')]],
    ['PRINT "say ""TO"" 5"', [keyword("PRINT"), string('"say ""TO"" 5"')]],
    [
      'PRINT "\\\\": GO TO 5',
      [keyword("PRINT"), string('"\\\\"'), keyword("GO TO"), number("5")],
    ],
    [
      'PRINT "REM": REM "TO',
      [keyword("PRINT"), string('"REM"'), keyword("REM"), comment(' "TO')],
    ],
    ["LET REMO=1", [keyword("LET"), number("1")]],
    ["REM", [keyword("REM")]],
  ])("strings and comments: %s", expectHighlights)

  test("strings and comments end with their line", () => {
    expectHighlights('10 PRINT "auf\n20 REM zu\n\n30 CLS\n', [
      line("10"),
      keyword("PRINT"),
      string('"auf'),
      line("20"),
      keyword("REM"),
      comment(" zu"),
      line("30"),
      keyword("CLS"),
    ])
  })

  test.each(["", "\n", "\\", "10", "Ä 😀 `\\", "10 CLS\r\n20 REM a\r\n"])(
    "keeps the text of %j",
    (listing) => {
      const tokens = lexSinclairBasic(listing)

      expect(tokens.map(({ text }) => text).join("")).toBe(listing)
    }
  )
})
