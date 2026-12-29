# Spec Delta

## Purpose

Lets the owner send programming assignments to the child, who reads them on the Spectrum and prints them without
help.

## ADDED Requirements

### Requirement: Send an assignment

The owner SHALL be able to write an assignment with a title and a text in Markdown, and see how the text will look
before sending it. Once sent, it SHALL be available on the Spectrum.

#### Scenario: Send

- **WHEN** the owner writes "Zahlen raten" with a text and chooses "Send"
- **THEN** the web app lists "Zahlen raten" as sent today
- **AND** the Spectrum's menu offers it the next time "Aufgaben" is opened

#### Scenario: Preview

- **WHEN** the owner types a heading, a list and a code block
- **THEN** the preview shows them formatted

#### Scenario: Title or text is missing

- **WHEN** the owner chooses "Send" with an empty title or an empty text
- **THEN** nothing is sent and the empty field shows an error

#### Scenario: Too long

- **WHEN** an assignment has a title over 100 characters or a text over 100 KB
- **THEN** it is refused with a message saying what is wrong

### Requirement: List and read assignments in the web app

The web app SHALL list the assignments, newest first, with title and the day they were sent. Each SHALL have its own
address that shows the formatted text.

#### Scenario: Newest first

- **GIVEN** "Summe" was sent 6 days ago and "Zahlen raten" today
- **WHEN** the owner opens the assignments
- **THEN** "Zahlen raten" is listed before "Summe"

#### Scenario: No assignments yet

- **GIVEN** nothing was sent
- **WHEN** the owner opens the assignments
- **THEN** the page says so and offers to write one

#### Scenario: Unknown assignment

- **WHEN** the owner opens the address of an assignment that does not exist
- **THEN** the page says it was not found and links to the list

### Requirement: Change and delete an assignment

The owner SHALL be able to change an assignment, which keeps the day it was sent, and to delete it after confirming.

#### Scenario: Correct a mistake

- **GIVEN** "Zahlen raten" was sent yesterday
- **WHEN** the owner changes its text
- **THEN** the Spectrum shows the new text
- **AND** the web app still lists it as sent yesterday

#### Scenario: Delete

- **WHEN** the owner deletes "Zahlen raten" and confirms
- **THEN** neither the web app nor the Spectrum lists it

### Requirement: Assignments require the owner's role

Reading and changing assignments in the web app SHALL require the `manageAssignments` role.

#### Scenario: Role is missing

- **WHEN** a signed-in user without the role requests the assignments
- **THEN** the request is refused as forbidden

### Requirement: Read an assignment on the Spectrum

The Spectrum's menu SHALL list the assignments, newest first, and show the selected one with headings, bold text, lists,
tables and code told apart. A text longer than the screen SHALL be scrollable. All text of the menu around it SHALL be
German.

#### Scenario: Read

- **GIVEN** the owner sent "Zahlen raten"
- **WHEN** he opens "Aufgaben" and selects it
- **THEN** he sees its title and formatted text

#### Scenario: Long assignment

- **WHEN** he opens an assignment longer than the screen
- **THEN** he can scroll to its end and back with the keys the menu names

#### Scenario: Code is unchanged

- **WHEN** an assignment contains a code block with a program
- **THEN** its lines are shown exactly as written, including spaces

#### Scenario: Nothing to do

- **GIVEN** there are no assignments
- **WHEN** he opens "Aufgaben"
- **THEN** the menu says that there are none

#### Scenario: No connection

- **GIVEN** the Pi is offline
- **WHEN** he opens "Aufgaben"
- **THEN** the menu says in German that there is no connection

### Requirement: Print an assignment

In the Spectrum's menu, pressing D SHALL print the selected assignment on A4 with its title and formatted text. The menu
SHALL stay usable meanwhile and SHALL say what happened.

#### Scenario: Print

- **WHEN** he selects "Zahlen raten" and presses D
- **THEN** the menu says that it is on its way to the printer
- **AND** the page comes out with title, text, umlauts and code as in the web app

#### Scenario: Pressed twice

- **GIVEN** an assignment is being prepared for printing
- **WHEN** he presses D again
- **THEN** it is printed once

#### Scenario: Printer is off

- **GIVEN** the printer is switched off
- **WHEN** he prints and the printer is switched on later
- **THEN** the page comes out without him doing anything more

#### Scenario: No printer is set up

- **GIVEN** the Pi has no printer
- **WHEN** he presses D
- **THEN** the menu says in German that printing did not work and to ask a grown-up

### Requirement: Assignments load nothing from outside

An assignment SHALL be shown and printed only from its own text. HTML in it SHALL appear as text, and pictures SHALL be
left out with their description in their place.

#### Scenario: Picture address

- **WHEN** an assignment contains a picture from another server and a `<script>` tag
- **THEN** the web app, the Spectrum and the printer request nothing from that server
- **AND** the tag has no effect
