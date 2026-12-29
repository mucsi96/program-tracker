# Design

## Context

- `store-programs-in-program-tracker` leaves `tracker.rs` in the launcher, which reads from Program Tracker with the device
  token, and device routes on exact paths.
- The owner's worksheets in `zx-spectrum/spectrum-basic-challenges` show what assignments look like: headings, bold text,
  lists, quotes, code blocks, rules and one table.
- The launcher runs in the Linux text console, so it can show formatted text, but no page preview or PDF.
- The printer is on the Wi-Fi and speaks AirPrint. CUPS supports such printers without a driver (`-m everywhere`).

## Goals / Non-Goals

**Goals:**

- Markdown is the only stored form. Screen and paper are made from it where they are needed.

**Non-Goals:**

- No worksheet templates and no print settings. A4, one copy, one layout.

## Decisions

### Server and API

Table `assignments`: `id uuid`, `title text`, `text text`, `sent_at timestamptz`. The backup in p07 includes the whole schema, so
it needs no change. Changing an assignment overwrites it, because no one needs its history.

| Method | Path | Access |
| --- | --- | --- |
| GET, POST | `/api/assignments` | `manageAssignments` |
| GET, PUT, DELETE | `/api/assignments/{id}` | `manageAssignments` |
| GET | `/api/device/assignments` | device token; all with their texts, newest first |

A role of its own follows the `auth` skill, one per area. The device route returns everything at once, like the programs.

### Web app

- `/assignments`, `/assignments/new`, `/assignments/{id}` and `/assignments/{id}/edit`. The header gets a navigation with
  "Programs" and "Assignments".
- The form shows the text and its preview side by side, and below each other on a phone.
- `react-markdown` with `remark-gfm` renders to React elements without `dangerouslySetInnerHTML`. HTML stays text by default,
  and `img` is replaced by its description. Writing a Markdown renderer isn't worth it.
- `submissionDay()` already writes "today" and "6 days ago", and is used for the day of sending.

### Reading on the screen

`pulldown-cmark` (MSRV 1.71, the launcher needs 1.85) reads Markdown. One pure function turns its events into
styled ratatui lines: headings bold and yellow, bold as bold, bullets as `•`, code in green with its spaces,
tables with padded columns, quotes with a bar. I don't use a ready ratatui Markdown widget, because it would tie the launcher's
ratatui version to it for about a hundred lines of code.

### Printing: HTML on the Pi, WeasyPrint, `lp`

`Markdown → HTML (pulldown-cmark) → PDF (weasyprint) → lp`, in a thread.

- **WeasyPrint** is packaged in Debian 13 (62.3) and lays out pages properly: margins, page numbers, page breaks that
  don't split a code block, fonts with umlauts. The style is one small CSS file inside the launcher.
- *PDF made by the server* would allow a preview in the web app, but needs a typesetting library and fonts in the
  server image for something only the Pi uses.
- *Text sent straight to CUPS* would need no package, but prints everything in one typewriter font.
- HTML and images are filtered out of the event stream before it becomes HTML, so WeasyPrint gets no address it could load. This
  matters because it would also read `file://` addresses on the Pi.
- **`lp` to the default printer.** The printer is set up once with `lpadmin`, so its address doesn't appear in the launcher or
  this public repo. `lp` returns once CUPS has the job. CUPS then waits for a printer that is off, which is why the menu says
  "ist unterwegs zum Drucker" and not "gedruckt".
- The PDF lives only in the pipe between the two programs and isn't written to the card.

## Risks / Trade-offs

- [WeasyPrint is Python and may take several seconds on a Pi 3B] → 4.1 measures it on the Pi first. The menu says that it is
  preparing the page and stays usable. If it takes over 20 seconds, the plan is revised before 4.2.
- [CUPS could slow down the trimmed boot] → 4.1 compares `systemd-analyze` before and after. CUPS can start on
  demand through its socket.
- [A printed page can't be seen before it is sent] → The web preview shows the structure, and 4.3 prints a real worksheet.
- [He could print the same page many times] → One job at a time. More is a matter for parents.
- [The printer gets a new address] → It is set up by its network name, not by its IP address.
