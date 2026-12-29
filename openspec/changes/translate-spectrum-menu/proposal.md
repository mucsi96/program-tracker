# Proposal

## Why

My son reads German, but the menu his Spectrum starts with speaks English. He should understand every word on
it without help, above all when something goes wrong.

## What Changes

- Every text of the Spectrum's program menu is German: titles, list entries, hints, key help and all messages,
  including the ones meant for a grown-up.
- What Program Tracker answers in English is no longer passed through to the menu.
- Out of scope: the command line of `spectrum-launcher` and its `--help`, the README, Fuse's own menus and
  dialogs, the Spectrum's ROM messages, and the Program Tracker web app, which stay English.
- This is the first of six changes for the Spectrum. The recommended order is this one,
  `highlight-spectrum-menu-listings`, `store-programs-in-program-tracker`, `show-favorites-in-spectrum-menu`,
  `add-assignments`, `add-technic-hub`. The later ones write their menu texts in German from the start.

## Capabilities

### New Capabilities

- `spectrum-menu`: what the menu on the Spectrum's screen shows and in which language.

### Modified Capabilities

- `program-submission`: the sentences the menu says after sending are German.

## Impact

- Only `mucsi96/zx-spectrum`, `spectrum-launcher/`: `menu.rs`, `settings.rs` and the messages in `outbox.rs`.
- The launcher has to be installed again on the Pi. Fuse, the server and the web app don't change.
