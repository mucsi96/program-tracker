# program-submission Specification

## Purpose

Defines how a program gets from the ZX Spectrum to Program Tracker: what a device sends, how it becomes a
program or a new version, what is refused, and how the Spectrum sends it and keeps its screenshot.

## Requirements

### Requirement: Submit a program

A device SHALL be able to submit a program with its name, language and listing, and optionally a
screenshot (PNG) and a tape (TAP). The submission time SHALL be the time the server receives it, because
the Raspberry Pi has no clock of its own while offline. Submitting SHALL NOT change whether a program is a
favorite.

#### Scenario: First submission

- **WHEN** a device submits "ratespiel" for the first time
- **THEN** the device's programs include "ratespiel" with this listing, and it is no favorite
- **AND** once it is marked as favorite, the web app lists it as submitted today with 1 version

#### Scenario: Listing only

- **WHEN** a device submits a program without a screenshot and without a tape
- **THEN** it is accepted

### Requirement: Sending again adds a version

A submission with the name and language of an existing program SHALL become that program's next version,
numbered from 1. Names SHALL be compared exactly, after trimming surrounding spaces.

#### Scenario: Changed program

- **GIVEN** "ratespiel" has 1 version
- **WHEN** a device submits "ratespiel" with a different listing
- **THEN** "ratespiel" has 2 versions and version 1 is unchanged

### Requirement: Sending an unchanged program adds nothing

A submission whose listing equals the program's latest version SHALL NOT add a version or change its
submission day. A screenshot or tape it carries SHALL replace the one stored with that version. A repeated
submission is therefore safe.

#### Scenario: Same listing twice

- **GIVEN** "ratespiel" was submitted yesterday
- **WHEN** a device submits it again unchanged
- **THEN** it still has 1 version, submitted yesterday

#### Scenario: Screenshot added later

- **GIVEN** the latest version of "ratespiel" has no screenshot
- **WHEN** a device submits it again unchanged with a screenshot
- **THEN** that version shows the screenshot

#### Scenario: Missing screenshot keeps the stored one

- **GIVEN** the latest version of "ratespiel" has a screenshot
- **WHEN** a device submits it again unchanged without a screenshot
- **THEN** that version still shows its screenshot

### Requirement: Invalid submissions are refused

The API SHALL refuse, with a message saying what is wrong, a submission with an empty name or one over 100
characters, an unknown language, an empty listing, a listing over 100 KB, a screenshot that is not a PNG or
is over 200 KB, or a tape over 64 KB. A refused submission SHALL change nothing.

#### Scenario: Screenshot is not a PNG

- **WHEN** a device submits a program whose screenshot is a text file
- **THEN** the submission is refused with a message naming the screenshot
- **AND** no program is added

### Requirement: The Spectrum keeps the screen of a run as the screenshot

A program's screenshot SHALL be the screen when it last stopped, or when Fuse was closed while it was still
running. Listing or editing afterwards SHALL NOT change it. A program SHALL get the screenshot only if the
code that ran is exactly the code saved under its name, whether it was saved before or after the run. A version
whose code has not run SHALL have no screenshot.

#### Scenario: Run, then close

- **GIVEN** he opened the favorite "zaehlen" and it printed 1 to 10
- **WHEN** he closes Fuse
- **THEN** its screenshot in Program Tracker shows 1 to 10

#### Scenario: New program saved under a name

- **GIVEN** he started with an empty Spectrum, saved "summe" and ran it
- **WHEN** he closes Fuse
- **THEN** the screen of that run belongs to "summe"

#### Scenario: Run first, then saved

- **GIVEN** he started with an empty Spectrum and ran a program
- **WHEN** he saves it as "summe" without changing it
- **THEN** the screen of that run belongs to "summe"

#### Scenario: Back to the listing

- **GIVEN** he opened "zaehlen", it printed 1 to 10, and he then listed it
- **WHEN** he closes Fuse
- **THEN** its screenshot shows 1 to 10, not the listing

#### Scenario: Stopped with BREAK

- **GIVEN** he stopped a running program with BREAK and went back to its listing
- **WHEN** he closes Fuse
- **THEN** its screenshot shows the screen when it was stopped

#### Scenario: Still running

- **WHEN** he closes Fuse while the opened program runs
- **THEN** its screenshot shows the screen at that moment

#### Scenario: Changed but not saved

- **GIVEN** he opened "zaehlen", changed it and ran it, but did not save it
- **WHEN** he closes Fuse
- **THEN** the screenshot of "zaehlen" is unchanged

#### Scenario: Changed and saved without running

- **GIVEN** the latest version of "zaehlen" has a screenshot
- **WHEN** he changes it, saves it without running it and closes Fuse
- **THEN** the new version has no screenshot until its code runs
- **AND** the version before keeps its own

#### Scenario: Nothing ran

- **WHEN** he opens Fuse, only looks at a listing and closes it
- **THEN** no screenshot changes
