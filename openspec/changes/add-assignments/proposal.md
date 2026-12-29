# Proposal

## Why

I write small programming exercises for my son and have to print them and bring them to him. I want to send an
assignment from Program Tracker, so that he finds it on his Spectrum, reads it there and prints it himself.

## What Changes

- The web app gets a page for assignments: write one in Markdown with a preview, change it, delete it.
- The Spectrum's menu gets "Aufgaben", where he reads them on the screen, in German around my text.
- He prints the selected assignment with one key on the Wi-Fi printer, as a clean A4 page.
- The signed-in owner needs a new role, `manageAssignments`.
- Out of scope: drafts, handing in or grading, linking an assignment with a program, a mark for new or read ones, pictures
  in assignments, PDF upload, translation of my text, and printing listings.
- Needs `store-programs-in-program-tracker`, which gives the Spectrum its connection to Program Tracker.

## Capabilities

### New Capabilities

- `assignments`: writing assignments in the web app, and reading and printing them on the Spectrum.

### Modified Capabilities

None. `device-auth` already covers every endpoint for devices.

## Impact

- `server/`: a table and `assignments/`. `client/`: pages, a navigation in the header, `react-markdown` with `remark-gfm`.
- `mucsi96/zx-spectrum`: `spectrum-launcher` gets `pulldown-cmark`. The Pi gets the packages `cups` and `weasyprint`,
  and the printer has to be set up once.
- `mucsi96/p07`: the role and one more excluded device route.
