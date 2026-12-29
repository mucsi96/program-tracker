# Proposal

## Why

The menu on the Spectrum shows a program's listing as plain white text. The web app already colors it. With the
same colors on the screen, my son sees the structure of a program at a glance and finds a forgotten quotation mark
or a misspelled command more easily.

## What Changes

- The listing in the Spectrum's menu is shown with line numbers, keywords, strings, numbers and REM comments
  told apart by color, with the same meaning as in the web app.
- Out of scope: highlighting inside Fuse, scrolling a listing longer than the screen, and changes to the web app.

## Capabilities

### New Capabilities

- `spectrum-menu`: adds how the menu shows a listing. `translate-spectrum-menu` creates this capability; whichever
  change is archived second adds to it.

### Modified Capabilities

None.

## Impact

- Only `mucsi96/zx-spectrum`, `spectrum-launcher/`: `basic.rs` and `menu.rs`. No new dependency.
- The launcher has to be installed again on the Pi.
