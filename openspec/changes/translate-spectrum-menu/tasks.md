# Tasks

The work is in `mucsi96/zx-spectrum`. Each checkbox is ticked here in a pull request that links the one there.

## 1. German menu

- [x] 1.1 In `spectrum-launcher`, make every text of the menu German as in design.md, and replace the server's and the system's English reasons with German sentences; test-first with unit tests for the sentence of every outcome and settings problem, that a refusal doesn't contain the server's text, and that the longest sentence fits 80 columns; adapt the README's description of the menu; verify `cargo test` passes and it builds with Rust 1.85
- [ ] 1.2 Install it on the Pi and verify on the screen that umlauts are right, and "Start screen", "Sent" and "Setting is missing" (by renaming `~/.env` for a moment); record the result in the pull request

## Workflow follow-up

- Archive the change after 1.2 is merged.
