# Design

## Context

- The gateway lets devices pass on exact paths with an exact method only (`excluded_routes` in p07), so an ID can't be
  part of a device's path. The CSRF layer exempts exact paths too.
- The patched Fuse writes `SAVE "name"` to `$FUSE_SAVE_DIR/NAME.tzx` and each run to `.runs/NUMBER.bin` and `.png`
  there. The launcher evaluates both only after Fuse is closed.
- The server already does what saving needs: the same name adds a version, and an unchanged listing only replaces the
  files it carries.
- The owner chose that the Spectrum may depend on the connection, and that a favorite always shows the newest save.

## Goals / Non-Goals

**Goals:**

- One copy of the truth, in PostgreSQL, and no synchronization.
- Production keeps working between the steps, because the Pi is updated by hand.

**Non-Goals:**

- No offline copy on the Pi and no conflict handling. There is one Spectrum.
- No change to the Fuse patch.

## Decisions

### API

| Method | Path | Access | Answer |
| --- | --- | --- | --- |
| GET | `/api/device/programs` | device token | every program by name: `id`, `name`, `language`, `favorite`, and `listing` and `tape` (base64) of its latest version |
| POST | `/api/device/programs` | device token | as the submission today: 201 new version, 200 unchanged |
| PUT | `/api/device/programs/favorite` | device token | `{id, favorite}`; 204, or 404 for an unknown ID |

- **One request brings all programs with their tapes.** A tape is at most 64 KB and usually a few KB, so fifty programs stay below
  a few hundred KB. The menu needs all listings for its preview anyway, opening is then instant, and it saves a
  route with the ID in the query. If the list ever gets slow, tapes can move to their own route.
- **`PUT` with the wanted state**, not a toggle, so a repeated request is safe.
- The old `POST /api/device/submissions` stays until the Pi has the new launcher. It means "send", so it stores
  and also marks the program as favorite. Production therefore behaves as today until the switch. Both routes share the
  validation and `store::submit`.

### Data model

`programs` gets `favorite boolean NOT NULL`. The migration adds it with the default `true`, which covers
existing rows, and then sets the default to `false`. A boolean is enough: nobody asks when it was marked.

The owner's queries (`list`, `find`, `screenshot`, `tape`) all filter by `favorite`, so a hidden program gives the same 404 as
an unknown one. This is stricter than only filtering the list. "He decides what I see" would otherwise hold only
until I open an old link.

### On the Spectrum

```
spectrum-launcher/src/
  tracker.rs   replaces outbox.rs: programs(), save(), set_favorite() over HTTPS
  session.rs   replaces screenshot.rs: what Fuse saved and ran, turned into saves while it runs
  library.rs   the loaded programs and what still has to be stored, kept up to date by a thread
  menu.rs      the list from Program Tracker, F, messages
```

- **Fuse still needs files, so they live in memory.** A session gets a folder below `$XDG_RUNTIME_DIR`, a tmpfs. The
  opened program is written there as a TAP, and `FUSE_SAVE_DIR` points to it. The folder is deleted when Fuse is
  closed; what isn't stored yet is in the launcher's memory by then. If `$XDG_RUNTIME_DIR` is missing, the launcher refuses to start Fuse instead of quietly using the card.
- **Saves go out while Fuse runs.** The launcher looks into the folder twice a second and hands new saves and runs to `Session`, a
  pure state machine that answers with what to store. Polling a folder in memory costs nothing and needs no
  inotify crate and no change to Fuse. When Fuse is closed, it looks a last time.
- **Which screenshot belongs to which program** follows the same rule as now, exactly the same code, but step by step:
  - A save is stored with the screen of the last run of its code, if there was one in this session.
  - A run is stored again with each program whose latest code it is. The listing is unchanged, so the server only
    adds the screenshot.
  - A changed listing makes a new version, which has no screenshot by itself. The launcher deletes nothing.
- **A failed save stays in the library's queue** and is tried again every 5 seconds, also in the menu, in the order of
  saving. A 400 or 413 is dropped with a message. The queue is only in memory, as decided: it survives an
  interruption, not switching off.
- **The menu loads in a thread.** It shows that it is loading, then the list or the reason. After an error it tries again every
  5 seconds. After a session it loads again once the queue is empty, or shows the saves that still wait.
- **Opened programs don't start by themselves.** The stored tape starts by itself, for the browser's Run. For Fuse the launcher
  writes the same bytes with a start line that means "don't run". Programs saved with `SAVE "x" LINE 10` therefore
  no longer start by themselves on the Spectrum. A program stored without a tape is built from its listing, as `run FILE.bas` does.
- **`spectrum-launcher save FILE...`** stores tapes and listings, with `NAME.png` next to them when there is one. It moves the
  existing tapes once, and is later a way to put an example on his Spectrum. What it stores is not marked.

### Text in the web app

Only the empty state changes. The list stays "Programs": a heading "Favorites" would raise the question where the others
are, and the owner has no way to see them.

## Risks / Trade-offs

- [Without internet he can't open programs, and a save is lost if he switches off] → Decided by the owner. The menu says
  it before he starts and before he switches off.
- [Every `SAVE` of changed code becomes a version, so favorites get many of them] → They are small, and the page already lists
  versions compactly. Progress in small steps is what the owner wants to see.
- [A device token can now read all programs, and is readable on the SD card] → It still can't create tokens or
  delete anything, and it can be revoked. Only he and the owner have the card.
- [Saving happens in the background, so he doesn't see inside Fuse that it failed] → The menu says it as soon as
  he comes back, and nothing is dropped until then.
- [Someone could change a program in two places at once] → Both saves become versions. Nothing is lost.

## Migration Plan

1. p07 gets the new routes. Until the server has them they answer 404, which harms nobody.
2. The server gets the column and the new routes. The old launcher keeps sending, which marks as favorite.
3. The new launcher is installed. `save ~/tapes/*.tzx` stores all tapes. What was sent and is unchanged stays as it is.
   After checking the list, the folder is copied off the Pi and removed.
4. The old route is removed from the server and p07.

Going back before step 4: install the launcher of before. `~/tapes` can be restored from the copy, without what was saved
in the meantime, which is in Program Tracker.
