# Design

## Context

- The hub speaks the LEGO Wireless Protocol 3 over Bluetooth LE: one service (`00001623-1212-EFDE-1623-785FEABCD123`) with one
  characteristic (`00001624-…`) for commands and notifications. It needs no pairing. It is recognised by LEGO's company ID
  `0x0397` and the system type `0x80` in its advertisement.
- The type `0x80` and the numbers of the newer motors aren't in LEGO's document. They come from open-source
  projects that agree with each other ([J0EK3R/bluetooth-protocols](https://github.com/J0EK3R/bluetooth-protocols/blob/main/LEGO/TechnicHub.md)
  collects them) and have to be confirmed with the real hub.
- The Pi 3B has Bluetooth LE built in, but `speccy-boot-trim.sh` disables its services and adds `dtoverlay=disable-bt`.
- The menu runs in the Linux text console. It gets key presses, but never learns when a key is released.
- The menu's process keeps running while Fuse has the screen.

## Goals / Non-Goals

**Goals:**

- A `hub` module with a small interface that knows everything about Bluetooth and LEGO, so that later changes can use it without
  the menu.

**Non-Goals:**

- No interface for Fuse, controllers or key bindings yet. What they need isn't known, and a guess would be in the way.
- No other LEGO hubs. They speak the same protocol, but the request is for the Technic hub.

## Decisions

### `bluer` for Bluetooth

`bluer` 0.17 is the BlueZ project's own Rust library, supports what is needed (search with filter, GATT, notifications, events
when a device disconnects) and needs Rust 1.75. The Pi has 1.85. `btleplug` also works on macOS and Windows, which is no use here,
and doesn't state which Rust it needs. Ready-made LEGO crates cover far more than needed and would add a second opinion on how
to connect.

`bluer` needs Tokio, while the menu is blocking. One thread runs a single-threaded Tokio runtime and owns all hubs, so nothing else
in the launcher becomes async.

### Modules

```
spectrum-launcher/src/hub/
  mod.rs    Hubs: search(on/off), state(), run(hub, port, power), stop_all(), disconnect(hub)
  lwp3.rs   pure: message bytes to events, commands to bytes
```

`state()` returns a snapshot: Bluetooth available or not, and each hub with name, battery, ports and what runs. The menu draws it
with every refresh, five times a second. Commands go through a channel. Both sides are plain data, so the menu can be tested
without Bluetooth.

### Messages used

| Purpose | Bytes |
| --- | --- |
| Something plugged in or unplugged (from the hub, also for everything after connecting) | `0F 00 04 port 01 type…`, `05 00 04 port 00` |
| Subscribe to the battery level, and ask for it once | `05 00 01 06 02`, `05 00 01 06 05` |
| Battery level in percent (from the hub) | `06 00 01 06 06 percent` |
| Run port with power −100 to 100, 0 stops | `08 00 81 port 11 51 00 power` |

Ports from 50 up are parts inside the hub and are ignored. The power command works for motors and lights alike. How power is
chosen is described under the keys. Negative power is written as two's complement, as LEGO documents it.

### Arrow keys choose and drive

| Key | Effect |
| --- | --- |
| Left, Right | previous or next port with something plugged in, across all hubs |
| Up, Down | one speed step up or down on the selected port |
| Space | stop everything |
| X | disconnect the hub of the selected port |
| Esc | back to the menu |

- **A port has one level from −6 to 6.** Up adds one, Down takes one away, and 0 is a stop. Slowing down, stopping and turning
  around therefore need no keys or rules of their own, and a motor at full speed is never thrown into reverse.
- **Step n is n/6 of full power**, rounded: 17, 33, 50, 67, 83 and 100 %.
- **Nothing depends on releasing a key**, which the console doesn't report. Holding an arrow repeats it, so the speed climbs
  or falls through the steps.
- **The selection is a pure function** of the hubs' state and the key, like the levels, so both can be tested without a hub. A port
  that is unplugged loses its level, so a motor plugged in there later doesn't start by itself.

### Search only while the page is open

A hub accepts one connection. If the Spectrum always searched, it would take the hub away from the LEGO app. A hub that he
disconnects is ignored until it stops advertising, or it would come back at once.

### Bluetooth on the Pi

`speccy-boot-trim.sh` loses its Bluetooth step and the overlay line. The README says how to undo both on a Pi that was
already trimmed: remove `dtoverlay=disable-bt` from `config.txt`, enable the services, and install `bluez`.

## Risks / Trade-offs

- [LEGO's document doesn't say what motors do when the connection is lost] → 2.2 tries it with the real hub and writes the
  result in the README. The hub's button always works.
- [Newer motors could report other numbers than collected] → Unknown parts are shown as such and can still be run. 1.3 checks
  the parts we have.
- [Wi-Fi and Bluetooth share an antenna on the Pi 3B] → 2.2 watches the connection while a program is saved.
- [The first step may be too weak to turn a motor in a heavy model] → 2.2 tries it. If so, the six steps are spread from a
  higher first one to 100 %. The spec only asks that the first press starts the motor.
- [Full power can strain a model] → It takes six presses, and Space stops at once.
- [Bluetooth makes booting slower] → 1.1 measures it. The menu doesn't wait for Bluetooth.
- [A connected hub uses its batteries] → The menu shows how many are connected, and shutting down disconnects them.
