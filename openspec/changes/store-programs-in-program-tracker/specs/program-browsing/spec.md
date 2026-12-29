# Spec Delta

## MODIFIED Requirements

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
