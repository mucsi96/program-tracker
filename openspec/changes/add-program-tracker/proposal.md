# Proposal

## Why

My son writes BASIC programs on his ZX Spectrum, a Raspberry Pi that boots into the Fuse emulator. I want
to see what he makes and how he progresses without sitting at his machine. Today the Spectrum's menu can
only push a listing to a public GitHub repo, which shows plain text, has no picture of what the program
does, and exposes a child's programs to everyone. Program Tracker has no code yet, so this change also
brings up the API, the web app and their hosting.

## What Changes

- New Rust API (`server/`): Axum on Tokio, PostgreSQL through Diesel, deployed to the platform Kubernetes
  cluster as the delivery skill describes.
- New React web app (`client/`): a list of programs with their screenshot and friendly submission day
  ("today", "yesterday", "3 days ago"), and a page per program with the highlighted listing and every
  earlier version.
- A submission endpoint for devices, outside the web sign-in, authenticated by a device token. It follows
  Learn Language's KOReader endpoint, with Film Tracker's hashed and revocable keys. Tokens are managed
  under Settings.
- Sending a program again under the same name adds a version. Sending it unchanged does not.
- A Run button that plays the submitted program in a ZX Spectrum emulator on the page (JSSpeccy 3).
- The language is stored with each program. Sinclair BASIC is the only one for now.
- Work outside this repo:
  - `zx-spectrum`: `spectrum-launcher` sends programs to Program Tracker instead of pushing them to
    GitHub. **BREAKING** for that repo: sent programs no longer land in `programs/`, which stays as the
    hand-picked source of the memory cards. The Fuse patch also saves the last screen on exit.
  - `p07`: register Program Tracker at `programs.<dns zone>`: database schema, Key Vault, app
    registrations with the `readPrograms` and `manageDevices` roles, forward auth with the excluded device
    route, static website storage, backup, PostgreSQL shell and Observatory inventory.
- Out of scope: other languages, editing or deleting programs in the web app, comments, notifications,
  accounts for the child, taking screenshots in the browser, and importing what is already in
  `zx-spectrum/programs`.

## Capabilities

### New Capabilities

- `device-auth`: creating, listing and revoking device tokens, and authenticating devices with them.
- `program-submission`: what a device sends, how it becomes a program or a new version, and what is
  refused.
- `program-browsing`: the program list, the program page, versions, submission days, screenshots and
  syntax highlighting.
- `program-running`: running a submitted program in the browser.

### Modified Capabilities

None. There are no existing specs.

## Impact

- New code: `server/`, `client/`, `test/`, plus `.github/` and `scripts/` from the delivery templates.
- New third-party component: JSSpeccy 3.2 (GPL-3.0), downloaded at build time from its GitHub release with
  a pinned checksum and served unchanged as a separate page with its licence. It includes the Spectrum
  ROMs, which Amstrad allows to be redistributed.
- Other repositories: `zx-spectrum` and `p07`. Fuse has to be rebuilt once on the Pi for screenshots.
