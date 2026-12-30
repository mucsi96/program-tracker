# Design

## Context

- `store-programs-in-program-tracker` leaves `tracker.rs` in the launcher, which reads from Program Tracker with the device
  token, and device routes on exact paths.
- The owner's worksheets in `zx-spectrum/spectrum-basic-challenges` show what longer messages look like: headings, bold text,
  lists, quotes, code blocks, rules and one table.
- The launcher runs in the Linux text console, so it can show formatted text, but no page preview or PDF.
- The printer is on the Wi-Fi and speaks AirPrint. CUPS supports such printers without a driver (`-m everywhere`).

## Goals / Non-Goals

**Goals:**

- Markdown is the only stored form. Screen and paper are made from it where they are needed.

**Non-Goals:**

- No worksheet templates and no print settings. A4, one copy, one layout.

## Decisions

### From assignments to messages

Groups 1 to 3 are in production under the name "assignments". The name changes everywhere instead of only in what is shown, so
code and screen don't use two words for one thing.

- A migration renames the table and its constraints, so what was sent is kept.
- `p07` gets the new role and routes next to the old ones first, and loses the old ones last.
- The server doesn't answer the old route for a while. Between the server's deployment and the launcher's installation, the
  Spectrum can't show messages. Its programs aren't affected.

### Server and API

Table `messages`: `id uuid`, `title text`, `text text`, `sent_at timestamptz`, `read boolean`, false at first. The backup in p07
includes the whole schema, so it needs no change. Changing a message overwrites it, because no one needs its history.

| Method | Path | Access |
| --- | --- | --- |
| GET, POST | `/api/messages` | `manageMessages` |
| GET, PUT, DELETE | `/api/messages/{id}` | `manageMessages` |
| GET | `/api/device/messages` | device token; all with their texts and `read`, newest first |
| PUT | `/api/device/messages/read` | device token; `{"id": ...}`, marks one as read |

A role of its own follows the `auth` skill, one per area. The device route returns everything at once, like the programs. The ID
is in the body as in `PUT /api/device/programs/favorite`, because the gateway excludes only exact paths. Marking an unknown ID
succeeds, because the message was deleted in the meantime.

*Keeping what was read on the Pi* would need no route, but everything would be unread again after setting up its card anew.

### Web app

- `/messages`, `/messages/new`, `/messages/{id}` and `/messages/{id}/edit`. The header gets a navigation with "Programs" and
  "Messages", not "Inbox", because the owner only sends them there.
- The form shows the text and its preview side by side, and below each other on a phone.
- `react-markdown` with `remark-gfm` renders to React elements without `dangerouslySetInnerHTML`. HTML stays text by default,
  and `img` is replaced by its description. Writing a Markdown renderer isn't worth it.
- `submissionDay()` already writes "today" and "6 days ago", and is used for the day of sending.

### Reading on the screen

`pulldown-cmark` (MSRV 1.71, the launcher needs 1.85) reads Markdown. One pure function turns its events into
styled ratatui lines: headings bold and yellow, bold as bold, bullets as `•`, code in green with its spaces,
tables with padded columns, quotes with a bar. I don't use a ready ratatui Markdown widget, because it would tie the launcher's
ratatui version to it for about a hundred lines of code.

The list stays on the left and the text on the right. One of them is active and has a highlighted border:

| Key | List is active | Text is active |
| --- | --- | --- |
| Up, Down | selects a message | scrolls by one line, repeated while the key is held |
| Right | switches to the text | |
| Left | | switches to the list |
| Esc | back to the menu | back to the menu |

The key help names only the keys that do something there. Page Up and Page Down are removed.

### Unread messages

- **A message is read once he switches to its text with Right.** The text is already visible while he moves through the list. If
  that counted, passing a message would make it read.
- The menu's entry reads "Nachrichten (2)" in bold green while two are unread, and "Nachrichten" in the usual color otherwise.
  Yellow already means selected or shared. In the list, unread messages are bold green with a `•` before the title, so color isn't
  the only sign.
- The launcher loads the messages when it starts, when Fuse is closed, when "Nachrichten" is opened and once a minute, in a
  thread like the one for the programs. The selected message stays selected by its ID when others arrive.
- The count changes at once. If Program Tracker can't be reached, the launcher keeps the mark in memory and sends it later. If the
  Spectrum is switched off before that, the message is unread again, which does no harm.
- Correcting a message doesn't make it unread. To point out a change, I send a new one.
- Messages sent before this exists count as unread.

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

- [WeasyPrint is Python and may take several seconds on a Pi 3B] → 7.1 measures it on the Pi first. The menu says that it is
  preparing the page and stays usable. If it takes over 20 seconds, the plan is revised before 7.2.
- [CUPS could slow down the trimmed boot] → 7.1 compares `systemd-analyze` before and after. CUPS can start on
  demand through its socket.
- [A printed page can't be seen before it is sent] → The web preview shows the structure, and 7.3 prints a real worksheet.
- [The menu asks Program Tracker every minute] → It is one small request from one device.
- [He could print the same page many times] → One job at a time. More is a matter for parents.
- [The printer gets a new address] → It is set up by its network name, not by its IP address.
