# Spec Delta

## ADDED Requirements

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
say what happened in one short sentence.

#### Scenario: Sent

- **WHEN** he selects "ratespiel" and presses S
- **THEN** the menu says "ratespiel was sent!"

#### Scenario: No connection

- **GIVEN** the Pi is offline
- **WHEN** he sends "ratespiel" and starts the menu again once it is online
- **THEN** "ratespiel" is listed in Program Tracker without him doing anything more

#### Scenario: Token no longer valid

- **GIVEN** the device's token was revoked
- **WHEN** he sends a program
- **THEN** the menu says the Spectrum is not connected to Program Tracker and to ask a grown-up
- **AND** the program is kept and goes out once a valid token is configured

### Requirement: The Spectrum keeps the last screen as the screenshot

When Fuse is closed, its last screen SHALL become the screenshot of the program saved last in that session,
or of the program that was opened when none was saved. When neither applies, no screenshot SHALL be kept.

#### Scenario: Run, then close

- **GIVEN** he opened "zaehlen" and it printed 1 to 10
- **WHEN** he closes Fuse and sends "zaehlen"
- **THEN** its screenshot in Program Tracker shows 1 to 10

#### Scenario: New program saved under a name

- **GIVEN** he started with an empty Spectrum and saved "summe"
- **WHEN** he closes Fuse
- **THEN** the last screen belongs to "summe"
