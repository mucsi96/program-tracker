# Spec Delta

## MODIFIED Requirements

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
