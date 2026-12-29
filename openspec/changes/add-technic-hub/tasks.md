# Tasks

The work is in `mucsi96/zx-spectrum`. Each checkbox is ticked here in a pull request that links the one there.

## 1. Connect a hub and see it

- [ ] 1.1 Remove the Bluetooth steps from `speccy-boot-trim.sh`, describe in the README how to turn Bluetooth on again on a trimmed Pi, and do it; verify with `bluetoothctl` as the kiosk user, without `sudo`, that the hub is found with company ID `0x0397` and type `0x80`; record the boot time before and after in the pull request
- [ ] 1.2 In `spectrum-launcher`, add `hub/lwp3.rs` with the messages from design.md; it is a complex utility: test it first with table-driven unit tests on bytes from the protocol document for attached, detached, unknown and internal parts, battery, power in both directions, and cut-off or unknown messages (ships with 1.3)
- [ ] 1.3 Add `Hubs` on `bluer` and the page "Technic Hub" with search, live state, disconnect, the messages for problems, and the number of connected hubs in the menu; test-first by drawing the page from state snapshots to ratatui's `TestBackend` for no hub, one hub, two hubs, an unknown part and no Bluetooth; add `libdbus-1-dev` to the README; verify it builds on the Pi with Rust 1.85, and with the real hub "First hub", "Motor is plugged in", "Hub is switched off", "Used with the LEGO app", "Through Fuse", "Disconnect" and "No Bluetooth", and "Second hub" if there is a second one

## 2. Try it out with keys

- [ ] 2.1 Add the keys for the ports, Space, and stopping when leaving; test-first with unit tests of what each key does in each state: start, stop, change direction, an empty port, two hubs, and stopping everything
- [ ] 2.2 Install it on the Pi and verify with real motors and a light "Forward and stop", "Change direction", "Two motors", "Stop all" and "Leaving", what motors do when the Pi loses power, and that the connection holds while a program is saved; write the finding about lost connections in the README and record the result in the pull request

## Workflow follow-up

- Archive the change after all groups are merged.
- Plan the next changes with what was learned: hubs from BASIC in Fuse, then controllers and programmable bindings.
