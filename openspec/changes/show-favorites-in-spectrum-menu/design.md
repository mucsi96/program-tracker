# Design

## Context

The menu knows from Program Tracker which programs are favorites, and F changes it. It runs on the Linux text
console, which draws only what its font contains.

## Goals / Non-Goals

**Goals:**

- A mark that certainly appears on the screen.

**Non-Goals:**

- No own console font.

## Decisions

- **The mark is a yellow `♦`.** A star would be the obvious choice, but none of the Lat15, Uni2 and Uni3 console
  fonts of Debian 13 that I checked on 2026-12-29 contains `★`, `☆` or `✓`, and only one contains `♥`. The console would show a
  blank or a question mark. `♦` is in all of them, including the Pi's default `Lat15-Fixed16`. A plain `*` works as
  well, but looks like a character of the name.
- **It stands before the name in a column of its own**, two characters wide and blank for the others, so names stay
  aligned. "Neues Programm" and "Ausschalten" also leave it blank.
- **On the selected row**, which is black on yellow, the mark takes the row's colors. Its shape still tells.
- **The mark shows what Program Tracker has confirmed.** It changes when the answer arrives, not when F is pressed, so
  it never has to be taken back.

## Risks / Trade-offs

- [The Pi may use a font without `♦`] → 1.2 checks it on the screen. `*` is the fallback.
