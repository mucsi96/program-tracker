# Proposal

## Why

My son's Spectrum can connect his LEGO Technic hubs, but he can only drive one motor at a time with the arrow keys. He should
operate a whole model, such as a crane with six functions on two hubs, with a game controller, and decide in his own BASIC
program what each stick and button does.

## What Changes

- A BASIC program in Fuse can run every motor on every connected hub with `OUT`, and read a game controller with `IN`.
- A program can connect any input of the controller to any motor on any hub. The motor then follows the input by
  itself, without the program doing anything more. One input can drive several motors, several inputs can drive one
  motor, and each connection can be reversed.
- A program can change the connections at any time, for example when a button is pressed. So two sticks can first drive the
  tracks of a crane and then its boom, jib, turntable and winch.
- After such a change, a stick that is still held moves nothing until it was released once.
- Everything stops when the program stops, when Fuse is closed, and when the controller is gone.
- A stopped motor brakes instead of running freely, also in "Technic Hub", so that a boom doesn't drop.
- An example program operates a crane with six functions on two hubs in two modes.
- Out of scope: reading sensors, exact motor angles and end stops, limiting the speed of a connection, two controllers at once,
  using the controller in the menu or for "Technic Hub", rumble, connecting hubs while Fuse runs, and driving motors from the
  emulator in the web app.

## Capabilities

### New Capabilities

- `basic-motor-control`: driving the connected hubs and reading a game controller from a BASIC program, and connecting the
  two.

### Modified Capabilities

- `technic-hub`: a stopped motor brakes.

## Impact

- Only `mucsi96/zx-spectrum`: a second patch for Fuse, new modules in `spectrum-launcher` for the controller and the link to
  Fuse, small changes to `hub`, `technic_hub`, `menu` and `session`, an example program and the README.
- New dependency: `evdev`, which is pure Rust.
- On the Pi: Fuse is built again with both patches. A controller is needed; the plan assumes the 8BitDo Ultimate 2C Wireless
  with its 2.4 GHz USB adapter.
- Needs `color-technic-hubs` first, because programs address a hub by its color.
