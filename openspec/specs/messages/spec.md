# messages Specification

## Purpose

Lets the owner send messages, such as programming exercises, to the child, who notices, reads and prints them on the
Spectrum without help.

## Requirements

### Requirement: Send a message

The owner SHALL be able to write a message with a title and a text in Markdown, and see how the text will look
before sending it. Once sent, it SHALL be available on the Spectrum.

#### Scenario: Send

- **WHEN** the owner writes "Zahlen raten" with a text and chooses "Send"
- **THEN** the web app lists "Zahlen raten" as sent today
- **AND** the Spectrum's menu offers it the next time "Nachrichten" is opened

#### Scenario: Preview

- **WHEN** the owner types a heading, a list and a code block
- **THEN** the preview shows them formatted

#### Scenario: Title or text is missing

- **WHEN** the owner chooses "Send" with an empty title or an empty text
- **THEN** nothing is sent and the empty field shows an error

#### Scenario: Too long

- **WHEN** a message has a title over 100 characters or a text over 100 KB
- **THEN** it is refused with a message saying what is wrong

### Requirement: List and read messages in the web app

The web app SHALL list the messages, newest first, with title and the day they were sent. Each SHALL have its own
address that shows the formatted text.

#### Scenario: Newest first

- **GIVEN** "Summe" was sent 6 days ago and "Zahlen raten" today
- **WHEN** the owner opens the messages
- **THEN** "Zahlen raten" is listed before "Summe"

#### Scenario: No messages yet

- **GIVEN** nothing was sent
- **WHEN** the owner opens the messages
- **THEN** the page says so and offers to write one

#### Scenario: Unknown message

- **WHEN** the owner opens the address of a message that does not exist
- **THEN** the page says it was not found and links to the list

### Requirement: Change and delete a message

The owner SHALL be able to change a message, which keeps the day it was sent, and to delete it after confirming.

#### Scenario: Correct a mistake

- **GIVEN** "Zahlen raten" was sent yesterday
- **WHEN** the owner changes its text
- **THEN** the Spectrum shows the new text
- **AND** the web app still lists it as sent yesterday

#### Scenario: Delete

- **WHEN** the owner deletes "Zahlen raten" and confirms
- **THEN** neither the web app nor the Spectrum lists it

### Requirement: Messages require the owner's role

Reading and changing messages in the web app SHALL require the `manageMessages` role.

#### Scenario: Role is missing

- **WHEN** a signed-in user without the role requests the messages
- **THEN** the request is refused as forbidden

### Requirement: Read a message on the Spectrum

The Spectrum's menu SHALL list the messages, newest first, and show the selected one with headings, bold text, lists,
tables and code told apart. The arrow keys SHALL be enough for everything: left and right
switch between the list and the text, up and down select a message or scroll its text. The menu SHALL show which of
the two is active. All text of the menu around a message SHALL be German.

#### Scenario: Read

- **GIVEN** the owner sent "Zahlen raten"
- **WHEN** he opens "Nachrichten" and selects it
- **THEN** he sees its title and formatted text

#### Scenario: Long message

- **GIVEN** a message is longer than the screen
- **WHEN** he switches to its text and presses down and up
- **THEN** the text scrolls to its end and back
- **AND** the same message stays selected

#### Scenario: Switch between list and text

- **GIVEN** the list is active
- **WHEN** he presses right and then left
- **THEN** first the text and then the list is active
- **AND** the key help names the keys of the active one

#### Scenario: Code is unchanged

- **WHEN** a message contains a code block with a program
- **THEN** its lines are shown exactly as written, including spaces

#### Scenario: No messages

- **GIVEN** there are no messages
- **WHEN** he opens "Nachrichten"
- **THEN** the menu says that there are none

#### Scenario: No connection

- **GIVEN** the Pi has been offline since the menu started
- **WHEN** he opens "Nachrichten"
- **THEN** the menu says in German that there is no connection

### Requirement: Notice unread messages

The Spectrum's menu SHALL show the number of unread messages next to "Nachrichten" and highlight the entry in color
while there are any. The list SHALL mark each unread message by color and by shape. A message SHALL be unread until he
switches to its text, and SHALL then stay read, also after a restart.

#### Scenario: Something is unread

- **GIVEN** two messages are unread
- **WHEN** he looks at the menu
- **THEN** it shows "Nachrichten (2)", highlighted in color

#### Scenario: Read one

- **GIVEN** "Summe" and "Zahlen raten" are unread
- **WHEN** he switches to the text of "Summe" and goes back to the menu
- **THEN** it shows "Nachrichten (1)"
- **AND** only "Zahlen raten" is marked in the list

#### Scenario: Everything is read

- **GIVEN** no message is unread
- **WHEN** he looks at the menu
- **THEN** it shows "Nachrichten" without a number and without the highlight

#### Scenario: Only passed in the list

- **WHEN** he moves past an unread message in the list without switching to its text
- **THEN** it stays unread

#### Scenario: Arrives while the menu is open

- **GIVEN** the menu is shown and nothing is unread
- **WHEN** the owner sends a message
- **THEN** the menu shows "Nachrichten (1)" within about a minute, without a key being pressed

#### Scenario: Read without a connection

- **GIVEN** the messages were loaded and the connection is lost
- **WHEN** he switches to the text of an unread message
- **THEN** the number goes down at once
- **AND** the message stays read once the connection is back

#### Scenario: Correct a message he has read

- **GIVEN** he has read "Zahlen raten"
- **WHEN** the owner changes its text
- **THEN** it stays read

### Requirement: Print a message

In the Spectrum's menu, pressing D SHALL print the selected message on A4 with its title and formatted text. The menu
SHALL stay usable meanwhile and SHALL say what happened.

#### Scenario: Print

- **WHEN** he selects "Zahlen raten" and presses D
- **THEN** the menu says that it is on its way to the printer
- **AND** the page comes out with title, text, umlauts and code as in the web app

#### Scenario: Pressed twice

- **GIVEN** a message is being prepared for printing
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

### Requirement: Messages load nothing from outside

A message SHALL be shown and printed only from its own text. HTML in it SHALL appear as text, and pictures SHALL be
left out with their description in their place.

#### Scenario: Picture address

- **WHEN** a message contains a picture from another server and a `<script>` tag
- **THEN** the web app, the Spectrum and the printer request nothing from that server
- **AND** the tag has no effect
