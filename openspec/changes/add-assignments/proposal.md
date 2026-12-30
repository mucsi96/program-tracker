# Proposal

## Why

I want to send my son messages from Program Tracker, for example a small programming exercise, so that he finds them on his
Spectrum, reads them there and later prints them himself. He has to notice when something new has arrived.

Groups 1 to 3 built this for assignments only. Using it showed that general messages fit better, and that his keyboard
has no Page Up and Page Down keys to scroll with.

## What Changes

- The web app gets messages: write a message in Markdown with a preview, change it, delete it.
- The Spectrum's menu gets "Nachrichten", where he reads them on the screen, in German around my text. He uses only the arrow
  keys: left and right switch between list and text, up and down select or scroll.
- The menu shows how many messages are unread and highlights them in color.
- Later, he prints the selected message with one key on the Wi-Fi printer, as a clean A4 page.
- The signed-in owner needs a new role, `manageMessages`. It replaces `manageAssignments`.
- "Assignments" and "Aufgaben" disappear from the web app, the menu, the API and the database. What was sent is kept.
- Out of scope: answering, drafts, handing in or grading, linking a message with a program, showing in the web app what was
  read, marking as unread again, pictures in messages, PDF upload, translation of my text, and printing listings.
- Needs `store-programs-in-program-tracker`, which gives the Spectrum its connection to Program Tracker.

The change keeps the name `add-assignments`, because its branches and pull requests use it.

## Capabilities

### New Capabilities

- `messages`: writing messages in the web app, and noticing, reading and printing them on the Spectrum.

### Modified Capabilities

None. `device-auth` already covers every endpoint for devices.

## Impact

- `server/`: a table and `messages/`. `client/`: pages, a navigation in the header, `react-markdown` with `remark-gfm`.
- `mucsi96/zx-spectrum`: `spectrum-launcher` gets `pulldown-cmark`. For printing, the Pi gets the packages `cups` and
  `weasyprint`, and the printer has to be set up once.
- `mucsi96/p07`: the role and two more excluded device routes.
