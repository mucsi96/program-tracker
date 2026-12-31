# Tasks

The work is in `mucsi96/zx-spectrum`. Each checkbox is ticked here in a pull request that links the one there.

## 1. Connect a hub and see it

- [x] 1.1 Remove the Bluetooth steps from `speccy-boot-trim.sh`, describe in the README how to turn Bluetooth on again on a trimmed Pi, and do it; verify with `bluetoothctl` as the kiosk user, without `sudo`, that the hub is found with company ID `0x0397` and type `0x80`; record the boot time before and after in the pull request
- [x] 1.2 In `spectrum-launcher`, add `hub/lwp3.rs` with the messages from design.md; it is a complex utility: test it first with table-driven unit tests on bytes from the protocol document for attached, detached, unknown and internal parts, battery, power in both directions, and cut-off or unknown messages (ships with 1.3)
- [x] 1.3 Add `Hubs` on `bluer` and the page "Technic Hub" with search, live state, disconnect, the messages for problems, and the number of connected hubs in the menu; test-first by drawing the page from state snapshots to ratatui's `TestBackend` for no hub, one hub, two hubs, an unknown part and no Bluetooth; add `libdbus-1-dev` to the README; verify it builds on the Pi with Rust 1.85, and with the real hub "First hub", "Motor is plugged in", "Hub is switched off", "Used with the LEGO app", "Through Fuse", "Disconnect" and "No Bluetooth", and "Second hub" if there is a second one

## 2. Try it out with keys

- [x] 2.1 Add the arrow keys, Space, and stopping when leaving; test-first with table-driven unit tests for choosing a port (skipping empty ones, both ends, the next hub, a hub with nothing plugged in, an unplugged selection) and for the speed steps (start, all six in both directions, the limit, slowing down, turning around, nothing plugged in, stopping everything), and by drawing direction and step to ratatui's `TestBackend`
- [ ] 2.2 Install it on the Pi and verify with real motors and a light "Skip an empty port", "Selecting changes no motor", "Start and speed up", "Slow down and turn around", "Stop all" and "Leaving", that step 1 turns every motor we have, what motors do when the Pi loses power, and that the connection holds while a program is saved; write the finding about lost connections in the README and record the result in the pull request

## Workflow follow-up

- Archive the change after all groups are merged.
- Plan the next changes with what was learned: hubs from BASIC in Fuse, then controllers and programmable bindings.
