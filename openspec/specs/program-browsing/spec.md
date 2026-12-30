# program-browsing Specification

## Purpose

Lets the signed-in owner see which programs were written and how they progress: the list, each program's
highlighted listing and screenshot, when it was submitted, and its earlier versions.

## Requirements

### Requirement: List of programs

The web app SHALL open on the list of the programs marked as favorite, most recently submitted first. Each entry
SHALL show the name, the language, the submission day and screenshot of the latest version, and the number of
versions, and SHALL lead to the program's page. The list SHALL work on a phone.

#### Scenario: Newest first

- **GIVEN** the favorite "summe" was last submitted 6 days ago and the favorite "ratespiel" today
- **WHEN** the owner opens the web app
- **THEN** "ratespiel" is listed before "summe"

#### Scenario: Only favorites

- **GIVEN** "ratespiel" is a favorite and "test" is not
- **WHEN** the owner opens the web app
- **THEN** only "ratespiel" is listed

#### Scenario: No programs yet

- **GIVEN** no program is a favorite
- **WHEN** the owner opens the web app
- **THEN** it says there are no programs yet, that they appear once they are marked as favorite on the Spectrum, and
  links to Settings > Devices

#### Scenario: Program without a screenshot

- **GIVEN** the latest version of "summe" has no screenshot
- **WHEN** the owner opens the web app
- **THEN** its entry shows a "No screenshot" placeholder

### Requirement: Friendly submission day

A submission day SHALL be shown relative to today, counted in calendar days of the browser's time zone:
"today", "yesterday", "N days ago" up to 6 days, then in whole weeks ("last week", "2 weeks ago") up to 29
days, whole 30-day months ("last month", "3 months ago") up to 364 days, and whole years after that. The
program page SHALL also show the exact date and time.

#### Scenario: Late yesterday

- **GIVEN** a program was submitted yesterday at 23:50
- **WHEN** the owner opens the web app at 00:10
- **THEN** its submission day is "yesterday"

#### Scenario: Older submission

- **GIVEN** a program was submitted 15 days ago
- **WHEN** the owner opens the web app
- **THEN** its submission day is "2 weeks ago"

### Requirement: Program page

A program's page SHALL have its own address and show the latest version's screenshot, submission day and
complete listing exactly as submitted, with a button that copies the listing.

#### Scenario: Open a program

- **WHEN** the owner opens "ratespiel" from the list
- **THEN** the page shows its latest listing, submission day and screenshot

#### Scenario: Unknown program

- **WHEN** the owner opens the address of a program that does not exist
- **THEN** the page says the program was not found and links to the list

### Requirement: Earlier versions

The program page SHALL list every version with its number and submission day, newest first. Choosing one
SHALL show that version's listing and screenshot at its own address.

#### Scenario: Look at the first version

- **GIVEN** "ratespiel" has 3 versions
- **WHEN** the owner chooses version 1
- **THEN** the page shows the listing and screenshot of version 1
- **AND** reloading the page still shows version 1

### Requirement: Highlighted Sinclair BASIC

A Sinclair BASIC listing SHALL be shown with its line numbers, keywords, strings, numbers and REM comments
told apart by color. Keywords SHALL be recognised as the Spectrum does, including those of two words such as
GO TO and DEF FN, and not inside strings, comments or longer names. Highlighting SHALL NOT change the text.

#### Scenario: Keyword inside a string

- **WHEN** the page shows `10 PRINT "GO TO 10"`
- **THEN** only PRINT is highlighted as a keyword

#### Scenario: Comment

- **WHEN** the page shows `20 REM PRINT 5`
- **THEN** everything after REM is highlighted as a comment

#### Scenario: Unusual characters

- **WHEN** a listing contains block graphics and codes such as `\{16}`
- **THEN** they are shown exactly as submitted

### Requirement: Reading requires the owner's sign-in

Programs, listings, screenshots and tapes SHALL be available only to a signed-in user with the
`readPrograms` role.

#### Scenario: Role is missing

- **WHEN** a signed-in user without the `readPrograms` role requests the programs
- **THEN** the request is refused as forbidden
