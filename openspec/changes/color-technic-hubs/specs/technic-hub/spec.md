# Spec Delta

## ADDED Requirements

### Requirement: Every hub has its own color

The Spectrum SHALL give each hub it connects the first color of the list red, green, yellow, light blue and pink that no other
connected hub has. The hub's light and the menu SHALL show that same color for as long as the hub is connected.

#### Scenario: Two hubs

- **GIVEN** no hub is connected
- **WHEN** he connects two hubs one after the other
- **THEN** the light of the first one is red and that of the second one green
- **AND** the menu shows the first one in red and the second one in green

#### Scenario: A color becomes free

- **GIVEN** a red, a green and a yellow hub are connected
- **WHEN** the green one is switched off and another hub is connected
- **THEN** the new hub is green, and the other two keep their colors

#### Scenario: Messages

- **WHEN** a red hub is connected, disconnected or lost
- **THEN** the message calls it the red hub, in German

### Requirement: The color can't be changed on the hub

While a hub is connected, a short press on its button SHALL NOT change its color for longer than a second. Switching the hub off with
its button SHALL still work.

#### Scenario: Button is pressed shortly

- **GIVEN** a connected hub is green
- **WHEN** he presses its button shortly
- **THEN** within a second its light is green, and the menu still shows it in green

#### Scenario: Button is pressed long

- **WHEN** he holds the button of a connected hub until it switches off
- **THEN** the hub is off, and the menu says that the connection ended

## MODIFIED Requirements

### Requirement: Connect a hub

While "Technic Hub" is open in the Spectrum's menu, it SHALL look for LEGO Technic hubs (88012) that are switched on, and
connect each one it finds without a code or a confirmation, up to five at once. While it is not open, no new hub SHALL be
connected.

#### Scenario: First hub

- **GIVEN** "Technic Hub" is open and says to press the hub's green button
- **WHEN** he presses the button on the hub
- **THEN** the hub appears as connected without him doing anything more

#### Scenario: Second hub

- **GIVEN** one hub is connected
- **WHEN** he switches on another one
- **THEN** both are listed as connected

#### Scenario: Five hubs

- **WHEN** five hubs are connected
- **THEN** all five are visible at once with their ports
- **AND** the menu says that no more hubs can be connected

#### Scenario: Sixth hub

- **GIVEN** five hubs are connected
- **WHEN** he switches on a sixth one
- **THEN** it is not connected, and the five stay connected

#### Scenario: Used with the LEGO app

- **GIVEN** "Technic Hub" is not open
- **WHEN** he switches on a hub to use it with the LEGO app
- **THEN** the Spectrum does not connect it

#### Scenario: Other Bluetooth devices

- **WHEN** other Bluetooth devices are nearby
- **THEN** they are neither listed nor connected

### Requirement: See the hub live

The menu SHALL show for each connected hub its color, also as a German word, its battery level and what is plugged into
ports A to D, and SHALL follow changes within 2 seconds, except the battery level, which may take a minute. It SHALL NOT
show the hub's name.

#### Scenario: Color instead of the name

- **GIVEN** a connected hub is red
- **WHEN** he looks at "Technic Hub"
- **THEN** the hub's title is "Rot" in red, and its name is not shown

#### Scenario: Motor is plugged in

- **GIVEN** port A of a connected hub is empty
- **WHEN** he plugs in a large motor
- **THEN** port A shows a large motor

#### Scenario: Unplugged

- **WHEN** he unplugs it
- **THEN** port A is shown as empty

#### Scenario: Unknown part

- **WHEN** he plugs in a part the menu does not know
- **THEN** the port shows that something unknown is plugged in

#### Scenario: Hub is switched off

- **WHEN** he switches off a connected hub
- **THEN** it is no longer shown as connected, and the menu says that the connection ended
