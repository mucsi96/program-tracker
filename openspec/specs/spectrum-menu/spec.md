# spectrum-menu Specification

## Purpose

Defines what the menu on the Spectrum's screen shows, so that a child who reads German can choose, start and
understand his programs without help.

## Requirements

### Requirement: The menu speaks German

Every text of the Spectrum's menu SHALL be German, including error messages and those for a grown-up. Names of
programs, listings, key names, setting names and product names SHALL stay as they are. Umlauts and ß SHALL be
shown as such.

#### Scenario: Start screen

- **WHEN** the Spectrum has started
- **THEN** the menu offers "Neues Programm" and "Ausschalten" and explains its keys in German

#### Scenario: Shutting down fails

- **WHEN** he chooses "Ausschalten" and the Pi cannot shut down
- **THEN** the menu says so in German

#### Scenario: Fuse is missing

- **WHEN** he starts a program and Fuse cannot be started
- **THEN** the menu says so in German

#### Scenario: Setting is missing

- **GIVEN** the device token is missing in the settings
- **WHEN** he sends a program
- **THEN** the menu says in German to ask a grown-up and names the missing setting

### Requirement: Technical reasons are not shown in English

When a cause is known only as an English message, such as an answer of Program Tracker or of the operating
system, the menu SHALL say in German what did not work instead of showing that message.

#### Scenario: Program Tracker refuses a program

- **WHEN** Program Tracker refuses "ratespiel" with an English reason
- **THEN** the menu says in German that Program Tracker does not accept "ratespiel"
- **AND** the English reason is not shown

### Requirement: Highlighted listing in the menu

The menu SHALL show a program's listing with line numbers, keywords, strings, numbers and REM comments told
apart by color. Highlighting SHALL NOT change the text.

#### Scenario: Keyword, string and number

- **WHEN** he selects a program with the line `10 PRINT "GO TO 10";5`
- **THEN** 10 has the color of line numbers, PRINT that of keywords, `"GO TO 10"` that of strings and 5 that of
  numbers

#### Scenario: Comment

- **WHEN** he selects a program with the line `20 REM PRINT 5`
- **THEN** everything after REM has the color of comments

#### Scenario: Name with a digit

- **WHEN** he selects a program with the line `30 LET a1=7`
- **THEN** 7 has the color of numbers and a1 does not

#### Scenario: Unreadable program

- **WHEN** he selects a tape without a readable BASIC program
- **THEN** the menu says so instead of a listing, without highlighting
