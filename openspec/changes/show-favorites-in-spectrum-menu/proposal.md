# Proposal

## Why

After `store-programs-in-program-tracker`, marking a program as favorite is how my son shows it to me. The menu
only says so in the moment he presses the key. Later he can't tell which programs I can see.

## What Changes

- The Spectrum's menu marks every favorite in the list and in the title of the selected program.
- The key help says what the key does to the selected program: mark it, or remove the mark.
- Out of scope: sorting or filtering by favorite, and an indicator in the web app, which lists only favorites.
- Needs `store-programs-in-program-tracker` to be finished.

## Capabilities

### New Capabilities

- `spectrum-menu`: adds how the menu shows favorites. `translate-spectrum-menu` creates this capability.

### Modified Capabilities

None.

## Impact

- Only `mucsi96/zx-spectrum`, `spectrum-launcher/src/menu.rs`. The launcher has to be installed again on the Pi.
