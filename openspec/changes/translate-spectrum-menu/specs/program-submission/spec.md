# Spec Delta

## MODIFIED Requirements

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
