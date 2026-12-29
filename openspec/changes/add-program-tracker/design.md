# Design

## Context

The repo has only the project setup. Stack and delivery are Film Tracker's (`mucsi96/film-tracker`), so its
`server/`, `client/`, `test/`, `.github/` and `scripts/` are the working reference, without its extension,
NLP service and file storage.

The device exists. `zx-spectrum/spectrum-launcher` (Rust, ratatui) lists the tapes in `~/tapes`, turns a
tape into a text listing (`basic::to_text`), turns a listing into a self-starting TAP (`tape::write_tap`)
and today sends with git (`share.rs`). Fuse is built from source with `fuse-savehook.patch`.

## Goals / Non-Goals

**Goals:**

- One request carries everything about a submission, so the server needs no knowledge of tapes.
- Adding a language later means one enum value, one highlighter and, if it can run, one runner.

**Non-Goals:**

- No plugin system for languages now. The second language shows what the seam should look like.
- No Sinclair BASIC parser or tokeniser on the server.
- No object storage. A submission is a few KB.

## Decisions

### Modules

```
server/src/
  main.rs lib.rs db.rs error.rs extract.rs auth.rs config.rs health.rs   (as in server-stack)
  devices/       mod.rs (token routes, DeviceTokenHolder extractor), store.rs
  programs/      mod.rs (read routes), submission.rs (device route, validation), store.rs
client/src/
  programs/      ProgramsPage.tsx, ProgramPage.tsx, Screen.tsx, Listing.tsx, api.ts, submissionDay.ts, sinclairBasic.ts
  emulator/      Emulator.tsx (the iframe and its messages)
  settings/      SettingsPage.tsx, DevicesSection.tsx, api.ts
client/public/emulator/3.2-2/   player.html (ours); JSSpeccy is added next to it by the build
test/
  device.ts      submitProgram()
```

### API

| Method | Path | Access | Answer |
| --- | --- | --- | --- |
| POST | `/api/device/submissions` | device token | 201 new version, 200 unchanged; `{name, version}` |
| GET | `/api/programs` | `readPrograms` | summaries, newest submission first |
| GET | `/api/programs/{id}` | `readPrograms` | the program with all versions and their listings |
| GET | `/api/programs/{id}/versions/{number}/screenshot` | `readPrograms` | `image/png` |
| GET | `/api/programs/{id}/versions/{number}/tape` | `readPrograms` | `application/octet-stream` |
| GET, POST | `/api/device-tokens` | `manageDevices` | as Film Tracker's extension keys |
| DELETE | `/api/device-tokens/{id}` | `manageDevices` | 204 |

The submission is JSON: `name`, `language` (`"sinclair-basic"`), `listing`, and optional `tape` and
`screenshot` in base64. JSON with base64 costs a third more bytes than multipart but is one Serde type with
`try_from` validation and trivial to send from the Pi. The route's body limit is 512 KB. All fields are
accepted from the first version, so programs sent before Run exists become runnable once it does.

All listings come with the program, because even fifty versions are small and switching is then instant.

### Data model (schema `program_tracker`)

```
device_tokens     id uuid PK, name text, token_hash bytea UNIQUE, created_at, last_used_at NULL
programs          id uuid PK, name text, language text CHECK in ('sinclair-basic'), created_at,
                  UNIQUE (language, name)
program_versions  id uuid PK, program_id FK ON DELETE CASCADE, number int, listing text,
                  tape bytea NULL, screenshot bytea NULL, submitted_at timestamptz,
                  UNIQUE (program_id, number)
```

- A submission is one transaction. It upserts the program with `ON CONFLICT DO UPDATE`, which locks its
  row, so two submissions of one program cannot take the same number. It then compares the latest listing
  and either updates that version's tape and screenshot or inserts `number + 1`.
- Tapes and screenshots live in PostgreSQL: a Fuse PNG is a few KB. This avoids a volume, its ownership job
  and a folder backup. Queries for the list and the page never select these columns, only
  `IS NOT NULL`.
- Versions don't record the device. There is one, and revoking a token must not touch programs.

### Device tokens

The endpoint follows Learn Language's KOReader route: an exact method and path excluded from forward auth in
p07, checked by its own extractor. The token itself follows Film Tracker's extension keys: 32 random bytes,
base64url, only the SHA-256 stored. Learn Language encrypts its tokens so they can be shown again; that is
not needed here, because a lost token is simply replaced.

The CSRF layer rejects `/api` requests without Fetch Metadata, as in Learn Language. The Spectrum is no browser
and sends none, so exactly `/api/device/submissions` is exempt from the layer. See the `auth` skill.

### Highlighting: our own small lexer

General highlighters ship grammars for generic BASIC, not for Sinclair's keywords (`GO TO`, `INKEY$`,
`VAL$`) or the launcher's escapes, so a grammar of our own would be needed either way. `sinclairBasic.ts` is one pure function,
`(listing) => {kind, text}[]`, with the 91 ROM keywords. Concatenating the texts gives back the listing, which
a unit test checks for every case. A later language uses a library if it has a good grammar there.

### Running: JSSpeccy 3 in an iframe on the asset origin

Verified on 2026-12-27 in Chromium, with two local origins and listings from `zx-spectrum/programs`
converted by `spectrum-launcher tap`:

- **It has to be an iframe.** JSSpeccy starts `new Worker(<its own script URL>)`. In production scripts come
  from Azure Blob, another origin than the page, and browsers refuse cross-origin workers. A page on the
  Blob origin, `emulator/player.html`, embedded in the app, works. It also keeps the emulator's global
  script and styles away from React, and the GPL program separate from our MIT bundle.
- **Use `machine: 128` with `tapeAutoLoadMode: "usr0"`.** JSSpeccy 3.2's own 48K autoloader prints names
  longer than 7 characters wrongly and stops with "5 Out of screen", for example for "ratespiel". The same
  tape ran with `usr0`, which boots to 48K BASIC.
- **The tape is passed by message.** The app fetches the tape with its session and posts the bytes to the
  frame. The player opens them as `blob:…#program.tap`, because JSSpeccy picks the format from the end of
  the URL.

The player posts `ready` on load and answers a tape with `started` or `failed`. The app sends only to the
frame's origin and accepts messages only from that frame's window; the player accepts them only from its
parent. The app treats no `ready` within 10 seconds, or no `started` within 10 seconds of the tape, as a
failure: JSSpeccy doesn't report when its worker can't load the core. The frame's address is resolved against
`import.meta.url`, which is the asset origin in production and the pod in tests. The frame has
`allow="autoplay"` and gets focus on start. JSSpeccy's own menu and toolbar are off, so the screen fills the
frame like the screenshot it replaces. The player lets Tab through, which JSSpeccy would swallow like every
other key, so the keyboard can leave the emulator. Stop removes the frame, and with it worker and sound.

`client/scripts/fetch-emulator.mjs` runs before `vite build`. It downloads `jsspeccy-3.2.zip` from the
GitHub release, checks its SHA-256
(`5434b5565da96a05089491f722c8fbcd8b3b70ab0277746309d2ee1db1fdbcb9`) and unpacks `jsspeccy/` and
`COPYING`, without the source map. The npm package can't be used: it holds only the sources. Assets are
published as immutable and these files have no content hash, so they live in a versioned folder,
`emulator/3.2-2/`, whose name changes whenever its contents do.

### On the Spectrum

- `share.rs` is replaced: sending writes the request to `~/tapes/.outbox/NAME.json` and then tries to
  deliver everything in the outbox. A file is deleted once the server accepts it. A 400 or 413 also deletes
  it and shows the reason, since retrying can't help. Anything else, including 401, keeps it. Newer sends of
  the same name replace the file.
- `ureq` with rustls does the HTTPS: small, blocking, and the launcher already sends from a thread.
- Host name and token are in `~/.env` of the kiosk user (`PROGRAM_TRACKER_HOST`, `PROGRAM_TRACKER_TOKEN`,
  mode 600); variables already set in the environment win. The file is outside the clone, so it can't be
  committed to the public repo. The host is only a name and the connection is always HTTPS. The file is
  read for every delivery. While it is missing or incomplete, programs wait in the outbox, the menu says
  what is wrong when sending, and listing and running still work.
- The Pi runs Fuse 1.9.0 with libspectrum 1.6.0. It is configured with `--with-sdl`, which means SDL 2 there.
  1.9.0 ignores 1.8.0's `--with-sdl2` with only a warning and builds the X11 interface, which can't start
  without a desktop.
- Fuse writes every run of a BASIC program to `$FUSE_SAVE_DIR/.runs/`: the program as `NUMBER.bin` (the bytes
  `SAVE` writes, without variables) and its screen as `NUMBER.png`. This needs libpng, which the setup
  installs. The hook is in `spectrum_frame()` and at the end of `main()`, not in the generated Z80 core.
  - *Stopped:* after a command or a program the ROM waits for the next frame in the `HALT` at `0x1303`
    (MAIN-4), so the end of a frame sees it once per stop. `PPC` then holds a program line, or `0xFFFE` after a
    direct command such as `LIST`, which is ignored.
  - *Still running when Fuse is closed:* `0x1303` is also the address the running command returns to, so it is
    on the machine stack only while one runs. The picture is then the screen of that moment.
  - The picture is taken at the stop, before the ROM prints the report. It is therefore never half printed, but
    an error message such as `6 Number too big, 20:1` isn't in it either.
  - `display_frame()` runs before `screenshot_write()`. It adds what was printed behind the beam, and without
    it the picture is white after the "Exit Fuse?" dialog, which clears the record of the screen. Fuse's error
    dialogs are off while writing, because one would keep Fuse open until a key is pressed.
- The launcher empties `.runs` before it starts Fuse and gives out the pictures after Fuse is closed. Every run of
  the session is kept until then, not only the last: a program that ran, and was then changed and saved under a
  new name, would otherwise lose its picture.
  - Each tape gets the picture of the last run of exactly its code as `NAME.png`. Saving and running can
    therefore happen in either order. If the code on a tape changed in the session and didn't run, its
    `NAME.png` is deleted.
  - Code is compared as listings, not as bytes, because the ROM stores the arguments of a `DEF FN` inside the
    program when it runs.
- Fuse and the launcher have to be installed together. With only one of them new, there are no new screenshots.

## Risks / Trade-offs

- [The screen when a program stops isn't always the interesting one, for example when it clears the screen at
  the end] → He can open the program, close Fuse while it shows something better and send again. An unchanged
  listing only replaces the screenshot.
- [If the power is cut after changed code was saved and before Fuse is closed, the old picture stays with the new
  code] → It is replaced the next time that code runs. Runs left over from the cut are ignored.
- [JSSpeccy is one person's project, last released in 2024] → It is pinned, self-hosted and behind one
  component. If it broke, listings and screenshots would be unaffected.
- [The test pod serves app and assets from one origin, so it cannot catch a cross-origin mistake] → Task 7.3
  checks Run in production.
- [The device endpoint is open to the internet] → 256-bit tokens, a body limit, and no read access with a
  token.
- [A token on the Pi can be read by anyone holding the SD card] → It can only submit programs, and can be
  revoked.
- [Azure could serve `.wasm` or `.html` with a wrong type] → 7.3 checks both; the upload sets the type
  explicitly if needed.

## Migration Plan

The launcher reaches `zx-spectrum`'s `main` in one pull request, mucsi96/zx-spectrum#5, that already sends to
Program Tracker, so the git approach isn't merged first. The Spectrum keeps the launcher it has until group 4 is
installed on the Pi. Programs can then be sent once more to appear in Program Tracker.

## Open Questions

None.
