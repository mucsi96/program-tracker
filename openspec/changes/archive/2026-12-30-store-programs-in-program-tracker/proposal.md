# Proposal

## Why

My son's programs live as tapes on the SD card of his Spectrum, and only what he sends reaches Program Tracker.
A broken card loses everything else, and sending copies a program that then lives in two places. I want Program
Tracker to be the one place for all his programs. He still decides which ones I see: he marks them as favorites.

## What Changes

- The Spectrum's menu lists the programs stored in Program Tracker and opens them from there.
- `SAVE "name"` in Fuse stores the program in Program Tracker right away, with listing, tape and screenshot. The
  SD card holds no programs anymore.
- Sending is replaced by a favorite mark. F in the menu marks a program or removes the mark.
- The web app shows only favorites, always with their newest saved version and all earlier ones. A program without the
  mark can't be opened there either.
- Everything that is in Program Tracker today was sent on purpose, so it becomes a favorite.
- **BREAKING**: The Spectrum needs a connection. Without one, the menu can't open programs. A program saved
  then waits in memory and is lost if the Spectrum is switched off before the connection is back.
- **BREAKING**: A device token can read all programs, not only submit them.
- **BREAKING**: `POST /api/device/submissions` is removed once the Spectrum no longer uses it.
- Out of scope: deleting and renaming programs, opening earlier versions on the Spectrum, saving data or
  screens with `SAVE ... CODE`, `DATA` or `SCREEN$`, several Spectrums working on the same program, and showing me
  programs that aren't favorites.

## Capabilities

### New Capabilities

- `program-library`: the Spectrum's programs live in Program Tracker: listing, opening and saving them there, and
  what happens without a connection.
- `program-favorites`: marking programs on the Spectrum, and what the mark means for the web app.

### Modified Capabilities

- `program-submission`: saving on the Spectrum replaces sending. Screenshots belong to saved versions.
- `program-browsing`: the list shows only favorites.
- `device-auth`: what a device token gives access to.

## Impact

- `server/`: migration, `programs/`, the CSRF exemptions. `client/`: the text of the empty list. `test/`.
- `mucsi96/zx-spectrum`: `spectrum-launcher` loses the tapes folder and the outbox. The Fuse patch stays as it is.
- `mucsi96/p07`: three device routes are added to the gateway's exclusions, and one is removed at the end.
- The `auth` skill, `AGENTS.md`, `README.md` and the context in `openspec/config.yaml` describe the old route.
- Follows `translate-spectrum-menu` and `highlight-spectrum-menu-listings`. `show-favorites-in-spectrum-menu` builds on it.
