# Design

## Context

The texts are string literals in `menu.rs`, plus reasons that other modules return for display: `settings.rs`
(`Result<Server, String>`), `outbox.rs` (`Outcome::Refused(String)` with the server's English message) and
`anyhow` errors of `basic.rs` and `tape.rs`. The last ones are also what the command line prints.

## Goals / Non-Goals

**Goals:**

- German where he looks, with as little machinery as possible.

**Non-Goals:**

- No translation library, message catalogue or language setting. There is one language.

## Decisions

- **German literals in place.** Each text is used once, so a catalogue would only add a jump. `settings.rs` and
  the outcomes are shown only in the menu, so they become German where they are written.
- **The command line stays English.** It is for me, as is the README. The menu therefore doesn't show the
  `anyhow` texts of `basic.rs` and `tape.rs`, but one German sentence for what he tried, such as "Das Programm
  auf dieser Kassette kann ich nicht lesen."
- **`Outcome::Refused` loses its reason.** The server's reasons are for developers, and the launcher never
  builds a program that gets one in normal use. Translating them by their text would break silently whenever the server's
  wording changes. The reason can still be found by sending the same program with `curl`.
- **A waiting file that can't be read is its own outcome,** `Outcome::Unreadable`. It was a `Refused` before, but
  Program Tracker was never asked, so the menu says "Ich kann NAME nicht senden."
- **Texts address him with "du"**, short and in the present tense, like the worksheets in
  `spectrum-basic-challenges`.

| Now | German |
| --- | --- |
| Programs / New program / Shut down | Programme / Neues Programm / Ausschalten |
| Start with an empty Spectrum. | Starte mit einem leeren Spectrum. |
| Turn the Spectrum off. | Schalte den Spectrum aus. |
| Up/Down: choose, Enter: start, S: send, F10 in Fuse: come back | Hoch/Runter: wählen, Enter: starten, S: senden, F10 in Fuse: zurück |
| NAME was sent! | NAME wurde gesendet! |
| No connection. NAME will be sent later. | Keine Verbindung. NAME wird später gesendet. |
| The Spectrum is not connected to Program Tracker. Ask a grown-up. | Der Spectrum ist nicht mit Program Tracker verbunden. Frag einen Erwachsenen. |

The console font of the Pi, `Lat15-Fixed16`, contains the umlauts, ß, „“ and –. This was checked in the font file
of Debian 13 on 2026-12-29.

## Risks / Trade-offs

- [The Pi may use another console font] → 1.2 checks the umlauts on the screen.
- [An English text is overlooked] → A unit test covers the messages for every outcome, and 1.2 walks through
  every screen.
- [German lines are longer than the status line] → The longest sentence with a program name of ten characters
  has to fit in the screen's width, which a unit test checks for 80 columns. Otherwise the status line gets a second row.
