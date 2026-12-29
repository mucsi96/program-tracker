# Tasks

Testing follows the `testing` skill: every behavior through the Podman test pod, `ui` tests in Playwright
Test, and `api` tests in Vitest only for what no UI can reach. Unit tests are written only for the complex
utilities named below.

## 1. Submit a program and read it, end to end in CI

- [x] 1.1 Add `server/` from the delivery templates and Film Tracker (`--version`, `--healthcheck`, `/healthz` checking the database and migrations), with the migration and generated `src/schema.rs` for `device_tokens`, `programs` and `program_versions` as in design.md; verify `cargo fmt --check`, `cargo clippy --all-targets -- -D warnings` and `cargo test` pass and the image runs `--version`
- [x] 1.2 Add the Podman test pod (server, PostgreSQL, mock OIDC, Traefik, nginx for `client/dist`), `scripts/pod_up.sh`, `pod_down.sh`, `install_dependencies.sh`, `pr_screenshots.sh`, and the `test/` harness from the `testing` skill with `resetState()` and `createProgram()`; verify every container gets healthy and `npm test` runs
- [x] 1.3 Add platform JWT validation, `GET /api/programs` and `client/` (React, Vite `base: './'`, TanStack Query, shadcn/ui themed from `design/shadcn-theme.css`, header with the profile menu) with the program list: name, language, number of versions and submission day, without screenshots yet. `submissionDay.ts` is a complex utility: test it first with unit tests for every boundary and for midnight. Test first with `ui` tests for "Newest first" and "No programs yet", and `api` tests for the token rejections and "Role is missing", and for a cross-site request and one without Fetch Metadata. Also build the client in `pod_up.sh`, install it in `install_dependencies.sh`, and drop the pass-with-no-tests flags from `test/package.json`
- [x] 1.4 Add `GET /api/programs/{id}` and the program page with the plain listing, copy button, exact date, and versions at their own address; test-first with `ui` tests for "Open a program", "Unknown program" and "Look at the first version"
- [x] 1.5 Add device tokens: `GET`, `POST` and `DELETE /api/device-tokens` (role `manageDevices`) and Settings > Devices, from Film Tracker's extension keys; test-first with `ui` tests for "Token is shown once", "Name is required" and revoking, and a check of "Database holds no token"
- [x] 1.6 Add `POST /api/device/submissions` with the `DeviceTokenHolder` extractor and the CSRF exemption for its exact path, validation, versioning, and storage of tape and screenshot; test-first through `submitProgram()` for every scenario of "Submit a program", "Sending again adds a version", "Sending an unchanged program adds nothing" (its screenshot scenarios read the database until 6.1), "Invalid submissions are refused", "Revoked token is refused", "Last use is shown" and "Device tokens and sign-ins are not interchangeable", and two submissions at once getting different numbers
- [x] 1.7 Add `.github/workflows/pipeline.yml` (check-server, build-server-image, build-client, test-e2e; no publish or deploy yet) and `.github/dependabot.yml`; verify the pipeline is green on the PR

## 2. Register Program Tracker on the platform (p07 PR)

- [x] 2.1 In `p07`, add `program_tracker.tf` from `film_tracker.tf` without the volumes and the TMDB secret: hostname `programs.<dns zone>`, schema `program_tracker`, API roles `readPrograms` and `manageDevices`, workload identity `program-tracker-api-workload-identity`, web registration, static website storage, and forward auth excluding exactly `POST /api/device/submissions` to `program-tracker-server`; verify `terraform plan` shows only additions
- [x] 2.2 In `p07`, add the schema to `backup.tf` (excluding `device_tokens`), to `scripts/postgres_shell.sh`, and the app to the Observatory inventory in `observatory.tf`; verify `terraform plan` shows only the expected changes
- [x] 2.3 Apply `p07` after the owner approves; verify the app's Key Vault contains `hostname`, `api-client-id`, `db-url`, `db-username`, `db-password`, `forward-auth-config`, `client-storage-config` and `k8s-config`; tick this group in a PR that links the p07 PRs

## 3. Deploy to production

- [x] 3.1 Add the publish and deploy jobs, `scripts/deploy.sh`, `pull_kubeconfig.sh` and `prepare-client.mjs` with its test (namespace `program-tracker`, chart versions pinned from the chart index, resources from measured usage), and read the server's settings from Key Vault through workload identity when `AZURE_KEYVAULT_ENDPOINT` is set, as Daily News does, and from environment variables otherwise; verify on merge that the pod is ready, the empty list shows after sign-in, a `curl` submission with a real device token arrives, and one without a token gets 401 instead of a sign-in redirect

## 4. Send from the Spectrum (zx-spectrum PR)

- [x] 4.1 In `zx-spectrum`, in the pull request that adds `spectrum-launcher` (mucsi96/zx-spectrum#5), replace `share.rs` with the outbox and HTTPS client from design.md, sending the listing and the self-starting tape; unit tests against a local HTTP listener for sent, offline then delivered, replaced by a newer send, refused as invalid, and token not accepted; update the README's setup (`~/.env` instead of git and a deploy key); verify it builds with Rust 1.85
- [x] 4.2 Install it on the Pi with a token from Settings > Devices, and verify in production "Sent" and "No connection" with real programs; tick this group in a PR that links the zx-spectrum PR

## 5. Highlight the listing

- [x] 5.1 Add `sinclairBasic.ts` and use it in `Listing.tsx` with the syntax colors from `DESIGN.md`. The lexer is a complex utility: test it first with table-driven unit tests for the scenarios of "Highlighted Sinclair BASIC", keywords next to names and digits, `GO TO` and `GOTO`, `BIN`, decimals and exponents, and unclosed strings, each also checking that the text is unchanged; one `ui` test checks that the listing reads as submitted

## 6. Show what the program did

- [x] 6.1 Add the screenshot endpoint (`image/png`, `nosniff`) and show screenshots in the list and on the program page; test-first with `ui` tests for "Program without a screenshot", "Screenshot added later", "Missing screenshot keeps the stored one" and the screenshot of an earlier version, and an `api` test that it needs the role
- [x] 6.2 In `zx-spectrum`, extend `fuse-savehook.patch` to write the last screen on exit, and let the launcher assign it to a program and send it; unit test the choice of program for a saved, an opened and no program; verify the patch applies to Fuse 1.8.0 and builds
- [x] 6.3 Rebuild Fuse and install the launcher on the Pi, and verify in production "Run, then close" and "New program saved under a name"; tick 6.2 and 6.3 in a PR that links the zx-spectrum PR
- [x] 6.4 In `zx-spectrum`, take the picture when the program stops and keep it only for exactly the code on the tape, as in design.md; unit test which program gets it, with the runs and saves in either order, code changed after the run, code never saved, and a session without a run; verify under Xvfb "Back to the listing", "Stopped with BREAK" and "Still running" with the patch on Fuse 1.9.0 (ships with 6.5)
- [x] 6.5 Install Fuse and the launcher on the Pi and restart the menu, and verify in production "Back to the listing" and "Changed but not saved"; tick 6.4 and 6.5 in a PR that links the zx-spectrum PR

## 7. Run it in the browser

- [x] 7.1 Add `fetch-emulator.mjs` with the pinned checksum, `player.html`, the tape endpoint and `Emulator.tsx` with Run and Stop; test-first with `ui` tests for "Run" (polling the canvas color), "Name of ten characters", "Earlier version", "No tape", "Answer an INPUT" and "Stop", with small tapes written for the tests; add JSSpeccy, its licence and the ROM notice to the README
- [x] 7.2 Explain a failure with "Try again"; test-first with a `ui` test for "Emulator does not load" that blocks the emulator's files
- [ ] 7.3 Verify in production, where assets come from another origin, that a program sent from the Spectrum runs with keyboard and sound in Chrome on the computer; record the result in the PR

## Workflow follow-up

- Archive the change after all groups are merged and a program sent from the Spectrum runs in the browser.
