# Spec Delta

## Purpose

Defines what the menu on the Spectrum's screen shows, so that a child who reads German can choose, start and
understand his programs without help.

## ADDED Requirements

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
