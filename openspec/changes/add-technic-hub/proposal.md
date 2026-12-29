# Proposal

## Why

My son builds with LEGO Technic. I want his Spectrum to talk to the Technic hub, so that his BASIC programs can later
drive his models. The first step is a connection he can see and try out from the menu.

## What Changes

- The Spectrum's menu gets "Technic Hub". It finds hubs that are switched on, connects them over Bluetooth, and shows live
  what is connected: name, battery, and what is plugged into ports A to D.
- With the arrow keys he chooses a connected port (left, right) and drives it in either direction in six speed steps (up,
  down). Space stops everything.
- A connected hub stays connected when he goes back to the menu or into Fuse, and the menu shows it.
- Bluetooth is switched on again on the Pi. The boot trimming had disabled it.
- Out of scope, planned for later changes: driving a hub from a BASIC program in Fuse, PlayStation and Xbox controllers, and
  letting him program which button does what. Also out of scope: reading sensors, exact motor angles, the hub's light, and anything in
  the web app.

## Capabilities

### New Capabilities

- `technic-hub`: connecting LEGO Technic hubs to the Spectrum, showing their state, and trying them out with keys.

### Modified Capabilities

None.

## Impact

- Only `mucsi96/zx-spectrum`: `spectrum-launcher` gets a `hub` module with `bluer` and `tokio`, which need `libdbus-1-dev` to
  build. `speccy-boot-trim.sh` no longer touches Bluetooth.
- On the Pi: BlueZ and the Bluetooth settings.
- Independent of the other changes, except that `translate-spectrum-menu` should come first.
