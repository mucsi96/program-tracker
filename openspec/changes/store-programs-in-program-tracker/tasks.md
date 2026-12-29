# Tasks

Testing follows the `testing` skill: every behavior of the server and the web app through the Podman test pod. Tasks in
`p07` and `zx-spectrum` are ticked here in a pull request that links the one there.

## 1. Let the devices' routes pass the gateway (p07 PR)

- [x] 1.1 In `p07`, add `GET` and `POST /api/device/programs` and `PUT /api/device/programs/favorite` to `excluded_routes` in `program_tracker.tf`; verify `terraform plan` shows only the changed gateway routes, apply it after the owner approves, and verify with `curl` that each answers from the server (404) instead of redirecting to the sign-in

## 2. Favorites and the devices' library on the server

- [x] 2.1 Add the `favorite` column with existing programs as favorites, let the owner's list, page, screenshot and tape see only favorites, let `POST /api/device/submissions` mark what it stores, and change the text of the empty list; `createProgram()` in `test/db.ts` gets `favorite`, true unless given; test-first with `ui` tests for "Only favorites", "No programs yet" and "Address of a program without the mark", and an `api` test for "Its files"; verify "Programs sent before are favorites" by migrating a database that holds a program of the version before
- [x] 2.2 Add `GET /api/device/programs`, exempt its path from the CSRF layer, and update the `auth` skill, whose text says that a device token can only submit; test-first with `api` tests for "Device reads its own list", "Sign-in cannot read the device's list", the latest version's listing and tape, and a program without a tape
- [x] 2.3 Add `POST /api/device/programs`, sharing validation and storage with the old route but leaving the mark alone; test-first with `api` tests for "First submission", and that saving a favorite keeps its mark, and with a `ui` test for "Saved after marking"
- [x] 2.4 Add `PUT /api/device/programs/favorite` with its CSRF exemption; test-first with `ui` tests for "Mark", "Remove the mark" and "Marked again" as seen in the web app, and `api` tests for an unknown ID and a missing token

## 3. The Spectrum works on Program Tracker (zx-spectrum PRs)

- [x] 3.1 In `spectrum-launcher`, add `tracker.rs` with listing, saving and marking over HTTPS, and `save FILE...` using it; test-first with unit tests against a local HTTP listener for each request, no connection, a token not accepted, a refusal, an unexpected status, and never sending the token over plain HTTP; document `save` in the README
- [x] 3.2 Replace `screenshot.rs` by `session.rs` as in design.md: the pure state machine and the thread that watches the folder in memory; test-first with unit tests for a save, a run before and after its save, changed code, code never saved, two programs with the same code, `DEF FN` arguments, a half-written picture, something else than BASIC, and saves that wait and then go out in order (ships with 3.3, 3.4)
- [x] 3.3 Let the menu list and open programs from Program Tracker, with the messages for loading, no connection, token and unsaved programs, and the question before switching off; remove the tapes folder and `SPECTRUM_TAPES`; unit test the menu's state for "Connection comes back" and "Switching off too early", and that an opened program doesn't start by itself (ships with 3.4)
- [x] 3.4 Replace S by F for the favorite mark and remove `outbox.rs`; rewrite the README's sections about saving, the menu and its setup; verify `cargo test` passes, it builds with Rust 1.85, and a session under Xvfb against the test pod stores a program with its screenshot
- [x] 3.5 Install it on the Pi, store `~/tapes` with `save`, compare the menu with the folder, copy the folder off the Pi and remove it; verify in production "Changed program", "Run, then close", "Power is cut after saving", "Start without a connection", "Short interruption" and "After a session"; record the result in the pull request

## 4. Remove sending

- [ ] 4.1 Remove `POST /api/device/submissions` from the server, move `submitProgram()` in `test/device.ts` to the new route, and update the `auth` and `testing` skills, `AGENTS.md`, `README.md` and the context in `openspec/config.yaml`; verify the suite passes and production no longer has the route
- [ ] 4.2 In `p07`, remove it from `excluded_routes`; verify `terraform plan` shows only that, and apply it after the owner approves

## Workflow follow-up

- Archive the change after all groups are merged. Archive `translate-spectrum-menu` first, because both change
  "The Spectrum sends with one key".
- When archiving, adapt the Purpose of `device-auth`, `program-submission` and `program-browsing`, which still say
  that a device can only submit and that the Spectrum sends.
