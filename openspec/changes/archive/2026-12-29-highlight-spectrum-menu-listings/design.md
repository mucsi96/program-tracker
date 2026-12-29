# Design

## Context

`basic::to_text` turns the bytes of a program into the listing the menu shows. In these bytes the Spectrum's ROM
has already done the analysis: keywords are single bytes from 0xA5 up, and a number is followed by 0x0E and its
value. The web app only gets text and needs the lexer in `sinclairBasic.ts`.

## Goals / Non-Goals

**Goals:**

- One place that knows how a program is written out, so text and colors can't disagree.

**Non-Goals:**

- No port of `sinclairBasic.ts` to Rust, and no highlighting library.

## Decisions

- **Color from the bytes, not from the text.** The function that writes a line out returns its pieces with a kind,
  `(Kind, String)`. `to_text` joins them, so its result and what is sent to Program Tracker stay the same, and
  the menu gives them colors. A lexer over the text would have to guess what the bytes already say.
- **A number is colored from its digits, not from the 0x0E.** The marker comes after the digits, so the piece is
  closed when it is reached: the digits, dot and exponent just written become the number. That is also why `a1`
  isn't one, since the ROM puts no marker there. Digits after `BIN` do get one.
- **Colors by role, as in `DESIGN.md`**, with what the Linux console has. `stripes.rs` already gives it the
  Spectrum's bright colors.

| Kind | Web app | Menu |
| --- | --- | --- |
| Keyword | `link-hint` (blue) | cyan |
| String | `success-soft` | green |
| Number | `warn-soft` | yellow |
| Line number, comment | `ink-muted` | gray |
| Everything else | `ink` | white |

## Risks / Trade-offs

- [Listing and web app could color a rare case differently, such as a number typed without the ROM] → Harmless.
  The menu is then closer to what the Spectrum really does.
- [`store-programs-in-program-tracker` changes where programs come from] → It gets the tape along with the
  listing, so the bytes remain available.
