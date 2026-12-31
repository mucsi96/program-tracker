# Proposal

## Why

With several LEGO Technic hubs connected, my son can't tell which box on the screen belongs to which hub: they all have
the same name. A color that is both on the hub's light and on the screen answers that at a glance.

## What Changes

- The Spectrum gives every hub it connects its own color, sets the hub's light to it, and shows the same color in "Technic
  Hub".
- The colors come from a fixed list of five: red, green, yellow, light blue and pink.
- The color and its German word replace the hub's name, on the page and in messages.
- The color can't be changed on the hub. If its button changes the light, the Spectrum sets the color again.
- At most five hubs are connected at once, and all five fit on the screen. Until now there was no limit, and only
  three fitted.
- Out of scope: choosing colors himself, remembering a hub's color after it was disconnected, and blocking the
  button from switching the hub off.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `technic-hub`: hubs are recognised by an assigned color instead of their name, and at most five are connected.

## Impact

- Only `mucsi96/zx-spectrum`: `hub`, `technic_hub`, `menu` and `stripes` in `spectrum-launcher`, and the README.
- No new dependencies, and nothing changes in Program Tracker's app or API.
