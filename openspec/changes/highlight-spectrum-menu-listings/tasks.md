# Tasks

The work is in `mucsi96/zx-spectrum`. Each checkbox is ticked here in a pull request that links the one there.

## 1. Highlighted listing

- [x] 1.1 In `spectrum-launcher`, let `basic.rs` return the pieces of a listing with their kind, build `to_text` on it, and color the preview in `menu.rs` as in design.md; test-first with table-driven unit tests for the scenarios of "Highlighted listing in the menu", `BIN`, decimals and exponents, color codes and block graphics inside strings, and `DEF FN` arguments, each also checking that the joined text equals the listing as before; verify `cargo test` passes and it builds with Rust 1.85
- [ ] 1.2 Install it on the Pi and verify on the screen that the five colors are easy to tell apart, also in the selected program's title and on a listing that wraps; record the result in the pull request

## Workflow follow-up

- Archive the change after 1.2 is merged.
