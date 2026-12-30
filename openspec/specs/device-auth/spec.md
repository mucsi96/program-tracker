# device-auth Specification

## Purpose

Lets the owner connect devices such as the ZX Spectrum with named, revocable tokens, so that a device can
submit programs without the web sign-in and can do nothing else.

## Requirements

### Requirement: Create a device token

The signed-in owner SHALL be able to create a device token with a name, under Settings > Devices. The
token SHALL be shown exactly once, at creation, with a copy action, and SHALL contain at least 256 bits of
randomness.

#### Scenario: Token is shown once

- **WHEN** the owner creates a token named "ZX Spectrum"
- **THEN** the web app shows the token with a copy action
- **AND** after leaving that view, the token cannot be displayed again

#### Scenario: Name is required

- **WHEN** the owner tries to create a token with an empty name
- **THEN** no token is created and the name field shows an error

### Requirement: Tokens are not stored in recoverable form

The API SHALL store only a one-way hash of each token.

#### Scenario: Database holds no token

- **GIVEN** a token has been created
- **WHEN** the stored token records are inspected
- **THEN** none of them contains the token

### Requirement: List and revoke devices

The owner SHALL see every device token with its name, creation time and last use, and SHALL be able to
revoke any of them after confirming. A revoked token SHALL stop working immediately. Programs submitted
with it SHALL be kept.

#### Scenario: Revoked token is refused

- **GIVEN** a device that has submitted a program
- **WHEN** the owner revokes its token and the device submits again
- **THEN** the submission is refused as unauthorized
- **AND** the program submitted earlier is still listed

#### Scenario: Last use is shown

- **WHEN** a device submits a program
- **THEN** its entry under Devices shows when it was last used

### Requirement: Device tokens and sign-ins are not interchangeable

The endpoints for devices SHALL be reachable without the web sign-in and SHALL accept only a device token as
bearer token. Missing, malformed, unknown and revoked tokens SHALL get the same answer. Every other
endpoint SHALL refuse device tokens.

#### Scenario: Missing and unknown tokens look the same

- **WHEN** a program is submitted without a token, and again with an unknown token
- **THEN** both are refused as unauthorized with the same response

#### Scenario: Device token cannot read programs

- **WHEN** the owner's program list is requested with only a device token
- **THEN** the request is refused as unauthorized

#### Scenario: Sign-in cannot submit

- **WHEN** a program is submitted with the owner's access token
- **THEN** the submission is refused as unauthorized

#### Scenario: Device reads its own list

- **WHEN** the device's program list is requested with a device token
- **THEN** it contains every program, favorite or not

#### Scenario: Sign-in cannot read the device's list

- **WHEN** the device's program list is requested with the owner's access token
- **THEN** the request is refused as unauthorized
