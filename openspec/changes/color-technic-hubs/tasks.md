# Tasks

The work is in `mucsi96/zx-spectrum`. Each checkbox is ticked here in a pull request that links the one there.

## 1. Tell hubs apart by color

- [ ] 1.1 Connect at most five hubs and show them in two rows of up to three, with the battery level in the bottom border and "Mehr als fünf Hubs gehen nicht." when full; test-first by drawing one, three, four and five hubs with the longest part names to ratatui's `TestBackend` at the menu's 80 × 25, and with a unit test for the limit; update the README; verify on the Pi with as many real hubs as we have, and record their number in the pull request
- [ ] 1.2 Give each hub the first free color, set its light by RGB, and show the color and its German word instead of the name on the page and in messages, with magenta added to the console's palette; test-first with unit tests for assigning colors (in order, a freed one, all five), for the bytes of the light, and for sending speeds before the light, and by drawing the five titles and all messages (at most 80 characters) to `TestBackend`; update the README; verify on the Pi "Two hubs" and "A color becomes free" as far as our hubs allow, and compare all five colors on the real light with the screen
- [ ] 1.3 Subscribe to the button and set the color again after each event; test-first with unit tests for the button's messages and for sending the color again without repeating the speeds; verify with the real hub "Button is pressed shortly", also several times in a row and while a motor runs, and "Button is pressed long"; write in the README what the button does to the color

## Workflow follow-up

- Archive the change after all checkboxes are merged.
