# program-favorites Specification

## Purpose

Lets the child decide which of his programs his parent sees, by marking them as favorites on the Spectrum.

## Requirements

### Requirement: Mark a program as favorite

In the Spectrum's menu, pressing T SHALL mark the selected program as favorite, or remove the mark if it has one.
The menu SHALL call this sharing ("teilen"), and SHALL say what happened in one short sentence.

#### Scenario: Mark

- **GIVEN** "zaehlen" is no favorite
- **WHEN** he selects it and presses T
- **THEN** the menu says "zaehlen ist jetzt geteilt!"
- **AND** the web app lists "zaehlen"

#### Scenario: Remove the mark

- **GIVEN** "zaehlen" is a favorite
- **WHEN** he selects it and presses T
- **THEN** the menu says "zaehlen ist nicht mehr geteilt."
- **AND** the web app no longer lists it, and the Spectrum's menu still does

#### Scenario: No connection

- **GIVEN** the Pi is offline
- **WHEN** he presses T
- **THEN** the menu says that it did not work, and nothing changes

#### Scenario: Marked again

- **GIVEN** a program with 3 versions whose mark was removed
- **WHEN** he marks it again
- **THEN** the web app shows it with all its versions

### Requirement: The mark belongs to the program

The mark SHALL apply to a program with all its versions, so the web app shows what he saves later without marking it
again.

#### Scenario: Saved after marking

- **GIVEN** "ratespiel" is a favorite with 1 version
- **WHEN** he changes and saves it
- **THEN** its page in the web app shows version 2, and version 1 below it

### Requirement: Other programs stay hidden from the owner

A program that is no favorite SHALL be treated in the web app and by its API as if it did not exist, including its
listings, screenshots and tapes.

#### Scenario: Address of a program without the mark

- **GIVEN** the owner has the address of a program whose mark was removed
- **WHEN** the owner opens it
- **THEN** the page says the program was not found

#### Scenario: Its files

- **WHEN** the owner requests the screenshot or tape of a program that is no favorite
- **THEN** the answer is the same as for an unknown program

### Requirement: Programs sent before are favorites

Every program that was sent to Program Tracker before favorites existed SHALL be a favorite.

#### Scenario: After the update

- **GIVEN** "ratespiel" was sent before the update
- **WHEN** the owner opens the web app after it
- **THEN** "ratespiel" is still listed
