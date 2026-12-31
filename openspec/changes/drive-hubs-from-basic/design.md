# Design

## Context

- BASIC knows `OUT port,value` and `IN port`. A value is one byte. `OUT` also accepts -255 to -1 and sends the two's
  complement. BASIC has no bitwise operations, so several buttons in one byte would be hard to read.
- Fuse decides which ports exist. `fuse-savehook.patch` already changes Fuse, and knows when a BASIC program stops.
- The launcher keeps running while Fuse has the screen, and its `hub` thread holds the Bluetooth connections. It sends a hub
  only the latest wanted power, and waits for the hub's answer before the next command.
- `color-technic-hubs` gives every hub one of five colors, and gives a color that became free to the next hub.
- In LEGO's protocol, `StartPower` 0 lets a motor run freely and 127 brakes it. Today a stop sends 0.
- A prototype of an earlier idea is on the local branch `basic-drives-hubs` in `zx-spectrum`. With Fuse on a PC, a BASIC loop
  reacted to an input after 13 ms (median) and 20 ms at most. It hasn't run on the Pi, with a hub or with a controller. It counts
  hubs in the order they were connected, has other numbers, and lacks the release rule and braking.

## Goals / Non-Goals

**Goals:**

- The delay from stick to motor doesn't depend on how fast BASIC is.
- Modes, such as "drive" and "crane", are made of plain BASIC, so he can invent his own.

**Non-Goals:**

- No built-in modes, profiles or editor for bindings.

## Decisions

### Connections live in the launcher, modes in BASIC

A connection is a wire from an input to a motor. The launcher keeps all wires and moves the motors as soon as an
input changes. BASIC only plugs and unplugs wires.

A mode is then nothing new: on a button, the program removes all wires and plugs others. That takes BASIC some tens of
milliseconds, once, and driving itself never waits for it. The program can also show the mode on the screen, have more
than two modes, or use a mode only while a button is held.

Alternatives:

- *BASIC copies inputs to motors in a loop.* Works too, and is right for special cases such as half speed. But each
  further motor makes the loop slower.
- *The launcher knows modes and a switch button.* It saves a few lines of BASIC, but needs more numbers and rules, and takes
  away the part that is interesting to program.

### One number for everything

Number `n` is port `256*n+103`. The low byte 103 collides with no device that Fuse has switched on for a 48K Spectrum.

| n | Direction | Meaning |
| --- | --- | --- |
| 0 | `OUT` | stop all motors and remove all connections |
| 11 to 14, 21 to 24, ... 51 to 54 | `OUT` | power of a motor, -100 to 100 |
| 111 to 114, ... 151 to 154 | `OUT` | connect this motor (100 + its number) to an input |
| 201 to 218 | `IN` | value of input 1 to 18 (200 + its number) |

The tens of a motor are the hub's color in the order of `color-technic-hubs` (1 red, 2 green, 3 yellow, 4 light blue, 5 pink) and
the ones its port (1 to 4 for A to D). So 23 is always the green hub's port C, no matter which hubs are connected.

| Input | | Input | |
| --- | --- | --- | --- |
| 1 | left stick up/down | 9 | lower button (A on an Xbox controller) |
| 2 | left stick left/right | 10 | right button (B) |
| 3 | right stick up/down | 11 | left button (X) |
| 4 | right stick left/right | 12 | upper button (Y) |
| 5 | D-pad up/down | 13, 14 | right, left shoulder button |
| 6 | D-pad left/right | 15, 16 | start, select |
| 7 | right trigger | 17, 18 | pressing the right, left stick |
| 8 | left trigger | | |

The four buttons are named by position, because other controllers have other letters. The 8BitDo has Xbox's.

Every input has the same scale as a motor: sticks and D-pad -100 to 100 with up and right positive, triggers 0 to 100,
buttons 0 or 100. So anything can be connected to anything, and `OUT motor,IN input` works too. Values below 0 are read as 156 to
255, which the README explains.

### Rules for connections

- `OUT` to a connection with `k` adds input `k`, and with `-k` adds it reversed. All inputs of a motor are summed and limited to
  -100 to 100. That gives "right trigger forwards, left trigger backwards" with two lines.
- Adding an input again changes only its direction, so a program may do it in a loop.
- 0 removes the connections of this motor and stops it. A direct power does the same before it is set.
- **Release rule:** a new connection counts as 0 until its input was at 0 once. If it is at 0 already, it works at once. Adding
  the same one again doesn't start the rule anew. Without it, switching modes with a stick held would start another part of
  the crane at full speed.

All of this is one pure module: numbers and inputs go in, powers come out.

### The crane

| Mode | Left stick up/down | Left stick left/right | Right stick up/down | Right stick left/right |
| --- | --- | --- | --- | --- |
| Drive | left track (red A) | | right track (red B) | |
| Crane | boom (red D) | turntable (red C) | jib (green A) | winch (green B) |

```basic
10 DEF FN p(n)=256*n+103
20 LET a=FN p(209)
100 REM Fahren
110 OUT 103,0
120 OUT FN p(111),1
130 OUT FN p(112),-3
140 PRINT AT 0,0;"Fahren"
150 GO SUB 500
200 REM Kran
210 OUT 103,0
220 OUT FN p(113),2
230 OUT FN p(114),1
240 OUT FN p(121),3
250 OUT FN p(122),4
260 PRINT AT 0,0;"Kran  "
270 GO SUB 500
280 GO TO 100
500 IF IN a<>0 THEN GO TO 500
510 IF IN a=0 THEN GO TO 510
520 RETURN
```

Line 130 is reversed because the motors of two tracks usually face each other. Line 500 waits until the button is
released, or one press would switch several times. With D-pad and triggers, all six functions would also fit into one mode.

### Between Fuse and the launcher

- **`OUT`** sends number and value, two bytes, through a Unix socket. It wakes the launcher at once, and its end shows that Fuse
  was closed or crashed.
- **`IN`** reads a file of 256 bytes in memory that Fuse has mapped. It is always the latest value and can't queue up while
  the program does something else.
- Fuse doesn't know what the numbers mean, so later changes don't need Fuse to be built again.
- If the launcher doesn't keep up, Fuse closes the socket instead of waiting or losing a message, and everything stops.
- Fuse sends number 0 when a BASIC program stops and when the Spectrum is reset. Commands without a line number don't count as a program, so he can
  try out `OUT` directly.

Shared memory for both directions would save nothing noticeable: the launcher would need a wake-up anyway, and Bluetooth takes
far longer than the socket.

### The controller

`evdev` reads any controller that Linux knows as a gamepad. A thread waits for its events and looks every 2 seconds for one while
there is none. A dead zone of 12 % around the middle of a stick counts as 0, and the scale starts behind it.

The **8BitDo Ultimate 2C Wireless** is used with its 2.4 GHz USB adapter. Linux's `xpad` driver knows it by name (USB ID `2dc8:310a`)
and handles it as an Xbox 360 controller, so nothing is special in the code. The adapter keeps the Pi's own Bluetooth free for the
hubs. It is also much faster than the controller's Bluetooth: Gamepadla measured 5.1 ms for buttons and 4.1 ms for sticks, instead of 15.2
and 8.6 ms, on Windows. The similarly named Ultimate 2C Bluetooth is made for the Switch and is not meant here.

Its extra buttons L4 and R4 can only repeat other buttons, so they get no numbers. Its left stick sits higher than the right one,
which makes no difference for the numbers.

### Stopping brakes

A stop sends 127 to motors and 0 to everything else, because a light could take 127 as a brightness. This is decided where the
bytes are made, so the menu and programs behave alike.

`Hubs` takes the power in percent. The six steps of "Technic Hub" become its own matter.

## Risks / Trade-offs

- [The adapter may go on reporting the last stick position when the controller is switched off or its battery is empty] → 2.1
  tries it before anything is built on it. If so, stopping can't be guaranteed with this controller, and we decide again.
- [Braking may not hold a heavy boom] → 3.1 tries it with the model. LEGO's motors can also hold a position actively, which
  would be a change of its own.
- [Bluetooth to the hub is the slowest part: Linux talks to it every 30 to 50 ms by default] → 3.2 measures the whole delay and
  shortens the interval if needed.
- [A hub gets its commands one after the other, so four motors at once take longer] → Measured in 3.2 too. Waiting for answers
  stays, because it keeps old stick positions from queuing up.
- [Moving a stick diagonally moves two functions] → The dead zone helps a bit. He can use the D-pad for one of them.
- [A motor runs against its end stop] → LEGO's models have slipping clutches there. He sees it and lets go.
- [Fuse's own menu halts the program, so its mode button doesn't work there] → Connected inputs still work and motors can be
  stopped with them. What the program started directly runs on until Fuse goes on.
- [A hub that is lost can't come back while Fuse runs] → He closes Fuse and connects it in "Technic Hub", as today.
