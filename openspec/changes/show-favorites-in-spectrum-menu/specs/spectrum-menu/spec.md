# Spec Delta

## Purpose

Defines what the menu on the Spectrum's screen shows, so that a child who reads German can choose, start and
understand his programs without help.

## ADDED Requirements

### Requirement: Favorites are recognizable in the menu

The menu SHALL show a mark next to the name of every favorite, in the list and above its listing. The mark SHALL
be recognizable by its shape, not only by color, and SHALL follow a change at once.

#### Scenario: One favorite among others

- **GIVEN** "ratespiel" is a favorite and "summe" is not
- **WHEN** he looks at the menu
- **THEN** "ratespiel" has the mark and "summe" does not

#### Scenario: Marked just now

- **WHEN** he selects "summe" and marks it as favorite
- **THEN** "summe" has the mark without restarting the menu

#### Scenario: Marking fails

- **GIVEN** the Pi is offline
- **WHEN** he tries to mark "summe"
- **THEN** "summe" gets no mark and the menu says that it did not work

#### Scenario: Names stay aligned

- **WHEN** the list shows favorites and other programs
- **THEN** all names start in the same column

### Requirement: The key help matches the selected program

The key help SHALL offer to mark a program that is no favorite, and to remove the mark from one that is.

#### Scenario: Selected favorite

- **GIVEN** "ratespiel" is a favorite
- **WHEN** he selects it
- **THEN** the key help says that F removes the mark
