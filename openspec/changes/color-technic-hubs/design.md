# Design

## Context

- The Linux text console has 16 colors. `stripes::set_console_palette` already sets red, green, yellow and cyan to the
  Spectrum's bright ones, such as `ff0000`. Black, gray and white are used for text.
- The hub's light is port `0x32` inside the hub. It takes a preset number from 0 to 10 or any RGB value.
- LEGO's document describes that a short press on the button changes the color when a hub is used with LEGO's remote. When
  another device is in control, a hub seems to only ask it for a new color. This is not confirmed for the Technic
  hub. No command to lock the color is documented.
- The hub reports presses of its button to whoever subscribes.
- `Connection::talk` compares what a hub was told last (`Speeds`) with the wanted state and sends the difference.
- The menu is tested at 80 × 25 characters, which leaves 15 lines inside the page's border.

## Goals / Non-Goals

**Goals:**

- One definition of each color, used for the light and for the screen, so they can't drift apart.

**Non-Goals:**

- No general interface for the light, such as blinking or free colors.

## Decisions

### Five fixed colors

| Order | Color | RGB | Title | In messages |
| --- | --- | --- | --- | --- |
| 1 | red | `ff0000` | Rot | Der rote Hub |
| 2 | green | `00ff00` | Grün | Der grüne Hub |
| 3 | yellow | `ffff00` | Gelb | Der gelbe Hub |
| 4 | cyan | `00ffff` | Hellblau | Der hellblaue Hub |
| 5 | magenta | `ff00ff` | Pink | Der pinke Hub |

The first four are in the console's palette already. Magenta is the fifth bright Spectrum color; `set_console_palette` sets it
at index 5 and 13. White was rejected because the light also flashes white while a hub waits for a connection, and because text is white. Blue
is hard to read on black.

`hub` owns an enum `Colour` with its RGB value. `Hub` and `News` carry it instead of the name, and the name is no longer
read. German words stay in the menu's modules. The screen draws `Color::Rgb` from the same value the hub gets.

### The first free color

When a hub is connected, it gets the first color that no hub in the state has. This is a pure function of the state. Remembering
colors per hub would need rules for conflicts, and nobody asked for it.

The limit is the length of the list. It counts connections that are being made too, so there is always a free color. A hub that can't
be connected is left alone and is found again once there is room, because the search goes on.

### RGB for the light

| Purpose | Bytes |
| --- | --- |
| Switch the light to RGB, once per connection | `0A 00 41 32 01 01 00 00 00 00` |
| Set the color | `0A 00 81 32 11 51 01 red green blue` |
| Subscribe to the button | `05 00 01 02 02` |
| Button pressed or released (from the hub) | `06 00 01 02 06 01`, `06 00 01 02 06 00` |

LEGO's presets would save the first message, but the RGB values are what ties the light to the screen.

### The color is set again after every button event

What a hub was told last also covers the light. A button event marks the light as not known, so the existing loop sends the color
again. No timer or second mechanism is needed. Speeds are sent before the light, so a stop is never kept waiting.

### Two rows of hubs

Up to three boxes stand side by side, 26 columns each, which is exactly what the longest port needs. The fourth and fifth go in a second row. For two
rows to fit into 15 lines, the battery level moves into the bottom border, so a box has 6 lines instead of 7. Below the
page's 3 lines of text this fills the screen exactly.

The title is black on the hub's color. The border keeps showing the selection in yellow, so a yellow hub isn't mistaken for the
selected one: only its title is yellow. Left and Right keep their order, from the first row to the second.

With five hubs, the page says "Mehr als fünf Hubs gehen nicht." instead of asking for another one.

## Risks / Trade-offs

- [An LED mixes colors differently than a screen, so yellow or pink may look off] → 1.2 compares all five with the real hub. If one
  is wrong, that color gets its own value for the light, next to the one for the screen.
- [The hub may change its color after the button event, so that ours is overwritten] → 1.3 tries short presses on the real hub. If it
  happens, the color is also set again when the hub asks for a new one (message type `0x08`).
- [Wrong color for a moment after a press] → Accepted. The spec allows a second.
- [The Pi 3B may not hold five connections] → 1.1 tries as many hubs as we have and records the number.
- [Children who don't tell colors apart well] → The word is always next to the color.
