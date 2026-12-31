# technic-hub Specification

## Purpose

Lets the child connect his LEGO Technic hubs to the Spectrum, see what is connected, and try out motors and lights
with a few keys.

## Requirements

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

### Requirement: Choose a connected port with the arrow keys

Left and Right SHALL move the selection across the ports that have something plugged in, in the order A to D and on
to the next hub. Empty ports SHALL be skipped. A hub with nothing plugged in SHALL be selectable as a whole. The
menu SHALL show clearly what is selected.

#### Scenario: Skip an empty port

- **GIVEN** motors on ports A and C, nothing on port B, and port A is selected
- **WHEN** he presses Right
- **THEN** port C is selected

#### Scenario: On to the next hub

- **GIVEN** two hubs are connected and the last used port of the first one is selected
- **WHEN** he presses Right
- **THEN** the first used port of the second hub is selected

#### Scenario: Selected part is unplugged

- **WHEN** he unplugs the part on the selected port while others are plugged in
- **THEN** another used port is selected

#### Scenario: Selecting changes no motor

- **GIVEN** the motor on port A runs
- **WHEN** he selects port C and starts its motor
- **THEN** both motors run

### Requirement: Drive the selected port in six speed steps

Up SHALL change the speed of the selected port by one step in one direction, and Down by one step in the other. Each
direction SHALL have six steps, the sixth being full power. Pressing the key against the running direction SHALL slow
the port down step by step to a stop before it turns the other way. The menu SHALL show direction and step of every
port.

#### Scenario: Start and speed up

- **GIVEN** the selected motor stands still
- **WHEN** he presses Up three times
- **THEN** it starts with the first press and turns faster with each further one
- **AND** the port is shown as running in that direction at step 3 of 6

#### Scenario: Other direction

- **GIVEN** the selected motor stands still
- **WHEN** he presses Down twice
- **THEN** it turns the other way at step 2 of 6

#### Scenario: Fastest step

- **GIVEN** the selected motor runs at step 6
- **WHEN** he presses the same key again
- **THEN** it stays at step 6

#### Scenario: Slow down and turn around

- **GIVEN** the selected motor runs at step 1 after pressing Up
- **WHEN** he presses Down twice
- **THEN** it stops with the first press and turns the other way at step 1 with the second

#### Scenario: Nothing to drive

- **GIVEN** nothing is plugged into the hub
- **WHEN** he presses Up
- **THEN** nothing runs, and the menu says to plug something in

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

- **WHEN** he disconnects the hub of the selected port with the key the menu names
- **THEN** it is no longer connected and is not connected again until it is switched on again

### Requirement: Bluetooth problems are explained

When Bluetooth is missing or switched off, "Technic Hub" SHALL say in German that it does not work and to ask a grown-up. All
other parts of the menu SHALL keep working.

#### Scenario: No Bluetooth

- **GIVEN** the Pi's Bluetooth service does not run
- **WHEN** he opens "Technic Hub"
- **THEN** the menu says so, and he can go back and start programs as usual
