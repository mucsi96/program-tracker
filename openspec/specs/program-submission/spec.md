# program-submission Specification

## Purpose

Defines how a program gets from the ZX Spectrum to Program Tracker: what a device sends, how it becomes a
program or a new version, what is refused, and how the Spectrum sends it and keeps its screenshot.

## Requirements

### Requirement: Submit a program

A device SHALL be able to submit a program with its name, language and listing, and optionally a
screenshot (PNG) and a tape (TAP). The submission time SHALL be the time the server receives it, because
the Raspberry Pi has no clock of its own while offline.

#### Scenario: First submission

- **WHEN** a device submits "ratespiel" for the first time
- **THEN** the web app lists "ratespiel" as submitted today with 1 version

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

### Requirement: The Spectrum sends with one key

In the Spectrum's program menu, pressing S SHALL send the selected program with its listing, a tape that
starts by itself, and its screenshot when there is one. Without a connection the program SHALL be kept and
sent with the next send or the next start of the menu. The menu SHALL stay usable while sending and SHALL
say what happened in one short German sentence.

#### Scenario: Sent

- **WHEN** he selects "ratespiel" and presses S
- **THEN** the menu says "ratespiel wurde gesendet!"

#### Scenario: No connection

- **GIVEN** the Pi is offline
- **WHEN** he sends "ratespiel" and starts the menu again once it is online
- **THEN** "ratespiel" is listed in Program Tracker without him doing anything more

#### Scenario: Token no longer valid

- **GIVEN** the device's token was revoked
- **WHEN** he sends a program
- **THEN** the menu says in German that the Spectrum is not connected to Program Tracker and to ask a grown-up
- **AND** the program is kept and goes out once a valid token is configured

### Requirement: The Spectrum keeps the screen of a run as the screenshot

A program's screenshot SHALL be the screen when it last stopped, or when Fuse was closed while it was still
running. Listing or editing afterwards SHALL NOT change it. A program SHALL get the screenshot only if the
code that ran is exactly the code saved under its name, whether it was saved before or after the run. Saving
changed code without running it SHALL remove the program's earlier screenshot. Sending SHALL stay a separate
step, with S.

#### Scenario: Run, then close

- **GIVEN** he opened "zaehlen" and it printed 1 to 10
- **WHEN** he closes Fuse and sends "zaehlen"
- **THEN** its screenshot in Program Tracker shows 1 to 10

#### Scenario: New program saved under a name

- **GIVEN** he started with an empty Spectrum, saved "summe" and ran it
- **WHEN** he closes Fuse
- **THEN** the screen of that run belongs to "summe"

#### Scenario: Back to the listing

- **GIVEN** he opened "zaehlen", it printed 1 to 10, and he then listed it
- **WHEN** he closes Fuse and sends "zaehlen"
- **THEN** its screenshot in Program Tracker shows 1 to 10, not the listing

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

- **GIVEN** "zaehlen" has a screenshot
- **WHEN** he changes it, saves it without running it and closes Fuse
- **THEN** "zaehlen" has no screenshot until its new code runs

#### Scenario: Nothing ran

- **WHEN** he opens Fuse, only looks at a listing and closes it
- **THEN** no screenshot changes
