# Tasks

The work is in `mucsi96/zx-spectrum`. Each checkbox is ticked here in a pull request that links the one there.
Start only after `store-programs-in-program-tracker` is finished.

## 1. Mark favorites

- [ ] 1.1 In `spectrum-launcher`, show the mark in the list and in the title, and let the key help match the selected program, as in design.md; test-first by drawing the menu to ratatui's `TestBackend` for "One favorite among others", "Names stay aligned" and "Selected favorite"; mention the mark in the README; verify `cargo test` passes and it builds with Rust 1.85
- [ ] 1.2 Install it on the Pi and verify on the screen that the mark is visible on normal and selected rows, "Marked just now", and "Marking fails" with the Wi-Fi off; record the result in the pull request

## Workflow follow-up

- Archive the change after 1.2 is merged.
