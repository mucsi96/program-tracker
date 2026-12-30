# Tasks

The work is in `mucsi96/zx-spectrum`. Each checkbox is ticked here in a pull request that links the one there.
Start only after `store-programs-in-program-tracker` is finished.

## 1. Mark favorites

- [x] 1.1 In `spectrum-launcher`, show the mark in the list and in the title, and let the key help match the selected program, as in design.md; call it "teilen" with the key T instead of "Favorit" with F; test-first by drawing the menu to ratatui's `TestBackend` for "One favorite among others", "Names stay aligned" and "Selected favorite"; mention the mark and the key in the README; verify `cargo test` passes and it builds with Rust 1.85
- [x] 1.2 Install it on the Pi and verify on the screen that the mark is visible on normal and selected rows, "Marked just now", that the key help fits in one line, and "Marking fails" with the Wi-Fi off; record the result in the pull request

## Workflow follow-up

- Archive the change after 1.2 is merged.
