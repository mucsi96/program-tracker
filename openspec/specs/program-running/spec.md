# program-running Specification

## Purpose

Lets the owner run a submitted program in a ZX Spectrum emulator on its page, to try what it does without
sitting at the Spectrum.

## Requirements

### Requirement: Run a program in the browser

For a version submitted with a tape, the program page SHALL offer "Run". It SHALL start a ZX Spectrum on
the page that loads the program and runs it without further input. The emulator SHALL be downloaded only
when Run is chosen.

#### Scenario: Run

- **GIVEN** a version of a program that turns the whole screen red
- **WHEN** the owner chooses "Run"
- **THEN** the emulator's screen turns red without any further input

#### Scenario: Name of ten characters

- **GIVEN** a program whose name has ten characters, the longest a Spectrum allows
- **WHEN** the owner chooses "Run"
- **THEN** it runs like any other

#### Scenario: Earlier version

- **WHEN** the owner chooses version 1 and then "Run"
- **THEN** version 1 runs, not the latest

#### Scenario: No tape

- **GIVEN** a version submitted without a tape
- **WHEN** the owner opens it
- **THEN** there is no "Run"

### Requirement: Use the running program

While a program runs, the computer's keyboard SHALL reach it, so programs that use INPUT can be used. The
owner SHALL be able to stop it, which removes the emulator and its sound. Keys typed elsewhere on the page
SHALL NOT reach the program.

#### Scenario: Answer an INPUT

- **GIVEN** a running program that waits for a number and then turns the screen green for 7
- **WHEN** the owner types 7 and Enter
- **THEN** the screen turns green

#### Scenario: Stop

- **WHEN** the owner chooses "Stop" while a program runs
- **THEN** the emulator is gone and the screenshot is shown again

### Requirement: Emulator failure is explained

When the emulator or the tape cannot be loaded, the page SHALL say so and offer to try again. The listing
SHALL stay readable.

#### Scenario: Emulator does not load

- **GIVEN** the emulator's files cannot be reached
- **WHEN** the owner chooses "Run"
- **THEN** the page says the emulator could not be started and offers "Try again"
