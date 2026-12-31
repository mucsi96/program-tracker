# Spec Delta

## ADDED Requirements

### Requirement: A stopped motor brakes

A motor that is stopped SHALL brake instead of running freely, no matter whether a key, a program or a released input stopped
it. Lights SHALL be off when stopped.

#### Scenario: Turn a stopped motor by hand

- **GIVEN** a motor ran and was stopped
- **WHEN** he turns it by hand
- **THEN** it is clearly harder to turn than with the hub switched off

#### Scenario: Light

- **GIVEN** a light is on
- **WHEN** it is stopped
- **THEN** it is off
