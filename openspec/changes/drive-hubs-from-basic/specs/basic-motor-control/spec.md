# Spec Delta

## ADDED Requirements

### Requirement: A program runs motors

A BASIC program in Fuse SHALL be able to run what is plugged into ports A to D of every connected hub with `OUT`, with a power from
-100 to 100 percent, where 0 stops it. The number of a motor SHALL depend only on the hub's color and the port. Larger values SHALL
count as full power. Numbers without a motor SHALL be ignored.

#### Scenario: Two hubs

- **GIVEN** a red and a green hub with a motor on port A each
- **WHEN** a program sets the red one to 50 and the green one to -100
- **THEN** the red one turns with half power, and the green one the other way with full power

#### Scenario: Only the green hub

- **GIVEN** a program drives port A of the green hub
- **WHEN** it runs again while the green hub is connected and no red one is
- **THEN** it drives the same motor

#### Scenario: Nothing there

- **WHEN** a program runs a motor of a hub that isn't connected
- **THEN** nothing moves, and the program goes on without an error

#### Scenario: Command without a program

- **WHEN** he types an `OUT` for a motor without a line number
- **THEN** the motor runs until he stops it

### Requirement: A program reads the controller

A program SHALL be able to read both sticks, the D-pad, the triggers and the buttons of a game controller with `IN`, each with a number of its
own. Sticks and D-pad SHALL be -100 to 100 with up and right positive, triggers 0 to 100, and buttons 0 or 100. Released
inputs SHALL be exactly 0.

#### Scenario: Button

- **WHEN** a program reads the lower button while he holds it, and again after he let it go
- **THEN** it gets 100, and then 0

#### Scenario: Stick at rest

- **WHEN** he lets go of a stick
- **THEN** the program reads 0

#### Scenario: Plugged in later

- **GIVEN** a program runs without a controller and reads 0
- **WHEN** he plugs in and switches on a controller
- **THEN** within 5 seconds the program reads its inputs

### Requirement: A program connects inputs to motors

A program SHALL be able to connect any input to any motor on any hub, and the motor SHALL then follow the input without the program
doing anything more. Several inputs and motors SHALL be combinable freely, and each connection SHALL be reversible. Several inputs
of one motor SHALL be added, limited to full power.

#### Scenario: Several sticks and hubs

- **GIVEN** a program connected the left stick to a motor of the red hub and the right stick to one of the green hub
- **WHEN** he pushes both sticks half way
- **THEN** both motors run at about half power at the same time

#### Scenario: One input for two motors

- **GIVEN** a program connected one stick to a motor on each of two hubs, the second one reversed
- **WHEN** he pushes the stick
- **THEN** both run with the same power in opposite directions

#### Scenario: Two inputs for one motor

- **GIVEN** a program connected the right trigger to a motor, and the left trigger reversed to the same one
- **WHEN** he pulls first the right and then only the left trigger
- **THEN** the motor runs forwards and then backwards

#### Scenario: Program is busy

- **GIVEN** a stick is connected and the program waits in a `PAUSE`
- **WHEN** he moves the stick
- **THEN** the motor follows as fast as otherwise

#### Scenario: Program sets the motor itself

- **GIVEN** a stick is connected to a motor
- **WHEN** the program sets the power of this motor
- **THEN** the motor runs with it and no longer follows the stick

### Requirement: A program changes what the inputs do

A program SHALL be able to remove one or all connections and make others at any time. Removing a connection SHALL stop its motor. An input
that is not at rest when it is connected SHALL move nothing until it was at rest once.

#### Scenario: Switch between driving and crane

- **GIVEN** the example program drives the tracks of a crane with both sticks
- **WHEN** he presses the lower button and then moves the sticks
- **THEN** the boom, jib, turntable and winch move, on both hubs, and the tracks stand still
- **AND** the screen shows the mode

#### Scenario: Switch back

- **WHEN** he presses the button again
- **THEN** the sticks drive the tracks, and the other four stand still

#### Scenario: Switch with a stick held

- **GIVEN** he drives with the left stick pushed
- **WHEN** he presses the button without letting go of the stick
- **THEN** the tracks stop and the boom stands still
- **AND** the boom moves once he has released the stick and pushes it again

#### Scenario: Connected again in a loop

- **GIVEN** a program makes the same connection again and again
- **WHEN** he holds the stick
- **THEN** the motor runs without interruption

### Requirement: Motors never run on by themselves

All motors SHALL stop and all connections SHALL end when the BASIC program stops for any reason, when the Spectrum is reset, and when
Fuse is closed or crashes. Without a controller, all its inputs SHALL count as released within 2 seconds.

#### Scenario: BREAK

- **GIVEN** a program runs a motor and has connected another one
- **WHEN** he stops the program with BREAK
- **THEN** both motors stop, and the stick moves nothing any more

#### Scenario: Fuse is closed

- **WHEN** he closes Fuse while motors run
- **THEN** they stop

#### Scenario: Controller is switched off

- **GIVEN** he holds a stick that drives a motor
- **WHEN** the controller is switched off
- **THEN** the motor stops within 2 seconds, and the program goes on

#### Scenario: Hub is lost

- **GIVEN** a program drives two hubs
- **WHEN** one of them is switched off
- **THEN** the other one can still be driven

### Requirement: Motors follow without a noticeable delay

With a controller on the USB adapter, a connected motor SHALL start and stop within 100 ms after the input changed, in at least nine of
ten tries, also with two hubs.

#### Scenario: Start and stop

- **WHEN** he pushes a connected stick and lets it go, ten times
- **THEN** the motor starts and stops within 100 ms in at least nine of them
