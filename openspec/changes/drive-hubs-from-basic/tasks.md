# Tasks

The work is in `mucsi96/zx-spectrum`. Each checkbox is ticked here in a pull request that links the one there. It starts after
`color-technic-hubs` is finished. Parts of the local branch `basic-drives-hubs` can be reused where they match design.md.

## 1. Drive motors from BASIC

- [ ] 1.1 Let `Hubs` take the power in percent, move the six steps into `technic_hub`, and brake motors when they stop but switch lights off; test-first with unit tests for the bytes of a stopped motor, light and unknown part, and for the steps; verify with real motors and a light "Turn a stopped motor by hand" and "Light"
- [ ] 1.2 Add `fuse-link.patch` and the `link` module with the numbers for power and "stop everything"; test-first with table-driven unit tests for the numbers (every color and port, no such hub, limits) and a test over a real socket for power, stop, a closed Fuse and a Fuse without the patch; describe in the README how to build Fuse with both patches, and the numbers; verify on the Pi "Two hubs", "Only the green hub", "Nothing there", "Command without a program", "BREAK" and "Fuse is closed", also with `kill -9`, and that saving programs still works

## 2. Use a controller

- [ ] 2.1 Try the 8BitDo Ultimate 2C Wireless on the Pi with `evtest`, through its 2.4 GHz adapter and with the cable: the driver, the code and range of every input, unwanted inputs during 10 minutes at rest, and what arrives when it is switched off, out of reach and on again; write in the README how to connect it; if switching it off reports nothing, stop here and decide about the controller
- [ ] 2.2 Add the `controller` module and let programs read it with `IN`; test-first with unit tests for the scale (sticks of different ranges, dead zone, triggers, D-pad, buttons) and for releasing everything when it is gone; add the inputs to the README; verify on the Pi "Button", "Stick at rest" and "Plugged in later"
- [ ] 2.3 Add connections with their rules; test-first with unit tests for several motors and inputs, reversing, the sum and its limit, removing one and all, a direct power, the release rule, and connecting again while held; add them to the README with the example of the two triggers; verify on the Pi "Several sticks and hubs", "One input for two motors", "Two inputs for one motor", "Program is busy", "Controller is switched off" and "Hub is lost"

## 3. Operate a crane

- [ ] 3.1 Add the program of design.md as `programs/kran.bas` and explain modes in the README, also one that lasts only while a button is held; verify with six motors on two hubs "Switch between driving and crane", "Switch back", "Switch with a stick held" and "Connected again in a loop", and whether the boom stays up; record it in the pull request
- [ ] 3.2 Measure the delay from stick to motor on the Pi with a slow-motion video (240 pictures per second), with one motor and with four on two hubs, ten starts and stops each; if "Start and stop" isn't met, shorten the Bluetooth connection interval and measure again, also while a program is saved over Wi-Fi; write the result and any setting in the README

## Workflow follow-up

- Archive the change after all checkboxes are merged.
