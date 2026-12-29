# Spec Delta

## Purpose

Lets the child connect his LEGO Technic hubs to the Spectrum, see what is connected, and try out motors and lights
with a few keys.

## ADDED Requirements

### Requirement: Connect a hub

While "Technic Hub" is open in the Spectrum's menu, it SHALL look for LEGO Technic hubs (88012) that are switched on, and
connect each one it finds without a code or a confirmation. While it is not open, no new hub SHALL be connected.

#### Scenario: First hub

- **GIVEN** "Technic Hub" is open and says to press the hub's green button
- **WHEN** he presses the button on the hub
- **THEN** the hub appears as connected without him doing anything more

#### Scenario: Second hub

- **GIVEN** one hub is connected
- **WHEN** he switches on another one
- **THEN** both are listed as connected

#### Scenario: Used with the LEGO app

- **GIVEN** "Technic Hub" is not open
- **WHEN** he switches on a hub to use it with the LEGO app
- **THEN** the Spectrum does not connect it

#### Scenario: Other Bluetooth devices

- **WHEN** other Bluetooth devices are nearby
- **THEN** they are neither listed nor connected

### Requirement: See the hub live

The menu SHALL show for each connected hub its name, its battery level and what is plugged into ports A to D, and SHALL
follow changes within 2 seconds, except the battery level, which may take a minute.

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

### Requirement: Try out the ports with keys

The menu SHALL offer for each port one key that runs it forward and one that runs it backward. Pressing the key of the
running direction again SHALL stop the port. The menu SHALL show which ports run in which direction.

#### Scenario: Forward and stop

- **GIVEN** a motor on port A
- **WHEN** he presses Q
- **THEN** the motor turns, and port A is shown as running forward
- **AND** pressing Q again stops it

#### Scenario: Change direction

- **GIVEN** the motor on port A runs forward
- **WHEN** he presses A
- **THEN** it turns the other way

#### Scenario: Two motors

- **WHEN** he presses the forward keys of ports A and B
- **THEN** both motors turn at the same time

#### Scenario: Two hubs

- **GIVEN** two hubs are connected
- **WHEN** he selects the second one and presses Q
- **THEN** only the motor on the second hub turns

#### Scenario: Empty port

- **WHEN** he presses the key of an empty port
- **THEN** nothing runs, and the menu says that nothing is plugged in there

### Requirement: Motors can always be stopped

Space SHALL stop everything on all hubs at once. Leaving "Technic Hub" SHALL do the same.

#### Scenario: Stop all

- **GIVEN** three motors run
- **WHEN** he presses Space
- **THEN** all three stop

#### Scenario: Leaving

- **GIVEN** a motor runs
- **WHEN** he goes back to the menu
- **THEN** it stops

### Requirement: The connection stays

A connected hub SHALL stay connected outside "Technic Hub", also while Fuse runs, until he disconnects it, switches it off
or shuts down the Spectrum. The menu SHALL show how many hubs are connected.

#### Scenario: Through Fuse

- **GIVEN** a hub is connected
- **WHEN** he starts a program in Fuse and comes back
- **THEN** the hub is still connected

#### Scenario: Disconnect

- **WHEN** he disconnects the selected hub with the key the menu names
- **THEN** it is no longer connected and is not connected again until it is switched on again

### Requirement: Bluetooth problems are explained

When Bluetooth is missing or switched off, "Technic Hub" SHALL say in German that it does not work and to ask a grown-up. All
other parts of the menu SHALL keep working.

#### Scenario: No Bluetooth

- **GIVEN** the Pi's Bluetooth service does not run
- **WHEN** he opens "Technic Hub"
- **THEN** the menu says so, and he can go back and start programs as usual
