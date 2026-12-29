# Spec Delta

## MODIFIED Requirements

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
