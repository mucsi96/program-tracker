# program-library Specification

## Purpose

Makes Program Tracker the only place where the Spectrum's programs are kept, so that nothing depends on the SD
card, and defines how the Spectrum lists, opens and saves them.

## Requirements

### Requirement: The menu lists the stored programs

The Spectrum's menu SHALL list every program stored in Program Tracker by name, favorite or not, with the
listing of its latest version.

#### Scenario: Programs are listed

- **GIVEN** Program Tracker holds "summe" and the favorite "ratespiel"
- **WHEN** the Spectrum starts
- **THEN** the menu lists "ratespiel" and "summe" and shows the listing of the selected one

#### Scenario: New SD card

- **GIVEN** a Spectrum with a new SD card and a valid device token
- **WHEN** it starts
- **THEN** the menu lists all programs as before

### Requirement: Open a stored program

Choosing a program SHALL start Fuse with the latest version loaded and not yet running.

#### Scenario: Open

- **WHEN** he chooses "ratespiel"
- **THEN** Fuse loads its latest version, which he can list, change and run

### Requirement: Saving stores the program at once

When he saves a BASIC program with `SAVE "name"`, it SHALL be stored in Program Tracker under that name while Fuse
keeps running. An existing program SHALL get a new version, and a new one SHALL be no favorite.

#### Scenario: New program

- **WHEN** he saves a new program as "zaehlen"
- **THEN** it is stored before he closes Fuse
- **AND** the menu lists "zaehlen" once he has closed it

#### Scenario: Changed program

- **GIVEN** he opened "ratespiel", which has 2 versions
- **WHEN** he changes it and saves it as "ratespiel"
- **THEN** it has 3 versions, and it is still a favorite if it was one

#### Scenario: Power is cut after saving

- **GIVEN** the Spectrum is online and he saved "zaehlen" a minute ago
- **WHEN** the power is cut while Fuse is still running
- **THEN** "zaehlen" is listed at the next start

#### Scenario: Something else than a BASIC program

- **WHEN** he saves a screen with `SAVE "bild" SCREEN$`
- **THEN** nothing is stored, and the menu says so after he has closed Fuse

### Requirement: No programs on the SD card

The Spectrum SHALL NOT keep programs, listings or screenshots on its SD card.

#### Scenario: After a session

- **WHEN** he has opened, changed and saved a program and closed Fuse
- **THEN** none of its files is on the SD card

### Requirement: No connection is explained

Without a connection, or with a token that isn't accepted, the menu SHALL say why it can't show the programs, and
SHALL try again by itself. "Neues Programm" and "Ausschalten" SHALL stay available.

#### Scenario: Start without a connection

- **GIVEN** the Pi is offline
- **WHEN** the Spectrum starts
- **THEN** the menu says that there is no connection and that programs can't be saved now

#### Scenario: Connection comes back

- **GIVEN** the menu says that there is no connection
- **WHEN** the Pi gets online
- **THEN** the programs appear without him doing anything

#### Scenario: Token no longer valid

- **GIVEN** the device's token was revoked
- **WHEN** the Spectrum starts
- **THEN** the menu says that it is not connected to Program Tracker and to ask a grown-up

### Requirement: A save without a connection waits while the Spectrum is on

A program saved without a connection SHALL be stored as soon as the connection is back, as long as the Spectrum
stays on. Until then the menu SHALL say that it is not saved yet, and SHALL ask before switching off.

#### Scenario: Short interruption

- **GIVEN** the connection fails while he is in Fuse
- **WHEN** he saves "zaehlen", closes Fuse and the connection comes back
- **THEN** "zaehlen" is stored without him doing anything

#### Scenario: Switching off too early

- **GIVEN** "zaehlen" is not saved yet
- **WHEN** he chooses "Ausschalten"
- **THEN** the menu says that "zaehlen" would be lost, and switches off only when he chooses it again
